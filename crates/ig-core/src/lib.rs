//! Core domain logic for Instagram Rip.
//!
//! Everything in this crate is platform independent: the Tauri shell in
//! `src-tauri` only wires these types to commands and the web UI. Keeping the
//! logic here means it can be unit tested on any machine and reused later
//! (CLI, desktop preview, background workers).

pub mod adblock;
pub mod client;
pub mod download;
pub mod error;
pub mod models;

pub use client::InstagramClient;
pub use error::{Error, Result};

/// Application name shown in the UI and in logs.
pub const APP_NAME: &str = "Instagram Rip";

/// Sent on every outbound request.
pub const USER_AGENT: &str = concat!("InstagramRip/", env!("CARGO_PKG_VERSION"));
