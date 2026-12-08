import type { ComponentType } from "react";
import {
  Home,
  Messages,
  Reels,
  Search,
  UserIcon,
  type IconProps,
} from "./Icons";

export type Tab = "home" | "search" | "reels" | "messages" | "profile";

const ITEMS: { id: Tab; label: string; Icon: ComponentType<IconProps> }[] = [
  { id: "home", label: "Home", Icon: Home },
  { id: "search", label: "Search", Icon: Search },
  { id: "reels", label: "Reels", Icon: Reels },
  { id: "messages", label: "Messages", Icon: Messages },
  { id: "profile", label: "Profile", Icon: UserIcon },
];

export function BottomNav({
  active,
  onChange,
}: {
  active: Tab;
  onChange: (tab: Tab) => void;
}) {
  return (
    <nav className="tabbar glass" aria-label="Primary">
      {ITEMS.map(({ id, label, Icon }) => (
        <button
          key={id}
          type="button"
          className={`tab${active === id ? " is-active" : ""}`}
          aria-label={label}
          aria-current={active === id ? "page" : undefined}
          onClick={() => onChange(id)}
        >
          <Icon size={23} />
          <span className="tab-dot" aria-hidden="true" />
        </button>
      ))}
    </nav>
  );
}
