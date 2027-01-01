#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
mod transfer;
use serde::{Deserialize, Serialize};
use std::{
    fs,
    path::PathBuf,
    sync::{
        atomic::{AtomicBool, Ordering},
        Arc, Mutex,
    },
};
use tauri::{AppHandle, DragDropEvent, Emitter, Manager, State, WindowEvent};
use transfer::{select, target, transmit, Failure, Selection};

type Reply<T> = Result<T, (&'static str, u64)>;
fn failure(Failure(k, n): Failure) -> (&'static str, u64) {
    (k, n)
}

#[derive(Default)]
struct Session {
    file: Option<Selection>,
    dropped: Vec<PathBuf>,
    revision: u32,
    active: Option<(u32, Arc<AtomicBool>)>,
}
type Shared = Mutex<Session>;
#[derive(Serialize)]
struct Description {
    name: String,
    size: u64,
    suspicious: bool,
    revision: u32,
}
#[tauri::command]
async fn choose_file(app: AppHandle, dropped: bool) -> Reply<Option<Description>> {
    let path = if dropped {
        let state = app.state::<Shared>();
        let mut session = state.lock().map_err(|_| ("busy", 0))?;
        let mut files = std::mem::take(&mut session.dropped);
        if files.len() != 1 {
            return Err(("badFile", 0));
        }
        files.remove(0)
    } else {
        let Some(p) = rfd::AsyncFileDialog::new()
            .add_filter("ELF / BIN", &["elf", "bin"])
            .pick_file()
            .await
        else {
            return Ok(None);
        };
        p.path().to_owned()
    };
    let file = tauri::async_runtime::spawn_blocking(move || select(&path))
        .await
        .map_err(|_| ("readError", 0))?
        .map_err(failure)?;
    let state = app.state::<Shared>();
    let mut session = state.lock().map_err(|_| ("busy", 0))?;
    if session.active.is_some() {
        return Err(("busy", 0));
    }
    session.revision = session.revision.wrapping_add(1);
    let desc = Description {
        name: file.name.clone(),
        size: file.size,
        suspicious: file.suspicious,
        revision: session.revision,
    };
    session.file = Some(file);
    Ok(Some(desc))
}
#[tauri::command]
fn forget_file(state: State<'_, Shared>) {
    if let Ok(mut session) = state.lock() {
        if session.active.is_none() {
            session.file = None;
        }
    }
}
#[tauri::command]
fn cancel(state: State<'_, Shared>, job: u32) {
    if let Ok(session) = state.lock() {
        if let Some((id, flag)) = &session.active {
            if *id == job {
                flag.store(true, Ordering::Release)
            }
        }
    }
}
#[tauri::command]
async fn send_file(
    app: AppHandle,
    job: u32,
    revision: u32,
    ip: String,
    port: u16,
    confirmed: bool,
) -> Reply<String> {
    let addr = target(&ip, port).map_err(failure)?;
    let stop = Arc::new(AtomicBool::new(false));
    let (input, size) = {
        let shared = app.state::<Shared>();
        let mut session = shared.lock().map_err(|_| ("busy", 0))?;
        if session.active.is_some() {
            return Err(("busy", 0));
        }
        if session.revision != revision {
            return Err(("changed", 0));
        }
        let file = session.file.as_ref().ok_or(("needFile", 0))?;
        let input = file.reader(confirmed).map_err(failure)?;
        let size = file.size;
        session.active = Some((job, stop.clone()));
        (input, size)
    };
    let handle = app.clone();
    let result = tauri::async_runtime::spawn_blocking(move || {
        let mut previous = None;
        transmit(input, size, addr, &stop, |n| {
            let pct = (n as u128 * 100 / size as u128) as u8;
            if previous != Some(pct) {
                let _ = handle.emit("mb-progress", (job, pct));
                previous = Some(pct)
            }
        })
    })
    .await;
    let shared = app.state::<Shared>();
    shared.lock().map_err(|_| ("busy", 0))?.active = None;
    result.map_err(|_| ("network", 0))?.map_err(failure)
}
#[derive(Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct Device {
    ip: String,
    port: String,
    system: u8,
    #[serde(default)]
    name: String,
}
impl Device {
    fn valid(&self) -> bool {
        self.system < 3
            && self.name.chars().count() <= 32
            && !self.name.chars().any(char::is_control)
            && self.port.len() <= 5
            && self.port.bytes().all(|c| c.is_ascii_digit())
            && target(&self.ip, self.port.parse().unwrap_or(0)).is_ok()
    }
}
#[derive(Default, Deserialize, Serialize)]
#[serde(deny_unknown_fields)]
struct Preferences {
    en: Option<bool>,
    mask: bool,
    last: Option<Device>,
    items: Vec<Device>,
}
impl Preferences {
    fn valid(&self) -> bool {
        self.items.len() <= 5
            && self
                .items
                .iter()
                .all(|d| d.valid() && !d.name.trim().is_empty())
            && self.last.as_ref().is_none_or(Device::valid)
    }
}
fn config(app: &AppHandle) -> Result<PathBuf, ()> {
    app.path()
        .app_config_dir()
        .map(|d| d.join("settings.json"))
        .map_err(|_| ())
}
#[tauri::command]
fn preferences(app: AppHandle) -> Result<Preferences, ()> {
    let p = config(&app)?;
    match fs::read(&p) {
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(Preferences::default()),
        Ok(data) if data.len() < 32768 => {
            let prefs: Preferences = serde_json::from_slice(&data).map_err(|_| ())?;
            if prefs.valid() {
                Ok(prefs)
            } else {
                Err(())
            }
        }
        _ => Err(()),
    }
}
#[tauri::command]
fn save_preferences(app: AppHandle, prefs: Preferences) -> Result<(), ()> {
    if !prefs.valid() {
        return Err(());
    }
    let p = config(&app)?;
    fs::create_dir_all(p.parent().ok_or(())?).map_err(|_| ())?;
    let temp = p.with_extension("tmp");
    fs::write(&temp, serde_json::to_vec(&prefs).map_err(|_| ())?).map_err(|_| ())?;
    fs::rename(temp, p).map_err(|_| ())
}
#[tauri::command]
fn open_link(link: String) -> Result<(), ()> {
    let url = match link.as_str() {
        "YouTube" => "https://www.youtube.com/@modbayt",
        "Telegram" => "https://t.me/modbytelab",
        "X" => "https://x.com/modbayt",
        #[cfg(target_os = "macos")]
        "settings" => {
            "x-apple.systempreferences:com.apple.preference.security?Privacy_LocalNetwork"
        }
        _ => return Err(()),
    };
    open::that(url).map_err(|_| ())
}
fn main() {
    tauri::Builder::default()
        .manage(Shared::default())
        .on_window_event(|window, event| match event {
            WindowEvent::DragDrop(DragDropEvent::Drop { paths, .. }) => {
                let state = window.state::<Shared>();
                if let Ok(mut s) = state.lock() {
                    if s.active.is_none() {
                        s.dropped = paths.clone();
                        drop(s);
                        let _ = window.emit("mb-drop", ());
                    }
                };
            }
            WindowEvent::DragDrop(DragDropEvent::Enter { .. }) => {
                let _ = window.emit("mb-hover", true);
            }
            WindowEvent::DragDrop(DragDropEvent::Leave) => {
                let _ = window.emit("mb-hover", false);
            }
            _ => {}
        })
        .invoke_handler(tauri::generate_handler![
            choose_file,
            forget_file,
            cancel,
            send_file,
            preferences,
            save_preferences,
            open_link
        ])
        .run(tauri::generate_context!())
        .expect("ModByte Cat");
}
