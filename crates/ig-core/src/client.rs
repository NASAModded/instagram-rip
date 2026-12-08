//! HTTP entry point for Instagram.
//!
//! The real mobile API is private, signed and requires a logged-in session, so
//! this client intentionally stops at the transport boundary: it owns the
//! `reqwest` client, the user agent and the adblock engine, and returns
//! [`Error::NotImplemented`] for endpoints that still need a real transport.
//!
//! Implement `fetch_feed` (and friends) against a [`Transport`] once the
//! session/auth work in `docs/ARCHITECTURE.md` is done — the rest of the app
//! only consumes the [`crate::models`] types, so nothing else has to change.

use crate::adblock::AdblockEngine;
use crate::models::FeedPage;
use crate::{Error, Result, USER_AGENT};

pub struct InstagramClient {
    http: reqwest::Client,
    adblock: AdblockEngine,
}

impl InstagramClient {
    pub fn new() -> Result<Self> {
        let http = reqwest::Client::builder().user_agent(USER_AGENT).build()?;
        Ok(Self {
            http,
            adblock: AdblockEngine::builtin(),
        })
    }

    /// Shared HTTP client. Reuse it — building one per request costs a TLS
    /// handshake and is the main source of jank on mobile.
    pub fn http(&self) -> &reqwest::Client {
        &self.http
    }

    pub fn adblock(&self) -> &AdblockEngine {
        &self.adblock
    }

    /// Home feed. Needs the private mobile transport; see module docs.
    pub async fn fetch_feed(&self, _cursor: Option<&str>) -> Result<FeedPage> {
        Err(Error::NotImplemented(
            "feed fetching: the private mobile API transport is not built yet",
        ))
    }
}

impl Default for InstagramClient {
    fn default() -> Self {
        Self::new().expect("failed to build the shared HTTP client")
    }
}
