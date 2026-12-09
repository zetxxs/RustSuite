mod audio;
mod updater;

use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use tauri::menu::{CheckMenuItem, Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::webview::NewWindowResponse;
use tauri::{AppHandle, Manager, Theme, WebviewUrl, WebviewWindow, WebviewWindowBuilder, WindowEvent};
use tauri_plugin_autostart::{MacosLauncher, ManagerExt as AutostartManagerExt};
use tauri_plugin_global_shortcut::{GlobalShortcutExt, ShortcutState};
use tauri_plugin_notification::NotificationExt;
use tauri_plugin_opener::OpenerExt;
use url::Url;

const DISCORD_URL: &str = "https://discord.com/app";
const TRAY_ID: &str = "main-tray";
const APP_FOLDER: &str = "RustCord";
const LEGACY_CONFIG_ID: &str = "com.zetxxs.rustcord";
const APP_ORIGINS: &[&str] = &["https://discord.com", "https://discordapp.com"];

#[cfg(windows)]
const APP_AUDIO_GROUP_GUID: audio::GUID = audio::GUID::from_values(
    0x8B7D4A10,
    0x1C2E,
    0x4F9A,
    [0x9D, 0x01, 0x52, 0x55, 0x53, 0x54, 0x43, 0x4F],
);

#[derive(Debug, Serialize, Deserialize)]
struct WindowGeometry {
    x: f64,
    y: f64,
    width: f64,
    height: f64,
    maximized: bool,
}

const DEFAULT_CUSTOM_CSS: &str = r#"/* RustCord - CSS Personalizado
 * Añade aquí tus reglas CSS para personalizar la apariencia de Discord.
 * Guarda este archivo y pulsa "Recargar Discord" desde el icono de la bandeja del sistema.
 */
"#;

fn default_true() -> bool {
    true
}

fn default_update_repo() -> String {
    updater::DEFAULT_UPDATE_REPO.to_string()
}

fn default_volume() -> f32 {
    1.0
}

#[derive(Debug, Serialize, Deserialize)]
struct AppConfig {
    autostart_initialized: bool,
    #[serde(default = "default_true")]
    auto_update: bool,
    #[serde(default = "default_update_repo")]
    update_repo: String,
    #[serde(default = "default_volume")]
    volume: f32,
    #[serde(default)]
    muted: bool,
    #[serde(default)]
    audio_output_id: String,
}

#[derive(Debug, Serialize, Deserialize)]
struct AudioSettings {
    volume: f32,
    muted: bool,
    audio_output_id: String,
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            autostart_initialized: false,
            auto_update: true,
            update_repo: default_update_repo(),
            volume: 1.0,
            muted: false,
            audio_output_id: String::new(),
        }
    }
}

fn suite_app_dir() -> Option<PathBuf> {
    let local = std::env::var("LOCALAPPDATA").ok()?;
    let dir = PathBuf::from(local).join("RustSuite").join(APP_FOLDER);
    if !dir.exists() {
        let _ = fs::create_dir_all(&dir);
    }
    Some(dir)
}

fn config_dir(_app: &AppHandle) -> Option<PathBuf> {
    suite_app_dir()
}

fn load_window_state() -> Option<WindowGeometry> {
    let dir = suite_app_dir()?;
    let raw = fs::read_to_string(dir.join("window-state.json")).ok()?;
    let geom: WindowGeometry = serde_json::from_str(&raw).ok()?;
    if geom.width >= 400.0 && geom.height >= 300.0 {
        Some(geom)
    } else {
        None
    }
}

fn save_window_state(app: &AppHandle) {
    let Some(dir) = suite_app_dir() else {
        return;
    };
    let Some(window) = app.get_webview_window("main") else {
        return;
    };
    let scale = window.scale_factor().unwrap_or(1.0).max(0.5);
    let maximized = window.is_maximized().unwrap_or(false);
    let mut prev = load_window_state().unwrap_or(WindowGeometry {
        x: 100.0,
        y: 100.0,
        width: 1280.0,
        height: 800.0,
        maximized: false,
    });
    prev.maximized = maximized;
    if !maximized {
        if let (Ok(pos), Ok(size)) = (window.outer_position(), window.inner_size()) {
            let w = size.width as f64 / scale;
            let h = size.height as f64 / scale;
            if w >= 400.0 && h >= 300.0 {
                prev.x = pos.x as f64 / scale;
                prev.y = pos.y as f64 / scale;
                prev.width = w;
                prev.height = h;
            }
        }
    }
    if let Ok(json) = serde_json::to_string_pretty(&prev) {
        let _ = fs::write(dir.join("window-state.json"), json);
    }
}

