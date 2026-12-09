use serde::Serialize;
use std::fs::{self, File};
use std::io::Cursor;
use std::os::windows::process::CommandExt;
use std::path::PathBuf;
use std::process::Command;
use std::thread;
use std::time::Duration;
use tauri::{AppHandle, Emitter};
use winreg::enums::{HKEY_CURRENT_USER, KEY_SET_VALUE};
use winreg::RegKey;
use zip::ZipArchive;

const CREATE_NO_WINDOW: u32 = 0x08000000;
static PAYLOAD_ZIP: &[u8] = include_bytes!("../../payload/rusttube-app.zip");

#[derive(Clone, Serialize)]
struct ProgressPayload {
    percent: u8,
    es: String,
    en: String,
}

fn emit_progress(app: &AppHandle, percent: u8, es: &str, en: &str) {
    let _ = app.emit(
        "install-progress",
        ProgressPayload {
            percent,
            es: es.to_string(),
            en: en.to_string(),
        },
    );
}

fn install_dir() -> Result<PathBuf, String> {
    let local = std::env::var("LOCALAPPDATA")
        .map_err(|_| "No se encontró LOCALAPPDATA en el sistema.".to_string())?;
    Ok(PathBuf::from(local).join("RustSuite").join("RustTubeMusic"))
}

fn create_shortcuts(exe_path: &PathBuf, dir_path: &PathBuf) {
    let exe_str = exe_path.to_string_lossy().replace('\'', "''");
    let dir_str = dir_path.to_string_lossy().replace('\'', "''");

    let ps_script = format!(
        r#"
$ErrorActionPreference = 'SilentlyContinue'
$exe = '{exe_str}'
$dir = '{dir_str}'
$wsh = New-Object -ComObject WScript.Shell

$programsDir = [Environment]::GetFolderPath('Programs')
$desktopDir = [Environment]::GetFolderPath('Desktop')

$targets = @()
if ($programsDir) {{
  Remove-Item (Join-Path $programsDir 'RustTube.lnk') -Force -ErrorAction SilentlyContinue
  $targets += (Join-Path $programsDir 'RustTube Music.lnk')
}}
if ($desktopDir) {{
  Remove-Item (Join-Path $desktopDir 'RustTube.lnk') -Force -ErrorAction SilentlyContinue
  $targets += (Join-Path $desktopDir 'RustTube Music.lnk')
}}

foreach ($lnkPath in $targets) {{
  $parent = Split-Path -Parent $lnkPath
  if (-not (Test-Path $parent)) {{ New-Item -ItemType Directory -Path $parent -Force | Out-Null }}
  $s = $wsh.CreateShortcut($lnkPath)
  $s.TargetPath = $exe
  $s.WorkingDirectory = $dir
  $s.IconLocation = "$exe,0"
  $s.Description = 'RustTube Music - Cliente ligero de YouTube Music'
  $s.Save()
}}

try {{
  Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class ShortcutAppId {{
  [ComImport, Guid("00021401-0000-0000-C000-000000000046")] class CShellLink {{}}
  [ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("000214F9-0000-0000-C000-000000000046")]
  interface IShellLinkW {{
    void GetPath(); void GetIDList(); void SetIDList(); void GetDescription(); void SetDescription();
    void GetWorkingDirectory(); void SetWorkingDirectory(); void GetArguments(); void SetArguments();
    void GetHotkey(); void SetHotkey(); void GetShowCmd(); void SetShowCmd(); void GetIconLocation();
    void SetIconLocation(); void SetRelativePath(); void Resolve(); void SetPath();
  }}
  [ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("0000010b-0000-0000-C000-000000000046")]
  interface IPersistFile {{
    void GetClassID(out Guid pClassID);
    [PreserveSig] int IsDirty();
    void Load([MarshalAs(UnmanagedType.LPWStr)] string pszFileName, uint dwMode);
    void Save([MarshalAs(UnmanagedType.LPWStr)] string pszFileName, [MarshalAs(UnmanagedType.Bool)] bool fRemember);
    void SaveCompleted([MarshalAs(UnmanagedType.LPWStr)] string pszFileName);
    void GetCurFile([MarshalAs(UnmanagedType.LPWStr)] out string ppszFileName);
  }}
  [ComImport, InterfaceType(ComInterfaceType.InterfaceIsIUnknown), Guid("886D8EEB-8CF2-4446-8D02-CDBA1DBDCF99")]
  interface IPropertyStore {{
    void GetCount(out uint cProps);
    void GetAt(uint iProp, out PROPERTYKEY pkey);
    void GetValue(ref PROPERTYKEY key, out PROPVARIANT pv);
    void SetValue(ref PROPERTYKEY key, ref PROPVARIANT pv);
    void Commit();
  }}
  [StructLayout(LayoutKind.Sequential, Pack = 4)] public struct PROPERTYKEY {{ public Guid fmtid; public uint pid; }}
  [StructLayout(LayoutKind.Sequential)] public struct PROPVARIANT {{
    public ushort vt; ushort r1; ushort r2; ushort r3; public IntPtr p; IntPtr p2;
  }}
  public static void SetAppId(string lnkPath, string appId) {{
    var link = new CShellLink();
    var pf = (IPersistFile)link;
    pf.Load(lnkPath, 2);
    var ps = (IPropertyStore)link;
    var pk = new PROPERTYKEY {{ fmtid = new Guid("9F4C2855-9F79-4B39-A8D0-E1D42DE1D5F3"), pid = 5 }};
    var pv = new PROPVARIANT {{ vt = 31, p = Marshal.StringToCoTaskMemUni(appId) }};
    ps.SetValue(ref pk, ref pv);
    ps.Commit();
    pf.Save(lnkPath, true);
    Marshal.FreeCoTaskMem(pv.p);
  }}
}}
"@
  foreach ($lnkPath in $targets) {{
    if (Test-Path $lnkPath) {{
      [ShortcutAppId]::SetAppId($lnkPath, 'com.zetxxs.rusttube')
    }}
  }}
}} catch {{}}
"#
    );

    let script_path = std::env::temp_dir().join("rusttube-shortcuts.ps1");
    if fs::write(&script_path, ps_script).is_ok() {
        let _ = Command::new("powershell.exe")
            .args([
                "-NoProfile",
                "-NonInteractive",
                "-ExecutionPolicy",
                "Bypass",
                "-File",
                &script_path.to_string_lossy(),
            ])
            .creation_flags(CREATE_NO_WINDOW)
            .output();
        let _ = fs::remove_file(&script_path);
    }
}

