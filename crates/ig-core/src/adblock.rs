//! Ad filtering.
//!
//! Two layers, because Instagram mixes ads into the feed instead of serving
//! them from a clean endpoint:
//!
//! 1. [`AdblockEngine::block_reason`] matches request URLs against rules. This
//!    catches ad/tracking hosts and endpoints that can be avoided entirely.
//! 2. [`strip_sponsored`] drops posts the server already returned with
//!    `is_sponsored` set, so sponsored cards never reach the UI.

use crate::models::Post;
use url::Url;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Rule {
    /// Human readable reason, surfaced in the UI/debug log.
    pub label: &'static str,
    /// Matches the host itself and any subdomain of it.
    pub host_suffix: &'static str,
    /// Lowercase substring that must appear in the URL path. Empty matches all.
    pub path_fragment: &'static str,
}

pub const BUILTIN_RULES: &[Rule] = &[
    Rule {
        label: "ads",
        host_suffix: "ads.instagram.com",
        path_fragment: "",
    },
    Rule {
        label: "ads",
        host_suffix: "instagram.com",
        path_fragment: "/ads/",
    },
    Rule {
        label: "sponsored",
        host_suffix: "instagram.com",
        path_fragment: "/sponsored/",
    },
    Rule {
        label: "tracking",
        host_suffix: "graph.facebook.com",
        path_fragment: "/tr",
    },
    Rule {
        label: "tracking",
        host_suffix: "connect.facebook.net",
        path_fragment: "",
    },
    Rule {
        label: "tracking",
        host_suffix: "facebook.com",
        path_fragment: "/tr/",
    },
];

#[derive(Debug, Clone, Default)]
pub struct AdblockEngine {
    rules: Vec<Rule>,
}

impl AdblockEngine {
    pub fn builtin() -> Self {
        Self {
            rules: BUILTIN_RULES.to_vec(),
        }
    }

    pub fn with_rules(rules: Vec<Rule>) -> Self {
        Self { rules }
    }

    pub fn rules(&self) -> &[Rule] {
        &self.rules
    }

    /// Returns the label of the first matching rule, if the request should be
    /// blocked.
    pub fn block_reason(&self, url: &str) -> Option<&'static str> {
        let parsed = Url::parse(url).ok()?;
        let host = parsed.host_str()?.to_ascii_lowercase();
        let path = parsed.path().to_ascii_lowercase();

        self.rules
            .iter()
            .find(|rule| host_matches(&host, rule.host_suffix) && path.contains(rule.path_fragment))
            .map(|rule| rule.label)
    }
}

fn host_matches(host: &str, suffix: &str) -> bool {
    host == suffix || host.ends_with(&format!(".{suffix}"))
}

/// Removes sponsored posts from an already-fetched page.
pub fn strip_sponsored(posts: Vec<Post>) -> Vec<Post> {
    posts
        .into_iter()
        .filter(|post| !post.is_sponsored)
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::models::User;

    fn post(is_sponsored: bool) -> Post {
        Post {
            id: "1".into(),
            user: User {
                id: "u".into(),
                username: "someone".into(),
                full_name: "Someone".into(),
                avatar_url: None,
                is_verified: false,
            },
            caption: String::new(),
            taken_at: 0,
            like_count: 0,
            comment_count: 0,
            is_sponsored,
            media: Vec::new(),
        }
    }

    #[test]
    fn blocks_ad_hosts_including_subdomains() {
        let engine = AdblockEngine::builtin();
        assert_eq!(
            engine.block_reason("https://ads.instagram.com/v1/prefetch"),
            Some("ads")
        );
        assert_eq!(
            engine.block_reason("https://edge.ads.instagram.com/x"),
            Some("ads")
        );
        assert_eq!(
            engine.block_reason("https://www.instagram.com/api/v1/ads/pacp/"),
            Some("ads")
        );
    }

    #[test]
    fn allows_normal_media_and_api() {
        let engine = AdblockEngine::builtin();
        assert_eq!(
            engine.block_reason("https://i.instagram.com/api/v1/feed/timeline/"),
            None
        );
        assert_eq!(
            engine.block_reason("https://scontent.cdninstagram.com/v/t51/file.jpg"),
            None
        );
        // Suffix matching must not match a lookalike domain.
        assert_eq!(engine.block_reason("https://notinstagram.com/ads/x"), None);
    }

    #[test]
    fn handles_invalid_input() {
        let engine = AdblockEngine::builtin();
        assert_eq!(engine.block_reason("not a url"), None);
        assert_eq!(engine.block_reason("mailto:hi@example.com"), None);
    }

    #[test]
    fn strips_sponsored_posts() {
        let kept = strip_sponsored(vec![post(false), post(true), post(false)]);
        assert_eq!(kept.len(), 2);
        assert!(kept.iter().all(|p| !p.is_sponsored));
    }
}
