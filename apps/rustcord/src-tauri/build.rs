fn main() {
    tauri_build::try_build(
        tauri_build::Attributes::new().app_manifest(
            tauri_build::AppManifest::new().commands(&[
                "notify_discord",
                "update_title_badge",
                "get_custom_css",
                "win_minimize",
                "win_toggle_maximize",
                "win_is_maximized",
                "win_close",
                "win_start_dragging",
                "is_autostart_enabled",
                "toggle_autostart",
                "check_updates_now",
                "open_config_dir",
                "get_audio_settings",
                "set_audio_settings",
                "open_volume_mixer",
                "reset_permissions",
                "clear_browsing_data",
                "app_quit",
            ]),
        ),
    )
    .expect("failed to run tauri-build");
}