fn ensure_config_files(app: &AppHandle) -> AppConfig {
    let Some(dir) = config_dir(app) else {
        return AppConfig::default();
    };

    let custom_css_path = dir.join("custom.css");
    if !custom_css_path.exists() {
        if let Ok(local) = std::env::var("LOCALAPPDATA") {
            let legacy_css = PathBuf::from(local).join(LEGACY_CONFIG_ID).join("custom.css");
            if legacy_css.exists() {
                let _ = fs::copy(&legacy_css, &custom_css_path);
            }
        }
        if !custom_css_path.exists() {
            let _ = fs::write(&custom_css_path, DEFAULT_CUSTOM_CSS);
        }
    }

    let cfg_path = dir.join("config.json");
    let mut cfg: AppConfig = fs::read_to_string(&cfg_path)
        .ok()
        .and_then(|raw| serde_json::from_str(&raw).ok())
        .unwrap_or_default();

    if !cfg.autostart_initialized {
        let _ = app.autolaunch().enable();
        cfg.autostart_initialized = true;
    } else if app.autolaunch().is_enabled().unwrap_or(false) {
        // Keep HKCU Run pointing to the current executable path (e.g. after installer updates)
        let _ = app.autolaunch().enable();
    }

    if let Ok(json) = serde_json::to_string_pretty(&cfg) {
        let _ = fs::write(&cfg_path, json);
    }

    cfg
}

#[cfg(windows)]
fn handle_uninstall_if_requested() {
    if !std::env::args().any(|a| a == "--uninstall") {
        return;
    }

    use std::os::windows::process::CommandExt;
    use winreg::enums::{HKEY_CURRENT_USER, KEY_SET_VALUE};
    use winreg::RegKey;

    const CREATE_NO_WINDOW: u32 = 0x08000000;

    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    if let Ok(run_key) = hkcu.open_subkey_with_flags(
        "Software\\Microsoft\\Windows\\CurrentVersion\\Run",
        KEY_SET_VALUE,
    ) {
        let _ = run_key.delete_value("RustCord");
    }
    let _ = hkcu.delete_subkey_all("Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\RustCord");

    if let Ok(appdata) = std::env::var("APPDATA") {
        let start_lnk =
            PathBuf::from(appdata).join("Microsoft\\Windows\\Start Menu\\Programs\\RustCord.lnk");
        let _ = fs::remove_file(start_lnk);
    }
    for env_key in ["USERPROFILE", "OneDrive", "OneDriveConsumer"] {
        if let Ok(base) = std::env::var(env_key) {
            let _ = fs::remove_file(PathBuf::from(base).join("Desktop\\RustCord.lnk"));
        }
    }

    if let Ok(local_appdata) = std::env::var("LOCALAPPDATA") {
        let install_dir = PathBuf::from(&local_appdata).join("RustSuite").join(APP_FOLDER);
        let legacy_dir = PathBuf::from(&local_appdata).join("RustCord");
        let cmd_str = format!(
            "ping 127.0.0.1 -n 3 >NUL & rmdir /S /Q \"{}\" & rmdir /S /Q \"{}\"",
            install_dir.to_string_lossy(),
            legacy_dir.to_string_lossy()
        );
        let _ = std::process::Command::new("cmd.exe")
            .args(["/C", &cmd_str])
            .creation_flags(CREATE_NO_WINDOW)
            .spawn();
    }

    std::process::exit(0);
}

#[cfg(not(windows))]
fn handle_uninstall_if_requested() {}

fn show_and_focus_main(app: &AppHandle) {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.unminimize();
        let _ = window.show();
        let _ = window.set_focus();
    }
}

fn is_allowed_host(host: &str, allowed: &[&str]) -> bool {
    let host = host.to_ascii_lowercase();
    allowed.iter().any(|domain| {
        host == *domain || host.ends_with(&format!(".{domain}"))
    })
}

