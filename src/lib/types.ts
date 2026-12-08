// Mirrors `crates/ig-core/src/models.rs`. If you change one, change the other.

export type MediaKind = "image" | "video" | "carousel";

export interface MediaSource {
  url: string;
  width: number;
  height: number;
  hasWatermark?: boolean;
  isAudio?: boolean;
}

export interface Media {
  id: string;
  kind: MediaKind;
  thumbnailUrl?: string | null;
  sources: MediaSource[];
  durationSecs?: number | null;
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  avatarUrl?: string | null;
  isVerified?: boolean;
}

export interface Post {
  id: string;
  user: User;
  caption: string;
  takenAt: number;
  likeCount: number;
  commentCount: number;
  isSponsored?: boolean;
  media: Media[];
}

export interface Story {
  id: string;
  user: User;
  publishedAt: number;
  seen: boolean;
  media: Media;
}

export interface Message {
  id: string;
  threadId: string;
  senderId: string;
  body: string;
  sentAt: number;
  read: boolean;
}

export interface Thread {
  id: string;
  title: string;
  avatarUrl?: string | null;
  unreadCount: number;
  messages: Message[];
}

export interface FeedPage {
  items: Post[];
  nextCursor?: string | null;
}

export interface AppInfo {
  name: string;
  version: string;
  platform: string;
}
