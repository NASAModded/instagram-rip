//! Wire types shared between Rust and the web UI.
//!
//! Field names are camelCase on purpose: these structs are serialized straight
//! into TypeScript (`src/lib/types.ts` mirrors them). Keep the two in sync.

use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct User {
    pub id: String,
    pub username: String,
    pub full_name: String,
    #[serde(default)]
    pub avatar_url: Option<String>,
    #[serde(default)]
    pub is_verified: bool,
}

#[derive(Debug, Clone, Copy, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "snake_case")]
pub enum MediaKind {
    Image,
    Video,
    Carousel,
}

/// One downloadable variant of a piece of media.
///
/// Instagram serves several renditions of the same video; some carry the
/// watermark overlay. The download feature picks from these.
#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct MediaSource {
    pub url: String,
    pub width: u32,
    pub height: u32,
    #[serde(default)]
    pub has_watermark: bool,
    /// Separate audio track (DASH), not a video rendition.
    #[serde(default)]
    pub is_audio: bool,
}

impl MediaSource {
    pub fn pixels(&self) -> u64 {
        u64::from(self.width) * u64::from(self.height)
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Media {
    pub id: String,
    pub kind: MediaKind,
    #[serde(default)]
    pub thumbnail_url: Option<String>,
    #[serde(default)]
    pub sources: Vec<MediaSource>,
    #[serde(default)]
    pub duration_secs: Option<f64>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Post {
    pub id: String,
    pub user: User,
    #[serde(default)]
    pub caption: String,
    pub taken_at: i64,
    #[serde(default)]
    pub like_count: u64,
    #[serde(default)]
    pub comment_count: u64,
    /// Ads are inlined in the normal feed and flagged rather than served from a
    /// separate endpoint, which is why the filter lives here and not only in
    /// URL rules.
    #[serde(default)]
    pub is_sponsored: bool,
    #[serde(default)]
    pub media: Vec<Media>,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Story {
    pub id: String,
    pub user: User,
    pub published_at: i64,
    #[serde(default)]
    pub seen: bool,
    pub media: Media,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct Message {
    pub id: String,
    pub thread_id: String,
    pub sender_id: String,
    pub body: String,
    pub sent_at: i64,
    #[serde(default)]
    pub read: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Thread {
    pub id: String,
    pub title: String,
    #[serde(default)]
    pub avatar_url: Option<String>,
    #[serde(default)]
    pub unread_count: u32,
    #[serde(default)]
    pub messages: Vec<Message>,
}

#[derive(Debug, Clone, Default, Serialize, Deserialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct FeedPage {
    #[serde(default)]
    pub items: Vec<Post>,
    #[serde(default)]
    pub next_cursor: Option<String>,
}
