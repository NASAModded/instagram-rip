import { Check, Download, Shield, Sparkle } from "../components/Icons";
import { Avatar, Chip } from "../components/ui";
import { formatCount, gradientFor } from "../lib/format";
import { currentUser } from "../lib/mock";
import { useApp } from "../lib/store";

const STATS = [
  { label: "Posts", value: 42 },
  { label: "Followers", value: 12_407 },
  { label: "Following", value: 318 },
];

const HIGHLIGHTS = ["trips", "film", "desk", "seeds"];

export function ProfileScreen() {
  const { settings, toast } = useApp();
  const enabled = [
    settings.adblock,
    settings.storyPreview,
    settings.messagePreview,
    settings.copyComments,
    settings.hdDownloads,
  ].filter(Boolean).length;

  return (
    <div className="profile">
      <section className="glass profile-card">
        <div className="profile-cover" style={{ background: gradientFor("cover-9") }} />
        <div className="profile-main">
          <Avatar name={currentUser.username} size={82} ring />
          <div className="profile-id">
            <h2>
              {currentUser.username}
              <Chip tone="accent">you</Chip>
            </h2>
            <p className="muted">{currentUser.fullName}</p>
          </div>
        </div>

        <div className="profile-stats">
          {STATS.map((stat) => (
            <div key={stat.label} className="profile-stat">
              <strong>{formatCount(stat.value)}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>

        <p className="profile-bio">
          Building a quieter feed. Photos of weather, buses and overgrown things.
        </p>

        <div className="profile-actions">
          <button type="button" className="glass-btn is-wide" onClick={() => toast("Profile editing is not wired up yet", "info")}>
            Edit profile
          </button>
          <button type="button" className="glass-btn is-wide" onClick={() => toast("Share sheet is not wired up yet", "info")}>
            Share profile
          </button>
        </div>
      </section>

      <section className="highlight-rail" aria-label="Highlights">
        {HIGHLIGHTS.map((name) => (
          <button key={name} type="button" className="highlight" onClick={() => toast(`Highlight “${name}” is not wired up yet`, "info")}>
            <span className="highlight-ring" style={{ background: gradientFor(name) }} />
            <span className="story-name">{name}</span>
          </button>
        ))}
      </section>

      <section className="glass unlocks">
        <div className="unlocks-head">
          <Sparkle size={18} />
          <strong>{enabled} of 5 unlocks active</strong>
          <Chip tone={settings.adblock ? "good" : "warn"}>{settings.adblock ? "ad-free" : "ads on"}</Chip>
        </div>
        <ul className="unlocks-list">
          <li className={settings.adblock ? "is-on" : ""}>
            <Shield size={16} /> Adblocking
          </li>
          <li className={settings.hdDownloads ? "is-on" : ""}>
            <Download size={16} /> No-watermark downloads
          </li>
          <li className={settings.storyPreview ? "is-on" : ""}>
            <Check size={16} /> Story preview
          </li>
          <li className={settings.messagePreview ? "is-on" : ""}>
            <Check size={16} /> Message preview
          </li>
          <li className={settings.copyComments ? "is-on" : ""}>
            <Check size={16} /> Comment copying
          </li>
        </ul>
      </section>

      <div className="grid-tabs" role="tablist" aria-label="Profile content">
        <button type="button" role="tab" aria-selected="true" className="is-active">
          Posts
        </button>
        <button type="button" role="tab" aria-selected="false">
          Saved
        </button>
        <button type="button" role="tab" aria-selected="false">
          Tagged
        </button>
      </div>

      <div className="photo-grid">
        {Array.from({ length: 9 }, (_, index) => (
          <button
            key={index}
            type="button"
            className="photo-tile"
            style={{ background: gradientFor(`tile-${index}`) }}
            aria-label={`Post ${index + 1}`}
            onClick={() => toast("Post viewer is not wired up yet", "info")}
          />
        ))}
      </div>
    </div>
  );
}