fn is_google_auth_host(host: &str) -> bool {
    let host = host.to_ascii_lowercase();
    if is_allowed_host(
        &host,
        &[
            "google.com",
            "googleapis.com",
            "gstatic.com",
            "googleusercontent.com",
            "recaptcha.net",
            "accounts.youtube.com",
        ],
    ) {
        return true;
    }

    let parts: Vec<&str> = host.split('.').collect();
    if parts.len() >= 2
        && parts[parts.len() - 2] == "google"
        && parts[parts.len() - 1].len() == 2
        && parts[parts.len() - 1].chars().all(|c| c.is_ascii_alphabetic())
    {
        return true;
    }

    parts.len() >= 3
        && parts[parts.len() - 3] == "google"
        && matches!(parts[parts.len() - 2], "com" | "co")
        && parts[parts.len() - 1].len() == 2
        && parts[parts.len() - 1].chars().all(|c| c.is_ascii_alphabetic())
}

fn is_internal_url(url: &Url) -> bool {
    match url.scheme() {
        "about" | "blob" | "data" | "tauri" => return true,
        "http" | "https" => {}
        _ => return false,
    }

    let Some(host) = url.host_str() else {
        return false;
    };

    is_google_auth_host(host)
        || is_allowed_host(
            host,
            &[
                "discord.com",
                "discordapp.com",
                "discordapp.net",
                "hcaptcha.com",
                "challenges.cloudflare.com",
                "stripe.com",
                "appleid.apple.com",
            ],
        )
}

fn is_popup_allowed(url: &Url) -> bool {
    match url.scheme() {
        "about" | "blob" | "data" => return true,
        "http" | "https" => {}
        _ => return false,
    }

    let Some(host) = url.host_str() else {
        return false;
    };

    is_google_auth_host(host)
        || is_allowed_host(
            host,
            &[
                "discord.com",
                "discordapp.com",
                "hcaptcha.com",
                "challenges.cloudflare.com",
                "stripe.com",
                "appleid.apple.com",
            ],
        )
}

fn format_tray_tooltip(title: &str) -> String {
    let trimmed = title.trim();
    if let Some(rest) = trimmed.strip_prefix('(') {
        if let Some((count, _)) = rest.split_once(')') {
            if !count.is_empty() && count.chars().all(|c| c.is_ascii_digit()) {
                return format!("RustCord — ({count}) mensajes sin leer");
            }
        }
    }
    if trimmed.starts_with('•') {
        return "RustCord — Actividad sin leer".to_string();
    }
    "RustCord".to_string()
}

#[tauri::command]
fn notify_discord(app: AppHandle, window: WebviewWindow, title: String, body: String) {
    let clean_title = if title.trim().is_empty() {
        "Discord".to_string()
    } else {
        title
    };

    let mut builder = app.notification().builder().title(&clean_title);
    if !body.trim().is_empty() {
        builder = builder.body(&body);
    }
    let _ = builder.show();

    if !window.is_focused().unwrap_or(false) {
        let _ = window.request_user_attention(Some(tauri::UserAttentionType::Informational));
    }
}

#[tauri::command]
fn update_title_badge(app: AppHandle, title: String) {
    if let Some(tray) = app.tray_by_id(TRAY_ID) {
        let tooltip = format_tray_tooltip(&title);
        let _ = tray.set_tooltip(Some(tooltip));
    }
}

#[tauri::command]
fn get_custom_css(app: AppHandle) -> String {
    let Some(dir) = config_dir(&app) else {
        return String::new();
    };
    fs::read_to_string(dir.join("custom.css")).unwrap_or_default()
}

#[tauri::command]
fn win_minimize(window: WebviewWindow) {
    let _ = window.minimize();
}

#[tauri::command]
fn win_toggle_maximize(window: WebviewWindow) -> bool {
    let is_max = window.is_maximized().unwrap_or(false);
    if is_max {
        let _ = window.unmaximize();
        false
    } else {
        let _ = window.maximize();
        true
    }
}

#[tauri::command]
fn win_is_maximized(window: WebviewWindow) -> bool {
    window.is_maximized().unwrap_or(false)
}

#[tauri::command]
fn win_close(window: WebviewWindow) {
    let _ = window.hide();
}

#[tauri::command]
fn win_start_dragging(window: WebviewWindow) {
    let _ = window.start_dragging();
}

#[tauri::command]
fn is_autostart_enabled(app: AppHandle) -> bool {
    app.autolaunch().is_enabled().unwrap_or(false)
}

