import type { ReactNode, SVGProps } from "react";

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: number;
}

function Svg({
  size = 22,
  children,
  ...rest
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function Home(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 10.6 12 4l8 6.6V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z" />
    </Svg>
  );
}

export function Search(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20.5 20.5-3.9-3.9" />
    </Svg>
  );
}

export function Reels(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M3.5 8.5h17M8.5 3.5 11 8.5M14 3.5l2.5 5" />
      <path d="m10.5 12.5 4 2.2-4 2.2z" fill="currentColor" stroke="none" />
    </Svg>
  );
}

export function Messages(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 11.6c0 4.6-4 8.2-9 8.2-1.1 0-2.2-.2-3.2-.5L4 21l1.3-4.2A7.9 7.9 0 0 1 3 11.6c0-4.6 4-8.2 9-8.2s9 3.6 9 8.2Z" />
    </Svg>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Svg {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 21c0-4 3.4-6.2 7.5-6.2S19.5 17 19.5 21" />
    </Svg>
  );
}

export function Heart({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <Svg {...props} fill={filled ? "currentColor" : "none"}>
      <path d="M12 20.2S4.5 15.7 4.5 10.4A4.1 4.1 0 0 1 12 7.6a4.1 4.1 0 0 1 7.5 2.8c0 5.3-7.5 9.8-7.5 9.8Z" />
    </Svg>
  );
}

export function Comment(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21 11.6c0 4.6-4 8.2-9 8.2-1 0-2-.1-3-.4L4 21l1.2-4.1A8 8 0 0 1 3 11.6C3 7 7 3.4 12 3.4s9 3.6 9 8.2Z" />
    </Svg>
  );
}

export function Send(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M21.5 2.5 10.8 13.2" />
      <path d="M21.5 2.5 15 21.5l-4.2-8.3-8.3-4.2z" />
    </Svg>
  );
}

export function Bookmark({ filled = false, ...props }: IconProps & { filled?: boolean }) {
  return (
    <Svg {...props} fill={filled ? "currentColor" : "none"}>
      <path d="M6.5 3.5h11a.5.5 0 0 1 .5.5v17l-6-4.2-6 4.2V4a.5.5 0 0 1 .5-.5Z" />
    </Svg>
  );
}

export function Download(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5v11.5M7.5 10.5 12 15l4.5-4.5" />
      <path d="M4.5 20.5h15" />
    </Svg>
  );
}

export function Shield(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3 5 5.8v5.4c0 4.3 2.9 7.9 7 9.3 4.1-1.4 7-5 7-9.3V5.8z" />
      <path d="m9 11.8 2.1 2.2L15 9.6" />
    </Svg>
  );
}

export function Copy(props: IconProps) {
  return (
    <Svg {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2.5" />
      <path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6.5A2.5 2.5 0 0 0 4 5.5v6A2.5 2.5 0 0 0 6.5 14" />
    </Svg>
  );
}

export function Eye({ off = false, ...props }: IconProps & { off?: boolean }) {
  return (
    <Svg {...props}>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
      {off ? <path d="m4 20 16-16" /> : null}
    </Svg>
  );
}

export function Sliders(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M4 7h6M14 7h6M4 12h10M18 12h2M4 17h3M11 17h9" />
      <circle cx="12" cy="7" r="2" />
      <circle cx="16" cy="12" r="2" />
      <circle cx="9" cy="17" r="2" />
    </Svg>
  );
}

export function Close(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m6 6 12 12M18 6 6 18" />
    </Svg>
  );
}

export function ChevronRight(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m9 5 7 7-7 7" />
    </Svg>
  );
}

export function ChevronLeft(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m15 5-7 7 7 7" />
    </Svg>
  );
}

export function Play({ size = 26, ...props }: IconProps) {
  return (
    <Svg size={size} {...props} fill="currentColor" stroke="none">
      <path d="M8.5 5.8v12.4a.8.8 0 0 0 1.2.7l10-6.2a.8.8 0 0 0 0-1.4l-10-6.2a.8.8 0 0 0-1.2.7Z" />
    </Svg>
  );
}

export function Check(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="m5 12.5 4.5 4.5L19 7" />
    </Svg>
  );
}

export function Verified({ size = 14, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-label="Verified"
      {...props}
    >
      <path d="M12 1.8 14.7 4l3.4-.3 1 3.2 3 1.7-1.2 3.2 1.2 3.2-3 1.7-1 3.2-3.4-.3L12 22.2 9.3 20l-3.4.3-1-3.2-3-1.7L3.1 12 1.9 8.8l3-1.7 1-3.2L9.3 4z" />
      <path d="m8.4 12 2.4 2.4 4.8-5" stroke="#0b0b12" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Sparkle(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M12 3.5 13.6 9l5.4 1.6-5.4 1.6L12 17.7 10.4 12.2 5 10.6 10.4 9z" />
      <path d="M18.5 16.5 19.2 19l2.3.8-2.3.8-.7 2.4-.7-2.4-2.3-.8 2.3-.8z" />
    </Svg>
  );
}

export function Bell(props: IconProps) {
  return (
    <Svg {...props}>
      <path d="M6 9.5a6 6 0 0 1 12 0c0 4 1.2 5.2 2 6H4c.8-.8 2-2 2-6Z" />
      <path d="M10 19.5a2.2 2.2 0 0 0 4 0" />
    </Svg>
  );
}
