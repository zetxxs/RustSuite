use serde::Deserialize;
use std::fs;
use std::os::windows::process::CommandExt;
use std::path::PathBuf;
use std::process::Command;
use std::sync::atomic::{AtomicBool, Ordering};
use std::thread;
use std::time::Duration;
use tauri::AppHandle;
use tauri_plugin_notification::NotificationExt;

pub const DEFAULT_UPDATE_REPO: &str = "zetxxs/RustSuite";
pub const CURRENT_VERSION: &str = env!("CARGO_PKG_VERSION");

const CREATE_NO_WINDOW: u32 = 0x08000000;
const DETACHED_PROCESS: u32 = 0x00000008;
const CREATE_NEW_PROCESS_GROUP: u32 = 0x00000200;
static UPDATE_IN_PROGRESS: AtomicBool = AtomicBool::new(false);

struct UpdateGuard;
impl Drop for UpdateGuard {
    fn drop(&mut self) {
        UPDATE_IN_PROGRESS.store(false, Ordering::SeqCst);
    }
}

#[derive(Debug, Deserialize)]
struct ReleaseInfo {
    tag: String,
    setup_url: Option<String>,
    sums_url: Option<String>,
}

fn parse_semver(raw: &str) -> (u64, u64, u64) {
    let trimmed = raw.trim();
    let after_prefix = if let Some((_, ver)) = trimmed.split_once("-v") {
        ver
    } else if let Some((_, ver)) = trimmed.split_once("-V") {
        ver
    } else {
        trimmed
            .strip_prefix("rustcord-")
            .unwrap_or(trimmed)
            .trim_start_matches(['v', 'V'])
    };
    let clean = after_prefix.split(['-', '+']).next().unwrap_or("0.0.0");
    let mut parts = clean.split('.').map(|p| p.parse::<u64>().unwrap_or(0));
    (
        parts.next().unwrap_or(0),
        parts.next().unwrap_or(0),
        parts.next().unwrap_or(0),
    )
}

pub fn is_newer_version(latest: &str, current: &str) -> bool {
    parse_semver(latest) > parse_semver(current)
}

pub fn parse_sha256_for_asset(sums_text: &str, filename: &str) -> Option<String> {
    let target = filename.to_ascii_lowercase();
    for line in sums_text.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() {
            continue;
        }
        let mut parts = trimmed.split_whitespace();
        let Some(hash) = parts.next() else {
            continue;
        };
        let Some(file_part) = parts.next() else {
            continue;
        };
        let normalized_name = file_part
            .trim_start_matches('*')
            .rsplit(['/', '\\'])
            .next()
            .unwrap_or(file_part)
            .to_ascii_lowercase();
        if normalized_name == target
            && hash.len() == 64
            && hash.chars().all(|c| c.is_ascii_hexdigit())
        {
            return Some(hash.to_ascii_lowercase());
        }
    }
    None
}

fn notify(app: &AppHandle, title: &str, body: &str) {
    let _ = app.notification().builder().title(title).body(body).show();
}

fn run_hidden_powershell(script: &str) -> Result<String, String> {
    let output = Command::new("powershell.exe")
        .args([
            "-NoProfile",
            "-NonInteractive",
            "-ExecutionPolicy",
            "Bypass",
            "-Command",
            script,
        ])
        .creation_flags(CREATE_NO_WINDOW)
        .output()
        .map_err(|e| format!("PowerShell error: {e}"))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();
        return Err(if stderr.is_empty() {
            format!("PowerShell exited with {}", output.status)
        } else {
            stderr
        });
    }

    Ok(String::from_utf8_lossy(&output.stdout).trim().to_string())
}

fn fetch_latest_release(repo: &str) -> Result<ReleaseInfo, String> {
    let safe_repo = repo.replace('\'', "");
    let script = format!(
        r#"
$ErrorActionPreference = 'Stop'
$headers = @{{ 'User-Agent' = 'RustCord/{CURRENT_VERSION}'; 'Accept' = 'application/vnd.github+json' }}
$rels = Invoke-RestMethod -Uri 'https://api.github.com/repos/{safe_repo}/releases?per_page=20' -Headers $headers -TimeoutSec 20
$rel = $rels | Where-Object {{ -not $_.draft -and -not $_.prerelease -and ($_.assets | Where-Object {{ $_.name -eq 'RustCordSetup.exe' }}) }} | Select-Object -First 1
if (-not $rel) {{ throw 'No RustCord release found' }}
$setup = ($rel.assets | Where-Object {{ $_.name -eq 'RustCordSetup.exe' }} | Select-Object -First 1).browser_download_url
$sums = ($rel.assets | Where-Object {{ $_.name -eq 'SHA256SUMS.txt' }} | Select-Object -First 1).browser_download_url
@{{ tag = [string]$rel.tag_name; setup_url = $setup; sums_url = $sums }} | ConvertTo-Json -Compress
"#
    );

    let json = run_hidden_powershell(&script)?;
    serde_json::from_str::<ReleaseInfo>(&json)
        .map_err(|e| format!("Invalid GitHub release payload: {e}"))
}

fn download_file(url: &str, dest: &PathBuf) -> Result<(), String> {
    let url_esc = url.replace('\'', "''");
    let dest_esc = dest.to_string_lossy().replace('\'', "''");
    let script = format!(
        "$ErrorActionPreference = 'Stop'; Invoke-WebRequest -UseBasicParsing -Uri '{url_esc}' -OutFile '{dest_esc}' -TimeoutSec 120"
    );
    run_hidden_powershell(&script).map(|_| ())
}