#[tauri::command]
fn toggle_autostart(app: AppHandle) -> bool {
    let current = app.autolaunch().is_enabled().unwrap_or(false);
    let res = if current {
        app.autolaunch().disable()
    } else {
        app.autolaunch().enable()
    };
    if res.is_ok() {
        !current
    } else {
        current
    }
}

#[tauri::command]
fn check_updates_now(app: AppHandle) {
    let repo = config_dir(&app)
        .and_then(|d| fs::read_to_string(d.join("config.json")).ok())
        .and_then(|raw| serde_json::from_str::<AppConfig>(&raw).ok())
        .map(|c| c.update_repo)
        .unwrap_or_else(default_update_repo);
    std::thread::spawn(move || {
        updater::check_for_updates(app, repo, true);
    });
}

#[tauri::command]
fn open_config_dir(app: AppHandle) {
    if let Some(dir) = config_dir(&app) {
        let _ = app
            .opener()
            .open_path(dir.to_string_lossy().to_string(), None::<&str>);
    }
}

#[tauri::command]
fn get_audio_settings(app: AppHandle) -> AudioSettings {
    let cfg = config_dir(&app)
        .and_then(|d| fs::read_to_string(d.join("config.json")).ok())
        .and_then(|raw| serde_json::from_str::<AppConfig>(&raw).ok())
        .unwrap_or_default();
    AudioSettings {
        volume: cfg.volume.clamp(0.0, 1.0),
        muted: cfg.muted,
        audio_output_id: cfg.audio_output_id,
    }
}

#[tauri::command]
fn set_audio_settings(
    app: AppHandle,
    volume: f32,
    muted: bool,
    audio_output_id: Option<String>,
) {
    let Some(dir) = config_dir(&app) else {
        return;
    };
    let cfg_path = dir.join("config.json");
    let mut cfg: AppConfig = fs::read_to_string(&cfg_path)
        .ok()
        .and_then(|raw| serde_json::from_str(&raw).ok())
        .unwrap_or_default();
    cfg.volume = volume.clamp(0.0, 1.0);
    cfg.muted = muted;
    if let Some(output_id) = audio_output_id {
        cfg.audio_output_id = output_id;
    }
    if let Ok(json) = serde_json::to_string_pretty(&cfg) {
        let _ = fs::write(&cfg_path, json);
    }
}

#[tauri::command]
fn open_volume_mixer() {
    audio::open_classic_volume_mixer();
}

#[cfg(windows)]
fn reset_webview_permissions(app: &AppHandle, window: &WebviewWindow) {
    use webview2_com::Microsoft::Web::WebView2::Win32::{
        ICoreWebView2Profile4, ICoreWebView2_13, COREWEBVIEW2_PERMISSION_KIND_AUTOPLAY,
        COREWEBVIEW2_PERMISSION_KIND_CAMERA, COREWEBVIEW2_PERMISSION_KIND_CLIPBOARD_READ,
        COREWEBVIEW2_PERMISSION_KIND_MICROPHONE, COREWEBVIEW2_PERMISSION_KIND_NOTIFICATIONS,
        COREWEBVIEW2_PERMISSION_STATE_ALLOW,
    };
    use webview2_com::SetPermissionStateCompletedHandler;
    use windows::core::{Interface, HSTRING};

    let app_handle = app.clone();
    let _ = window.with_webview(move |webview| unsafe {
        let Ok(core) = webview.controller().CoreWebView2() else {
            return;
        };
        let Ok(core13) = core.cast::<ICoreWebView2_13>() else {
            return;
        };
        let Ok(profile) = core13.Profile() else {
            return;
        };
        let Ok(profile4) = profile.cast::<ICoreWebView2Profile4>() else {
            return;
        };

        let kinds = [
            COREWEBVIEW2_PERMISSION_KIND_MICROPHONE,
            COREWEBVIEW2_PERMISSION_KIND_CAMERA,
            COREWEBVIEW2_PERMISSION_KIND_NOTIFICATIONS,
            COREWEBVIEW2_PERMISSION_KIND_CLIPBOARD_READ,
            COREWEBVIEW2_PERMISSION_KIND_AUTOPLAY,
        ];
        let total = APP_ORIGINS.len() * kinds.len();
        let mut idx = 0usize;

        for origin in APP_ORIGINS {
            let h_origin = HSTRING::from(*origin);
            for kind in kinds {
                idx += 1;
                if idx == total {
                    let reload_wv = core.clone();
                    let notif_app = app_handle.clone();
                    let handler = SetPermissionStateCompletedHandler::create(Box::new(move |_| {
                        let _ = reload_wv.Reload();
                        let _ = notif_app
                            .notification()
                            .builder()
                            .title("RustCord — Permisos activados")
                            .body("Micrófono, cámara y notificaciones habilitados.")
                            .show();
                        Ok(())
                    }));
                    let _ = profile4.SetPermissionState(
                        kind,
                        &h_origin,
                        COREWEBVIEW2_PERMISSION_STATE_ALLOW,
                        &handler,
                    );
                } else {
                    let handler = SetPermissionStateCompletedHandler::create(Box::new(|_| Ok(())));
                    let _ = profile4.SetPermissionState(
                        kind,
                        &h_origin,
                        COREWEBVIEW2_PERMISSION_STATE_ALLOW,
                        &handler,
                    );
                }
            }
        }
    });
}

