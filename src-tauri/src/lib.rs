//! Tauri command surface.
//!
//! Keep this file thin: it should only translate between the web UI and
//! `ig-core`. Business logic belongs in `crates/ig-core`.

use std::sync::OnceLock;

use ig_core::APP_NAME;
use ig_core::adblock::AdblockEngine;
use ig_core::download;
use ig_core::models::Media;
use serde::Serialize;

static ADBLOCK: OnceLock<AdblockEngine> = OnceLock::new();

fn adblock() -> &'static AdblockEngine {
    ADBLOCK.get_or_init(AdblockEngine::builtin)
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct AppInfo {
    name: &'static str,
    version: &'static str,
    platform: &'static str,
}

#[tauri::command]
fn app_info() -> AppInfo {
    AppInfo {
        name: APP_NAME,
        version: env!("CARGO_PKG_VERSION"),
        platform: std::env::consts::OS,
    }
}

/// Returns the matched rule label when `url` should be blocked.
#[tauri::command]
fn adblock_reason(url: String) -> Option<String> {
    adblock().block_reason(&url).map(str::to_owned)
}

/// Resolves the best watermark-free source for a media item.
#[tauri::command]
fn download_source(media: Media) -> Result<String, String> {
    download::best_download(&media)
        .map(|source| source.url.clone())
        .map_err(|error| error.to_string())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .invoke_handler(tauri::generate_handler![
            app_info,
            adblock_reason,
            download_source
        ])
        .run(tauri::generate_context!())
        .expect("error while running Instagram Rip");
}
