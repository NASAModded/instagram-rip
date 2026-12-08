use thiserror::Error;

/// Everything that can go wrong in the core.
#[derive(Debug, Error)]
pub enum Error {
    #[error("network error: {0}")]
    Network(#[from] reqwest::Error),

    #[error("could not parse Instagram response: {0}")]
    Parse(String),

    #[error("not authenticated")]
    Unauthenticated,

    /// Deliberately unimplemented paths. The message explains what has to be
    /// built before the feature can work.
    #[error("not implemented yet: {0}")]
    NotImplemented(&'static str),

    #[error("no watermark-free source for media {0}")]
    NoDownloadSource(String),

    #[error("request blocked by adblock rule: {0}")]
    Blocked(String),
}

pub type Result<T, E = Error> = std::result::Result<T, E>;