fn configure_registry_and_config(
    exe_path: &PathBuf,
    dir_path: &PathBuf,
    estimated_kb: u32,
) -> Result<(), String> {
    let exe_str = exe_path.to_string_lossy().to_string();
    let dir_str = dir_path.to_string_lossy().to_string();
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);

    let (run_key, _) = hkcu
        .create_subkey_with_flags(
            "Software\\Microsoft\\Windows\\CurrentVersion\\Run",
            KEY_SET_VALUE,
        )
        .map_err(|e| format!("No se pudo escribir Run en el registro: {e}"))?;
    let _ = run_key.delete_value("RustTube");
    run_key
        .set_value("RustTubeMusic", &format!("\"{exe_str}\" --minimized"))
        .map_err(|e| format!("No se pudo registrar el inicio automático: {e}"))?;

    let _ = hkcu.delete_subkey_all("Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\RustTube");
    let (uninst_key, _) = hkcu
        .create_subkey_with_flags(
            "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\RustTubeMusic",
            KEY_SET_VALUE,
        )
        .map_err(|e| format!("No se pudo escribir la entrada de desinstalación: {e}"))?;
    let _ = uninst_key.set_value("DisplayName", &"RustTube Music");
    let _ = uninst_key.set_value("DisplayVersion", &"2.0.0");
    let _ = uninst_key.set_value("Publisher", &"zetxxs");
    let _ = uninst_key.set_value("InstallLocation", &dir_str);
    let _ = uninst_key.set_value("DisplayIcon", &format!("{exe_str},0"));
    let _ = uninst_key.set_value("UninstallString", &format!("\"{exe_str}\" --uninstall"));
    let _ = uninst_key.set_value("NoModify", &1u32);
    let _ = uninst_key.set_value("NoRepair", &1u32);
    let _ = uninst_key.set_value("EstimatedSize", &estimated_kb);

    let cfg_path = dir_path.join("config.json");
    if !cfg_path.exists() {
        let _ = fs::write(
            &cfg_path,
            "{\n  \"autostart_initialized\": true,\n  \"auto_update\": true,\n  \"update_repo\": \"zetxxs/RustSuite\"\n}",
        );
    }

    Ok(())
}

