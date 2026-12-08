import { useState, type ReactNode } from "react";
import { BottomNav, type Tab } from "./components/BottomNav";
import {
  ChevronLeft,
  Reels as ReelsIcon,
  Search as SearchIcon,
  Shield,
  Sliders,
} from "./components/Icons";
import { AppProvider, useApp } from "./lib/store";
import { FeedScreen } from "./screens/Feed";
import { MessagesScreen } from "./screens/Messages";
import { ProfileScreen } from "./screens/Profile";
import { SettingsScreen } from "./screens/Settings";

type Route = Tab | "settings";

const TITLES: Record<string, string> = {
  search: "Search",
  reels: "Reels",
  messages: "Messages",
  profile: "Profile",
  settings: "Settings",
};

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

function Shell() {
  const [route, setRoute] = useState<Route>("home");

  return (
    <div className="app">
      <div className="aurora" aria-hidden="true">
        <span className="aurora-blob blob-a" />
        <span className="aurora-blob blob-b" />
        <span className="aurora-blob blob-c" />
      </div>

      <TopBar
        route={route}
        onSettings={() => setRoute("settings")}
        onBack={() => setRoute("profile")}
      />

      <main className="screen" key={route}>
        {route === "home" ? <FeedScreen /> : null}
        {route === "messages" ? <MessagesScreen /> : null}
        {route === "profile" ? <ProfileScreen /> : null}
        {route === "settings" ? <SettingsScreen /> : null}
        {route === "search" ? (
          <Placeholder
            icon={<SearchIcon size={26} />}
            title="Search"
            body="Explore grid and query suggestions land here. The Rust core already exposes the types they need."
          />
        ) : null}
        {route === "reels" ? (
          <Placeholder
            icon={<ReelsIcon size={26} />}
            title="Reels"
            body="Full-screen player with the same ad filter. Video decoding stays in the WebView so the feed stays smooth."
          />
        ) : null}
      </main>

      <BottomNav
        active={route === "settings" ? "profile" : route}
        onChange={setRoute}
      />
      <Toaster />
    </div>
  );
}

function TopBar({
  route,
  onSettings,
  onBack,
}: {
  route: Route;
  onSettings: () => void;
  onBack: () => void;
}) {
  const { settings } = useApp();
  const isHome = route === "home";

  return (
    <header className="topbar glass">
      {route === "settings" ? (
        <button type="button" className="icon-btn" onClick={onBack} aria-label="Back">
          <ChevronLeft size={22} />
        </button>
      ) : null}
      {isHome ? (
        <span className="wordmark">
          rip<span>.</span>
        </span>
      ) : (
        <h1 className="topbar-title">{TITLES[route] ?? ""}</h1>
      )}
      <span className="spacer" />
      {settings.adblock ? (
        <span className="status-pill" title="Adblock active">
          <Shield size={13} /> on
        </span>
      ) : null}
      <button type="button" className="icon-btn" onClick={onSettings} aria-label="Settings">
        <Sliders size={21} />
      </button>
    </header>
  );
}

function Placeholder({
  icon,
  title,
  body,
}: {
  icon: ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="glass placeholder">
      <span className="placeholder-icon">{icon}</span>
      <h2>{title}</h2>
      <p className="muted">{body}</p>
    </div>
  );
}

function Toaster() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="toaster" aria-live="polite">
      {toasts.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`toast glass toast-${item.tone}`}
          onClick={() => dismissToast(item.id)}
        >
          {item.message}
        </button>
      ))}
    </div>
  );
}
