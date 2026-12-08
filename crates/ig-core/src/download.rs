//! Picking the best watermark-free rendition of a post's media.
//!
//! Instagram's feed JSON exposes several variants per video. Watermarked copies
//! are usually the smallest and lowest bitrate, so "pick the biggest" and "pick
//! the one without the overlay" are compatible goals — but the watermark flag is
//! authoritative and is filtered first.

use crate::models::{Media, MediaKind, MediaSource};
use crate::{Error, Result};

/// Best watermark-free, non-audio source by pixel count.
pub fn best_download(media: &Media) -> Result<&MediaSource> {
    media
        .sources
        .iter()
        .filter(|source| !source.has_watermark && !source.is_audio)
        .max_by_key(|source| source.pixels())
        .ok_or_else(|| Error::NoDownloadSource(media.id.clone()))
}

/// Filename shown in the Android share sheet.
pub fn suggested_filename(username: &str, media: &Media, source: &MediaSource) -> String {
    let ext = if media.kind == MediaKind::Video {
        "mp4"
    } else {
        "jpg"
    };
    let quality = source.width.max(source.height);
    format!(
        "{}-{}-{quality}p.{ext}",
        sanitize(username),
        sanitize(&media.id)
    )
}

fn sanitize(input: &str) -> String {
    let cleaned: String = input
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '-' || c == '_' {
                c
            } else {
                '-'
            }
        })
        .collect();
    cleaned.trim_matches('-').to_string()
}

#[cfg(test)]
mod tests {
    use super::*;

    fn source(width: u32, height: u32, watermark: bool, audio: bool) -> MediaSource {
        MediaSource {
            url: format!("https://cdn.example/{width}x{height}"),
            width,
            height,
            has_watermark: watermark,
            is_audio: audio,
        }
    }

    fn media(kind: MediaKind, sources: Vec<MediaSource>) -> Media {
        Media {
            id: "C123".into(),
            kind,
            thumbnail_url: None,
            sources,
            duration_secs: None,
        }
    }

    #[test]
    fn prefers_watermark_free_highest_resolution() {
        let m = media(
            MediaKind::Video,
            vec![
                source(640, 360, true, false),
                source(720, 1280, false, false),
                source(1080, 1920, false, false),
                source(0, 0, false, true),
            ],
        );
        let best = best_download(&m).unwrap();
        assert_eq!(best.width, 1080);
        assert!(!best.has_watermark);
    }

    #[test]
    fn errors_when_every_source_is_watermarked() {
        let m = media(MediaKind::Video, vec![source(720, 1280, true, false)]);
        assert!(matches!(best_download(&m), Err(Error::NoDownloadSource(_))));
    }

    #[test]
    fn filename_is_safe_and_descriptive() {
        let m = media(MediaKind::Image, vec![source(1080, 1350, false, false)]);
        let best = best_download(&m).unwrap();
        assert_eq!(
            suggested_filename("@some.user/name", &m, best),
            "some-user-name-C123-1350p.jpg"
        );
    }
}