#[cfg(not(windows))]
fn reset_webview_permissions(_app: &AppHandle, _window: &WebviewWindow) {}

#[cfg(windows)]
fn clear_webview_cache_and_session(app: &AppHandle, window: &WebviewWindow) {
    use webview2_com::Microsoft::Web::WebView2::Win32::{ICoreWebView2Profile2, ICoreWebView2_13};
    use webview2_com::ClearBrowsingDataCompletedHandler;
    use windows::core::{Interface, HSTRING};

    let app_handle = app.clone();
    let _ = window.with_webview(move |webview| unsafe {
        let Ok(core) = webview.controller().CoreWebView2() else {
            return;
        };
        let Ok(core13) = core.cast::<ICoreWebView2_13>() else {
            return;
        };
        let Ok(profile) = core13.Profile() else {
            return;
        };
        let Ok(profile2) = profile.cast::<ICoreWebView2Profile2>() else {
            return;
        };

        let nav_wv = core.clone();
        let notif_app = app_handle.clone();
        let handler = ClearBrowsingDataCompletedHandler::create(Box::new(move |_| {
            let _ = nav_wv.Navigate(&HSTRING::from(DISCORD_URL));
            let _ = notif_app
                .notification()
                .builder()
                .title("RustCord — Caché y sesión borradas")
                .body("Ya puedes iniciar sesión con otra cuenta.")
                .show();
            Ok(())
        }));
        let _ = profile2.ClearBrowsingDataAll(&handler);
    });
}

#[cfg(not(windows))]
fn clear_webview_cache_and_session(_app: &AppHandle, _window: &WebviewWindow) {}

#[tauri::command]
fn reset_permissions(app: AppHandle, window: WebviewWindow) {
    reset_webview_permissions(&app, &window);
}

#[tauri::command]
fn clear_browsing_data(app: AppHandle, window: WebviewWindow) {
    clear_webview_cache_and_session(&app, &window);
}

#[tauri::command]
fn app_quit(app: AppHandle) {
    save_window_state(&app);
    app.exit(0);
}

