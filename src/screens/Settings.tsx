import { useEffect, useState } from "react";
import { Check, Shield } from "../components/Icons";
import { Chip, SectionTitle, Toggle } from "../components/ui";
import { useApp } from "../lib/store";
import { adblockReason, getAppInfo, isTauri } from "../lib/tauri";
import type { AppInfo } from "../lib/types";

const SAMPLES = [
  { label: "Ad prefetch", url: "https://ads.instagram.com/v1/prefetch" },
  { label: "Feed API", url: "https://i.instagram.com/api/v1/feed/timeline/" },
  { label: "Tracker", url: "https://graph.facebook.com/tr?id=123" },
  { label: "Media CDN", url: "https://scontent.cdninstagram.com/v/t51/photo.jpg" },
];

interface Verdict {
  blocked: boolean;
  label: string | null;
}

export function SettingsScreen() {
  const { settings, setSetting } = useApp();
  const [info, setInfo] = useState<AppInfo | null>(null);
  const [url, setUrl] = useState(SAMPLES[0].url);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    let alive = true;
    void getAppInfo().then((value) => {
      if (alive) setInfo(value);
    });
    return () => {
      alive = false;
    };
  }, []);

  async function test() {
    setTesting(true);
    try {
      const reason = await adblockReason(url);
      setVerdict({ blocked: reason !== null, label: reason });
    } finally {
      setTesting(false);
    }
  }

  return (
    <div className="settings">
      <div className="glass perf-card">
        <div className="perf-head">
          <Chip tone="accent">Performance budget</Chip>
          <span className="muted">per-screen targets</span>
        </div>
        <ul className="perf-list">
          <li>
            <strong>≤ 150 MB</strong> RSS after 5 min of scrolling
          </li>
          <li>
            <strong>60 fps</strong> feed scroll on a Pixel 6a-class device
          </li>
          <li>
            <strong>≤ 18 px</strong> backdrop blur radius on animated surfaces
          </li>
        </ul>
        <p className="muted small">
          Turn off liquid glass for the biggest win on low-end phones; the UI falls
          back to solid glass without dropping features.
        </p>
      </div>

      <SectionTitle>Appearance</SectionTitle>
      <div className="glass card">
        <Toggle
          label="Liquid glass"
          description="Live backdrop blur and specular highlights. Disable on older devices."
          checked={settings.liquidGlass}
          onChange={(value) => setSetting("liquidGlass", value)}
        />
        <Toggle
          label="Reduce motion"
          description="Stops the background drift and sheet transitions."
          checked={settings.reduceMotion}
          onChange={(value) => setSetting("reduceMotion", value)}
        />
      </div>

      <SectionTitle>Unlocked features</SectionTitle>
      <div className="glass card">
        <Toggle
          label="Adblock"
          description="Hides sponsored posts and blocks ad/tracking endpoints."
          checked={settings.adblock}
          onChange={(value) => setSetting("adblock", value)}
        />
        <Toggle
          label="Story preview"
          description="Open stories without marking them as seen."
          checked={settings.storyPreview}
          onChange={(value) => setSetting("storyPreview", value)}
        />
        <Toggle
          label="Message preview"
          description="Show message text in the inbox list."
          checked={settings.messagePreview}
          onChange={(value) => setSetting("messagePreview", value)}
        />
        <Toggle
          label="Copy comments"
          description="Adds copy buttons to comments and the comment sheet."
          checked={settings.copyComments}
          onChange={(value) => setSetting("copyComments", value)}
        />
        <Toggle
          label="Watermark-free downloads"
          description="Always resolves the highest-resolution source without the overlay."
          checked={settings.hdDownloads}
          onChange={(value) => setSetting("hdDownloads", value)}
        />
      </div>

      <SectionTitle>Adblock tester</SectionTitle>
      <div className="glass card">
        <label className="field">
          <span className="field-label">Request URL</span>
          <input
            className="text-input"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            spellCheck={false}
          />
        </label>
        <div className="sample-row">
          {SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              className={`chip chip-neutral sample${sample.url === url ? " is-active" : ""}`}
              onClick={() => {
                setUrl(sample.url);
                setVerdict(null);
              }}
            >
              {sample.label}
            </button>
          ))}
        </div>
        <div className="test-row">
          <button type="button" className="glass-btn" onClick={() => void test()} disabled={testing}>
            <Shield size={16} /> {testing ? "Testing…" : "Test rule"}
          </button>
          {verdict ? (
            <Chip tone={verdict.blocked ? "good" : "neutral"}>
              {verdict.blocked ? (
                <>
                  <Check size={14} /> blocked · {verdict.label}
                </>
              ) : (
                "allowed"
              )}
            </Chip>
          ) : (
            <span className="muted small">Runs in the Rust core when built for Android.</span>
          )}
        </div>
      </div>

      <SectionTitle>About</SectionTitle>
      <div className="glass card">
        <dl className="about-list">
          <div>
            <dt>App</dt>
            <dd>{info?.name ?? "Instagram Rip"}</dd>
          </div>
          <div>
            <dt>Version</dt>
            <dd>{info?.version ?? "—"}</dd>
          </div>
          <div>
            <dt>Platform</dt>
            <dd>
              {info?.platform ?? "—"}
              {isTauri ? " · native shell" : " · browser preview"}
            </dd>
          </div>
        </dl>
        <p className="muted small">
          This is an independent client. It is not affiliated with, endorsed by, or
          supported by Instagram or Meta.
        </p>
      </div>
    </div>
  );
}