fn fetch_text(url: &str) -> Result<String, String> {
    let url_esc = url.replace('\'', "''");
    let script = format!(
        "$ErrorActionPreference = 'Stop'; (Invoke-WebRequest -UseBasicParsing -Uri '{url_esc}' -TimeoutSec 20).Content"
    );
    run_hidden_powershell(&script)
}

fn compute_sha256(path: &PathBuf) -> Result<String, String> {
    let path_esc = path.to_string_lossy().replace('\'', "''");
    let script = format!(
        "$ErrorActionPreference = 'Stop'; (Get-FileHash -Path '{path_esc}' -Algorithm SHA256).Hash.ToLower()"
    );
    run_hidden_powershell(&script)
}

pub fn check_for_updates(app: AppHandle, repo: String, notify_if_current: bool) {
    if UPDATE_IN_PROGRESS.swap(true, Ordering::SeqCst) {
        return;
    }
    let _guard = UpdateGuard;

    let info = match fetch_latest_release(&repo) {
        Ok(info) => info,
        Err(err) => {
            if notify_if_current {
                notify(
                    &app,
                    "RustCord",
                    &format!("No se pudo comprobar actualizaciones en GitHub ({err})."),
                );
            }
            return;
        }
    };

    if !is_newer_version(&info.tag, CURRENT_VERSION) {
        if notify_if_current {
            notify(
                &app,
                "RustCord",
                &format!("Ya tienes la última versión (v{CURRENT_VERSION})."),
            );
        }
        return;
    }

    let Some(setup_url) = info.setup_url else {
        if notify_if_current {
            notify(
                &app,
                "Actualización disponible",
                &format!("Se encontró {}, pero aún no incluye RustCordSetup.exe.", info.tag),
            );
        }
        return;
    };

    notify(
        &app,
        "Actualización de RustCord disponible",
        &format!(
            "Descargando {}… La app se actualizará automáticamente.",
            info.tag
        ),
    );

    let sanitized_tag: String = info
        .tag
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '.' || c == '-' { c } else { '_' })
        .collect();
    let installer_path = std::env::temp_dir().join(format!("RustCordSetup-{sanitized_tag}.exe"));

    if let Err(err) = download_file(&setup_url, &installer_path) {
        notify(
            &app,
            "Error al actualizar RustCord",
            &format!("No se pudo descargar el instalador: {err}"),
        );
        return;
    }

    if let Some(sums_url) = info.sums_url {
        match fetch_text(&sums_url) {
            Ok(sums_text) => {
                if let Some(expected_hash) = parse_sha256_for_asset(&sums_text, "RustCordSetup.exe") {
                    match compute_sha256(&installer_path) {
                        Ok(actual_hash) if actual_hash == expected_hash => {}
                        Ok(_) => {
                            let _ = fs::remove_file(&installer_path);
                            notify(
                                &app,
                                "Actualización cancelada",
                                "La verificación SHA-256 del instalador no coincide.",
                            );
                            return;
                        }
                        Err(err) => {
                            let _ = fs::remove_file(&installer_path);
                            notify(
                                &app,
                                "Actualización cancelada",
                                &format!("No se pudo verificar SHA-256: {err}"),
                            );
                            return;
                        }
                    }
                }
            }
            Err(err) => {
                let _ = fs::remove_file(&installer_path);
                notify(
                    &app,
                    "Actualización cancelada",
                    &format!("No se pudo descargar SHA256SUMS.txt: {err}"),
                );
                return;
            }
        }
    }

    if Command::new(&installer_path)
        .creation_flags(DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP)
        .spawn()
        .is_ok()
    {
        thread::sleep(Duration::from_millis(300));
        app.exit(0);
    }
}

pub fn spawn_periodic_update_checker(app: AppHandle, repo: String) {
    thread::spawn(move || {
        thread::sleep(Duration::from_secs(2));
        loop {
            check_for_updates(app.clone(), repo.clone(), false);
            thread::sleep(Duration::from_secs(6 * 60 * 60));
        }
    });
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn compares_semver_tags_correctly() {
        assert!(is_newer_version("v1.3.0", "1.2.0"));
        assert!(is_newer_version("rustcord-v1.3.0", "1.2.0"));
        assert!(is_newer_version("1.2.1", "v1.2.0"));
        assert!(is_newer_version("v2.0.0", "1.9.9"));
        assert!(!is_newer_version("rustcord-v1.2.0", "1.2.0"));
        assert!(!is_newer_version("v1.2.0", "1.2.0"));
        assert!(!is_newer_version("v1.1.9", "1.2.0"));
    }

    #[test]
    fn parses_sha256_sums_for_setup_asset() {
        let sums = "\
e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855  RustCord_portable.exe
A1B2C3D4E5F60718293A4B5C6D7E8F90112233445566778899AABBCCDDEEFF00  dist/RustCordSetup.exe
";
        assert_eq!(
            parse_sha256_for_asset(sums, "RustCordSetup.exe"),
            Some("a1b2c3d4e5f60718293a4b5c6d7e8f90112233445566778899aabbccddeeff00".to_string())
        );
        assert_eq!(parse_sha256_for_asset(sums, "missing.exe"), None);
    }
}
