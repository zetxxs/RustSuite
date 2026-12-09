#[cfg(windows)]
use std::collections::HashSet;
#[cfg(windows)]
use std::ffi::c_void;
#[cfg(windows)]
use std::os::windows::process::CommandExt;
#[cfg(windows)]
use std::process::Command;
#[cfg(windows)]
use std::thread;
#[cfg(windows)]
use std::time::Duration;

#[cfg(windows)]
pub use windows::core::GUID;

#[cfg(windows)]
fn collect_descendant_pids_from_pairs(root_pid: u32, pairs: &[(u32, u32)]) -> HashSet<u32> {
    let mut set = HashSet::new();
    set.insert(root_pid);
    loop {
        let mut added = false;
        for &(pid, ppid) in pairs {
            if set.contains(&ppid) && set.insert(pid) {
                added = true;
            }
        }
        if !added {
            break;
        }
    }
    set
}

#[cfg(windows)]
struct HandleGuard(windows::Win32::Foundation::HANDLE);

#[cfg(windows)]
impl Drop for HandleGuard {
    fn drop(&mut self) {
        unsafe {
            let _ = windows::Win32::Foundation::CloseHandle(self.0);
        }
    }
}

#[cfg(windows)]
fn collect_descendant_pids(root_pid: u32) -> HashSet<u32> {
    use windows::Win32::System::Diagnostics::ToolHelp::{
        CreateToolhelp32Snapshot, Process32FirstW, Process32NextW, PROCESSENTRY32W,
        TH32CS_SNAPPROCESS,
    };

    let mut pairs = Vec::new();
    unsafe {
        let Ok(snapshot) = CreateToolhelp32Snapshot(TH32CS_SNAPPROCESS, 0) else {
            return collect_descendant_pids_from_pairs(root_pid, &pairs);
        };
        let _guard = HandleGuard(snapshot);

        let mut entry = PROCESSENTRY32W {
            dwSize: std::mem::size_of::<PROCESSENTRY32W>() as u32,
            ..Default::default()
        };
        if Process32FirstW(snapshot, &mut entry).is_ok() {
            loop {
                pairs.push((entry.th32ProcessID, entry.th32ParentProcessID));
                if Process32NextW(snapshot, &mut entry).is_err() {
                    break;
                }
            }
        }
    }
    collect_descendant_pids_from_pairs(root_pid, &pairs)
}

#[cfg(windows)]
unsafe fn read_and_free_pwstr(pwstr: windows::core::PWSTR) -> Option<String> {
    use windows::Win32::System::Com::CoTaskMemFree;

    if pwstr.is_null() {
        return None;
    }
    let text = pwstr.to_string().ok();
    CoTaskMemFree(Some(pwstr.0 as *const c_void));
    text
}

#[cfg(windows)]
fn tag_matching_audio_sessions(
    descendant_pids: &HashSet<u32>,
    display_name: &str,
    icon_path: Option<&str>,
    group_guid: &GUID,
) {
    use windows::core::{Interface, HSTRING};
    use windows::Win32::Media::Audio::{
        eRender, IAudioSessionControl2, IAudioSessionManager2, IMMDeviceEnumerator,
        MMDeviceEnumerator, DEVICE_STATE_ACTIVE,
    };
    use windows::Win32::System::Com::{CoCreateInstance, CLSCTX_ALL};

    unsafe {
        let Ok(enumerator) = CoCreateInstance::<_, IMMDeviceEnumerator>(
            &MMDeviceEnumerator,
            None,
            CLSCTX_ALL,
        ) else {
            return;
        };

        let Ok(collection) = enumerator.EnumAudioEndpoints(eRender, DEVICE_STATE_ACTIVE) else {
            return;
        };
        let Ok(device_count) = collection.GetCount() else {
            return;
        };

        let h_name = HSTRING::from(display_name);
        let h_icon = icon_path.map(HSTRING::from);

        for idx in 0..device_count {
            let Ok(device) = collection.Item(idx) else {
                continue;
            };
            let Ok(session_mgr) = device.Activate::<IAudioSessionManager2>(CLSCTX_ALL, None) else {
                continue;
            };
            let Ok(session_enum) = session_mgr.GetSessionEnumerator() else {
                continue;
            };
            let Ok(session_count) = session_enum.GetCount() else {
                continue;
            };

            for s_idx in 0..session_count {
                let Ok(control) = session_enum.GetSession(s_idx) else {
                    continue;
                };
                let Ok(control2) = control.cast::<IAudioSessionControl2>() else {
                    continue;
                };
                let Ok(pid) = control2.GetProcessId() else {
                    continue;
                };
                if !descendant_pids.contains(&pid) {
                    continue;
                }

                let current_name = control2
                    .GetDisplayName()
                    .ok()
                    .and_then(|p| read_and_free_pwstr(p))
                    .unwrap_or_default();
                if current_name != display_name {
                    let _ = control2.SetDisplayName(&h_name, std::ptr::null());
                }

                if let (Some(target_icon), Some(h_ic)) = (icon_path, h_icon.as_ref()) {
                    let current_icon = control2
                        .GetIconPath()
                        .ok()
                        .and_then(|p| read_and_free_pwstr(p))
                        .unwrap_or_default();
                    if current_icon != target_icon {
                        let _ = control2.SetIconPath(h_ic, std::ptr::null());
                    }
                }

                let current_group = control2.GetGroupingParam().unwrap_or_default();
                if current_group != *group_guid {
                    let _ = control2.SetGroupingParam(group_guid, std::ptr::null());
                }
            }
        }
    }
}

#[cfg(windows)]
pub fn spawn_audio_session_tagger(display_name: &'static str, group_guid: GUID) {
    thread::spawn(move || {
        use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};

        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
        }

        let icon_path = std::env::current_exe()
            .ok()
            .map(|p| format!("{},0", p.to_string_lossy()));
        let root_pid = std::process::id();

        thread::sleep(Duration::from_secs(1));
        loop {
            let pids = collect_descendant_pids(root_pid);
            tag_matching_audio_sessions(&pids, display_name, icon_path.as_deref(), &group_guid);
            thread::sleep(Duration::from_secs(2));
        }
    });
}

#[cfg(windows)]
pub fn open_classic_volume_mixer() {
    const DETACHED_PROCESS: u32 = 0x00000008;
    const CREATE_NEW_PROCESS_GROUP: u32 = 0x00000200;

    let _ = Command::new("sndvol.exe")
        .creation_flags(DETACHED_PROCESS | CREATE_NEW_PROCESS_GROUP)
        .spawn();
}

#[cfg(not(windows))]
pub fn open_classic_volume_mixer() {}

#[cfg(test)]
mod tests {
    use super::collect_descendant_pids_from_pairs;

    #[test]
    fn collects_multi_level_webview_audio_descendants() {
        let pairs = vec![
            (100, 1),    // app root
            (200, 100),  // msedgewebview2 browser
            (300, 200),  // msedgewebview2 audio.mojom.AudioService
            (400, 1),    // unrelated app
            (500, 400),  // unrelated WebView2 child
        ];
        let pids = collect_descendant_pids_from_pairs(100, &pairs);
        assert!(pids.contains(&100));
        assert!(pids.contains(&200));
        assert!(pids.contains(&300));
        assert!(!pids.contains(&400));
        assert!(!pids.contains(&500));
    }
}