fn setup_tray(app: &AppHandle, update_repo: String) -> tauri::Result<()> {
    let show_item = MenuItem::with_id(app, "show", "Abrir RustCord", true, None::<&str>)?;
    let mute_item = MenuItem::with_id(
        app,
        "mute",
        "Silenciar micrófono (Ctrl+Shift+M)",
        true,
        None::<&str>,
    )?;
    let deafen_item = MenuItem::with_id(
        app,
        "deafen",
        "Ensordecer (Ctrl+Shift+D)",
        true,
        None::<&str>,
    )?;
    let autostart_enabled = app.autolaunch().is_enabled().unwrap_or(false);
    let autostart_item = CheckMenuItem::with_id(
        app,
        "autostart",
        "Iniciar con Windows",
        true,
        autostart_enabled,
        None::<&str>,
    )?;
    let check_updates_item = MenuItem::with_id(
        app,
        "check_updates",
        "Buscar actualizaciones",
        true,
        None::<&str>,
    )?;
    let reload_item = MenuItem::with_id(app, "reload", "Recargar Discord", true, None::<&str>)?;
    let open_config_item = MenuItem::with_id(
        app,
        "open_config",
        "Abrir carpeta de configuración (CSS)",
        true,
        None::<&str>,
    )?;
    let open_mixer_item = MenuItem::with_id(
        app,
        "open_mixer",
        "Mezclador de volumen (Windows)",
        true,
        None::<&str>,
    )?;
    let reset_perms_item = MenuItem::with_id(
        app,
        "reset_permissions",
        "Activar permisos (Micrófono / Cámara)",
        true,
        None::<&str>,
    )?;
    let clear_cache_item = MenuItem::with_id(
        app,
        "clear_cache",
        "Borrar caché y cambiar cuenta",
        true,
        None::<&str>,
    )?;
    let quit_item = MenuItem::with_id(app, "quit", "Salir de RustCord", true, None::<&str>)?;

    let sep1 = PredefinedMenuItem::separator(app)?;
    let sep2 = PredefinedMenuItem::separator(app)?;
    let sep3 = PredefinedMenuItem::separator(app)?;

    let menu = Menu::with_items(
        app,
        &[
            &show_item,
            &sep1,
            &mute_item,
            &deafen_item,
            &sep2,
            &autostart_item,
            &check_updates_item,
            &reload_item,
            &open_config_item,
            &open_mixer_item,
            &reset_perms_item,
            &clear_cache_item,
            &sep3,
            &quit_item,
        ],
    )?;

    let autostart_menu_handle = autostart_item.clone();
    let icon = app
        .default_window_icon()
        .cloned()
        .expect("default window icon must exist");

    TrayIconBuilder::with_id(TRAY_ID)
        .icon(icon)
        .tooltip("RustCord")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(move |app, event| match event.id.as_ref() {
            "show" => show_and_focus_main(app),
            "mute" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.eval("window.__rustcord_toggle_mute?.()");
                }
            }
            "deafen" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.eval("window.__rustcord_toggle_deafen?.()");
                }
            }
            "autostart" => {
                let current = app.autolaunch().is_enabled().unwrap_or(false);
                let res = if current {
                    app.autolaunch().disable()
                } else {
                    app.autolaunch().enable()
                };
                if res.is_ok() {
                    let _ = autostart_menu_handle.set_checked(!current);
                }
            }
            "check_updates" => {
                let app_handle = app.clone();
                let repo = update_repo.clone();
                std::thread::spawn(move || {
                    updater::check_for_updates(app_handle, repo, true);
                });
            }
            "reload" => {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.eval("window.location.reload()");
                }
            }
            "open_config" => {
                if let Some(dir) = config_dir(app) {
                    let _ = app.opener().open_path(dir.to_string_lossy().to_string(), None::<&str>);
                }
            }
            "open_mixer" => {
                audio::open_classic_volume_mixer();
            }
            "reset_permissions" => {
                show_and_focus_main(app);
                if let Some(window) = app.get_webview_window("main") {
                    reset_webview_permissions(app, &window);
                }
            }
            "clear_cache" => {
                show_and_focus_main(app);
                if let Some(window) = app.get_webview_window("main") {
                    clear_webview_cache_and_session(app, &window);
                }
            }
            "quit" => {
                save_window_state(app);
                app.exit(0);
            }
            _ => {}
        })
        .on_tray_icon_event(|tray, event| {
            if let TrayIconEvent::Click {
                button: MouseButton::Left,
                button_state: MouseButtonState::Up,
                ..
            } = event
            {
                let app = tray.app_handle();
                if let Some(window) = app.get_webview_window("main") {
                    let visible = window.is_visible().unwrap_or(false);
                    let minimized = window.is_minimized().unwrap_or(false);
                    let focused = window.is_focused().unwrap_or(false);
                    if !visible || minimized {
                        show_and_focus_main(app);
                    } else if focused {
                        let _ = window.hide();
                    } else {
                        let _ = window.set_focus();
                    }
                }
            }
        })
        .build(app)?;

    Ok(())
}