fn extract_zip_payload(dir: &PathBuf) -> Result<u64, String> {
    let reader = Cursor::new(PAYLOAD_ZIP);
    let mut archive =
        ZipArchive::new(reader).map_err(|e| format!("Error al abrir el paquete: {e}"))?;
    let mut total_bytes: u64 = 0;

    for i in 0..archive.len() {
        let mut entry = archive
            .by_index(i)
            .map_err(|e| format!("Error leyendo entrada del paquete: {e}"))?;
        let Some(rel_path) = entry.enclosed_name().map(|p| p.to_path_buf()) else {
            continue;
        };
        let out_path = dir.join(rel_path);
        if entry.is_dir() {
            fs::create_dir_all(&out_path)
                .map_err(|e| format!("No se pudo crear {}: {e}", out_path.display()))?;
            continue;
        }
        if let Some(parent) = out_path.parent() {
            fs::create_dir_all(parent)
                .map_err(|e| format!("No se pudo crear {}: {e}", parent.display()))?;
        }
        let mut last_err = None;
        for _ in 0..8 {
            match File::create(&out_path).and_then(|mut out| std::io::copy(&mut entry, &mut out)) {
                Ok(written) => {
                    total_bytes += written;
                    last_err = None;
                    break;
                }
                Err(e) => {
                    last_err = Some(e);
                    thread::sleep(Duration::from_millis(250));
                }
            }
        }
        if let Some(e) = last_err {
            return Err(format!("No se pudo escribir {}: {e}", out_path.display()));
        }
    }

    Ok(total_bytes)
}

fn perform_install(app: &AppHandle) -> Result<(), String> {
    emit_progress(app, 12, "Preparando instalación…", "Preparing installation…");
    let _ = Command::new("taskkill")
        .args(["/IM", "rusttube.exe", "/T"])
        .creation_flags(CREATE_NO_WINDOW)
        .output();
    thread::sleep(Duration::from_millis(1500));
    let _ = Command::new("taskkill")
        .args(["/IM", "rusttube.exe", "/T", "/F"])
        .creation_flags(CREATE_NO_WINDOW)
        .output();
    thread::sleep(Duration::from_millis(600));

    emit_progress(app, 42, "Instalando RustTube Music…", "Installing RustTube Music…");
    let dir = install_dir()?;
    fs::create_dir_all(&dir).map_err(|e| format!("No se pudo crear {}: {e}", dir.display()))?;
    let _ = fs::remove_dir_all(dir.join("resources"));
    let _ = fs::remove_dir_all(dir.join("locales"));
    let exe_path = dir.join("rusttube.exe");

    let total_bytes = extract_zip_payload(&dir)?;
    let estimated_kb = ((total_bytes / 1024).max(1024)) as u32;

    emit_progress(app, 68, "Creando accesos directos…", "Creating shortcuts…");
    create_shortcuts(&exe_path, &dir);

    emit_progress(
        app,
        86,
        "Configurando inicio automático…",
        "Configuring Windows autostart…",
    );
    configure_registry_and_config(&exe_path, &dir, estimated_kb)?;

    emit_progress(app, 100, "¡Listo! Iniciando RustTube Music…", "Done! Launching RustTube Music…");
    thread::sleep(Duration::from_millis(650));

    const LAUNCH_FLAGS: u32 = 0x08000000 | 0x00000008 | 0x00000200;
    let exe_launch = exe_path.to_string_lossy().to_string();
    let _ = Command::new("cmd.exe")
        .args(["/C", "start", "", &exe_launch])
        .creation_flags(LAUNCH_FLAGS)
        .spawn();
    thread::sleep(Duration::from_millis(450));
    app.exit(0);

    Ok(())
}

#[tauri::command]
fn run_install(app: AppHandle) {
    let app_handle = app.clone();
    thread::spawn(move || {
        if let Err(err) = perform_install(&app_handle) {
            let _ = app_handle.emit("install-error", err);
        }
    });
}

#[tauri::command]
fn close_installer(app: AppHandle) {
    app.exit(0);
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![run_install, close_installer])
        .run(tauri::generate_context!())
        .expect("error while running RustTube Setup");
}
