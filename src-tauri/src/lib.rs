use tauri::{AppHandle, Manager, LogicalSize, PhysicalPosition, PhysicalSize};
use std::sync::Mutex;

#[derive(Default)]
struct PetPosition(Mutex<Option<PhysicalPosition<i32>>>);

#[tauri::command]
fn drag_pet(window: tauri::WebviewWindow) -> Result<(), String> {
    window.start_dragging().map_err(|e| e.to_string())
}

fn resize(app: &AppHandle, pet: bool) -> tauri::Result<()> {
    let Some(win) = app.get_webview_window("main") else { return Ok(()) };
    let pos = app.state::<PetPosition>();
    if !pet {
        *pos.0.lock().unwrap() = Some(win.outer_position()?);
    }
    if win.is_fullscreen()? { win.set_fullscreen(false)?; }
    if win.is_maximized()? { win.unmaximize()?; }
    win.set_min_size(None::<PhysicalSize<u32>>)?;
    win.set_max_size(None::<PhysicalSize<u32>>)?;
    win.set_resizable(true)?;
    win.set_decorations(!pet)?;
    win.set_always_on_top(pet)?;
    #[cfg(any(target_os="windows",target_os="macos"))]
    win.set_shadow(!pet)?;
    if pet {
        win.set_size(LogicalSize::new(184.,184.))?;
        win.set_resizable(false)?;
        if let Some(m) = win.current_monitor()?.or(win.primary_monitor()?) {
            let area = m.work_area();
            let size = win.outer_size()?;
            let x = area.position.x + area.size.width.saturating_sub(size.width + 24) as i32;
            let y = area.position.y + area.size.height.saturating_sub(size.height + 24) as i32;
            let saved = *pos.0.lock().unwrap();
            let target = saved.filter(|p| p.x >= area.position.x && p.y >= area.position.y
                && p.x <= x + 24 && p.y <= y + 24).unwrap_or(PhysicalPosition::new(x,y));
            win.set_position(target)?;
        }
    } else {
        win.set_min_size(Some(LogicalSize::new(360.,420.)))?;
        win.set_size(LogicalSize::new(1180.,780.))?;
        win.center()?;
        win.maximize()?;
    }
    Ok(())
}

#[tauri::command]
fn switch_view_mode(app: AppHandle, mode: String) -> Result<(), String> {
    resize(&app, mode == "widget").map_err(|e| e.to_string())
}

#[tauri::command]
fn toggle_fullscreen(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        if let Ok(is_full) = window.is_fullscreen() {
            let _ = window.set_fullscreen(!is_full);
        }
        Ok(())
    } else {
        Err("Main window not found".into())
    }
}

#[tauri::command]
fn minimize_app(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.minimize();
        Ok(())
    } else {
        Err("Main window not found".into())
    }
}

#[tauri::command]
fn close_app(app: AppHandle) -> Result<(), String> {
    if let Some(window) = app.get_webview_window("main") {
        let _ = window.close();
        Ok(())
    } else {
        Err("Main window not found".into())
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .manage(PetPosition::default())
        .setup(|app| {
            if let Err(err) = resize(app.handle(), true) {
                eprintln!("Could not position pet: {err}");
            }
            Ok(())
        })
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            drag_pet,
            switch_view_mode,
            toggle_fullscreen,
            minimize_app,
            close_app
        ])
        .run(tauri::generate_context!())
        .expect("error while running goPanda tauri application");
}