fn setup_global_shortcuts(app: &AppHandle) {
    if let Err(err) = app.plugin(tauri_plugin_global_shortcut::Builder::new().build()) {
        eprintln!("Warning: could not initialize global shortcut plugin: {err}");
        return;
    }

    if let Err(err) = app
        .global_shortcut()
        .on_shortcut("ctrl+shift+m", |app, _shortcut, event| {
            if event.state == ShortcutState::Pressed {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.eval("window.__rustcord_toggle_mute?.()");
                }
            }
        })
    {
        eprintln!("Warning: could not register ctrl+shift+m shortcut: {err}");
    }

    if let Err(err) = app
        .global_shortcut()
        .on_shortcut("ctrl+shift+d", |app, _shortcut, event| {
            if event.state == ShortcutState::Pressed {
                if let Some(window) = app.get_webview_window("main") {
                    let _ = window.eval("window.__rustcord_toggle_deafen?.()");
                }
            }
        })
    {
        eprintln!("Warning: could not register ctrl+shift+d shortcut: {err}");
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    handle_uninstall_if_requested();

    tauri::Builder::default()
        .plugin(tauri_plugin_single_instance::init(|app, _argv, _cwd| {
            show_and_focus_main(app);
        }))
        .plugin(tauri_plugin_autostart::init(
            MacosLauncher::LaunchAgent,
            Some(vec!["--minimized"]),
        ))
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            notify_discord,
            update_title_badge,
            get_custom_css,
            win_minimize,
            win_toggle_maximize,
            win_is_maximized,
            win_close,
            win_start_dragging,
            is_autostart_enabled,
            toggle_autostart,
            check_updates_now,
            open_config_dir,
            get_audio_settings,
            set_audio_settings,
            open_volume_mixer,
            reset_permissions,
            clear_browsing_data,
            app_quit
        ])
        .setup(|app| {
            let handle = app.handle();
            let cfg = ensure_config_files(handle);

            let start_minimized = std::env::args().any(|arg| arg == "--minimized");
            let discord_url: Url = DISCORD_URL.parse().expect("valid Discord URL");

            let nav_app = handle.clone();
            let new_win_app = handle.clone();

            let mut builder = WebviewWindowBuilder::new(app, "main", WebviewUrl::External(discord_url))
                .title("RustCord")
                .min_inner_size(800.0, 560.0)
                .decorations(false)
                .resizable(true)
                .shadow(true)
                .theme(Some(Theme::Dark))
                .background_color(tauri::window::Color(30, 31, 34, 255))
                .visible(!start_minimized)
                .initialization_script(include_str!("inject.js"));

            if let Some(dir) = suite_app_dir() {
                let wv_dir = dir.join("webview");
                let _ = fs::create_dir_all(&wv_dir);
                builder = builder.data_directory(wv_dir);
            }

            if let Some(ws) = load_window_state() {
                builder = builder.inner_size(ws.width, ws.height).position(ws.x, ws.y);
                if ws.maximized {
                    builder = builder.maximized(true);
                }
            } else {
                builder = builder.inner_size(1280.0, 800.0).center();
            }

            let window = builder
                .on_navigation(move |url| {
                    if is_internal_url(url) {
                        true
                    } else {
                        if matches!(url.scheme(), "http" | "https") {
                            let _ = nav_app.opener().open_url(url.as_str(), None::<&str>);
                        }
                        false
                    }
                })
                .on_new_window(move |url, _features| {
                    if is_popup_allowed(&url) {
                        NewWindowResponse::Allow
                    } else {
                        if matches!(url.scheme(), "http" | "https") {
                            let _ = new_win_app.opener().open_url(url.as_str(), None::<&str>);
                        }
                        NewWindowResponse::Deny
                    }
                })
                .build()?;

            let close_window = window.clone();
            let close_app = handle.clone();
            window.on_window_event(move |event| {
                if let WindowEvent::CloseRequested { api, .. } = event {
                    api.prevent_close();
                    save_window_state(&close_app);
                    let _ = close_window.hide();
                }
            });

            setup_tray(handle, cfg.update_repo.clone())?;
            setup_global_shortcuts(handle);
            #[cfg(windows)]
            audio::spawn_audio_session_tagger("RustCord", APP_AUDIO_GROUP_GUID);
            if cfg.auto_update {
                updater::spawn_periodic_update_checker(handle.clone(), cfg.update_repo);
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running RustCord");
}

#[cfg(test)]
mod tests {
    use super::is_google_auth_host;

    #[test]
    fn validates_google_auth_hosts_including_regional_tlds() {
        assert!(is_google_auth_host("accounts.google.com"));
        assert!(is_google_auth_host("accounts.google.com.co"));
        assert!(is_google_auth_host("www.google.es"));
        assert!(is_google_auth_host("accounts.google.co.uk"));
        assert!(is_google_auth_host("accounts.youtube.com"));
        assert!(is_google_auth_host("ssl.gstatic.com"));
        assert!(!is_google_auth_host("evilgoogle.com"));
        assert!(!is_google_auth_host("google.com.evil.org"));
    }
}
