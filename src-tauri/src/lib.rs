use serde::Serialize;
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

const STATE_FILE: &str = "chillghar-admin-state.json";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct SystemInfo {
    app_name: String,
    version: String,
    os: String,
    arch: String,
    data_dir: String,
}

fn state_path(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to resolve app data dir: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create app data dir: {e}"))?;
    Ok(dir.join(STATE_FILE))
}

#[tauri::command]
fn load_admin_state(app: AppHandle) -> Result<String, String> {
    let path = state_path(&app)?;
    if !path.exists() {
        return Ok(String::new());
    }
    fs::read_to_string(&path).map_err(|e| format!("Failed to read state file: {e}"))
}

#[tauri::command]
fn save_admin_state(app: AppHandle, payload: String) -> Result<(), String> {
    let path = state_path(&app)?;
    let tmp_path = path.with_extension("json.tmp");
    fs::write(&tmp_path, payload.as_bytes())
        .map_err(|e| format!("Failed to write temp state file: {e}"))?;
    fs::rename(&tmp_path, &path).map_err(|e| format!("Failed to commit state file: {e}"))?;
    Ok(())
}

#[tauri::command]
fn export_report(app: AppHandle, filename: String, content: String) -> Result<String, String> {
    let safe_name: String = filename
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '.' || c == '-' || c == '_' {
                c
            } else {
                '_'
            }
        })
        .collect();

    let base_dir = app
        .path()
        .download_dir()
        .or_else(|_| app.path().app_data_dir())
        .map_err(|e| format!("Failed to resolve export dir: {e}"))?;

    fs::create_dir_all(&base_dir).map_err(|e| format!("Failed to create export dir: {e}"))?;
    let target = base_dir.join(safe_name);
    fs::write(&target, content.as_bytes())
        .map_err(|e| format!("Failed to write export file: {e}"))?;

    Ok(target.to_string_lossy().to_string())
}

#[tauri::command]
fn get_system_info(app: AppHandle) -> Result<SystemInfo, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map(|p| p.to_string_lossy().to_string())
        .unwrap_or_else(|_| "unknown".to_string());

    Ok(SystemInfo {
        app_name: "Chill Ghar Admin".to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        data_dir: dir,
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            load_admin_state,
            save_admin_state,
            export_report,
            get_system_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running Chill Ghar Admin");
}
