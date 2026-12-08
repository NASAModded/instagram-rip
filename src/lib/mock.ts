import type { Message, Post, Story, Thread, User } from "./types";

const now = Date.now();
const minute = 60_000;
const hour = 60 * minute;

const user = (
  id: string,
  username: string,
  fullName: string,
  verified = false,
): User => ({ id, username, fullName, isVerified: verified, avatarUrl: null });

export const currentUser = user("me", "you", "Your Name");

export const stories: Story[] = [
  {
    id: "s1",
    user: user("u1", "saltwater", "Salt Water", true),
    publishedAt: now - 12 * minute,
    seen: false,
    media: {
      id: "m-s1",
      kind: "video",
      thumbnailUrl: null,
      durationSecs: 14,
      sources: [
        { url: "https://cdn.example/s1-720.mp4", width: 720, height: 1280 },
      ],
    },
  },
  {
    id: "s2",
    user: user("u2", "night.bus", "Night Bus"),
    publishedAt: now - 40 * minute,
    seen: false,
    media: {
      id: "m-s2",
      kind: "image",
      thumbnailUrl: null,
      sources: [{ url: "https://cdn.example/s2.jpg", width: 1080, height: 1920 }],
    },
  },
  {
    id: "s3",
    user: user("u3", "kettle", "Kettle & Co"),
    publishedAt: now - 2 * hour,
    seen: true,
    media: {
      id: "m-s3",
      kind: "video",
      thumbnailUrl: null,
      durationSecs: 8,
      sources: [
        { url: "https://cdn.example/s3-720.mp4", width: 720, height: 1280 },
      ],
    },
  },
  {
    id: "s4",
    user: user("u4", "lowtide", "Low Tide", true),
    publishedAt: now - 3 * hour,
    seen: true,
    media: {
      id: "m-s4",
      kind: "image",
      thumbnailUrl: null,
      sources: [{ url: "https://cdn.example/s4.jpg", width: 1080, height: 1920 }],
    },
  },
  {
    id: "s5",
    user: user("u5", "ferry.wav", "Ferry"),
    publishedAt: now - 5 * hour,
    seen: true,
    media: {
      id: "m-s5",
      kind: "image",
      thumbnailUrl: null,
      sources: [{ url: "https://cdn.example/s5.jpg", width: 1080, height: 1920 }],
    },
  },
];

export const posts: Post[] = [
  {
    id: "p1",
    user: user("u1", "saltwater", "Salt Water", true),
    caption:
      "Six minutes before the storm hit. No filter, just that weird green light.",
    takenAt: now - 26 * minute,
    likeCount: 12_482,
    commentCount: 214,
    media: [
      {
        id: "m-p1",
        kind: "video",
        thumbnailUrl: null,
        durationSecs: 21,
        sources: [
          { url: "https://cdn.example/p1-1080.mp4", width: 1080, height: 1920 },
          { url: "https://cdn.example/p1-720.mp4", width: 720, height: 1280 },
          {
            url: "https://cdn.example/p1-720-wm.mp4",
            width: 720,
            height: 1280,
            hasWatermark: true,
          },
        ],
      },
    ],
  },
  {
    id: "p2",
    user: user("u6", "papershop", "Paper Shop"),
    caption: "New risograph drop this Friday. Swipe for the misprints 🌀",
    takenAt: now - 2 * hour,
    likeCount: 3_902,
    commentCount: 57,
    media: [
      {
        id: "m-p2a",
        kind: "image",
        thumbnailUrl: null,
        sources: [
          { url: "https://cdn.example/p2a-1350.jpg", width: 1080, height: 1350 },
        ],
      },
      {
        id: "m-p2b",
        kind: "image",
        thumbnailUrl: null,
        sources: [
          { url: "https://cdn.example/p2b-1350.jpg", width: 1080, height: 1350 },
        ],
      },
    ],
  },
  {
    id: "p3-sponsored",
    user: user("brand", "greatdeals", "Great Deals"),
    caption: "This mattress changed my life. Use code SLEEP40 for 40% off!",
    takenAt: now - 3 * hour,
    likeCount: 88,
    commentCount: 4,
    isSponsored: true,
    media: [
      {
        id: "m-p3",
        kind: "image",
        thumbnailUrl: null,
        sources: [{ url: "https://cdn.example/p3.jpg", width: 1080, height: 1080 }],
      },
    ],
  },
  {
    id: "p4",
    user: user("u8", "concrete.garden", "Concrete Garden", true),
    caption:
      "Weeds are just plants nobody invited. Full walkthrough in the highlights.",
    takenAt: now - 6 * hour,
    likeCount: 24_113,
    commentCount: 1_208,
    media: [
      {
        id: "m-p4",
        kind: "image",
        thumbnailUrl: null,
        sources: [
          { url: "https://cdn.example/p4-1350.jpg", width: 1080, height: 1350 },
        ],
      },
    ],
  },
  {
    id: "p5",
    user: user("u9", "radio.free", "Radio Free"),
    caption: "Episode 34: why every city sounds the same now. Link in bio.",
    takenAt: now - 9 * hour,
    likeCount: 1_764,
    commentCount: 96,
    media: [
      {
        id: "m-p5",
        kind: "video",
        thumbnailUrl: null,
        durationSecs: 47,
        sources: [
          { url: "https://cdn.example/p5-1080.mp4", width: 1080, height: 1920 },
          {
            url: "https://cdn.example/p5-1080-wm.mp4",
            width: 1080,
            height: 1920,
            hasWatermark: true,
          },
        ],
      },
    ],
  },
];

const msg = (
  id: string,
  threadId: string,
  senderId: string,
  body: string,
  minutesAgo: number,
  read = true,
): Message => ({
  id,
  threadId,
  senderId,
  body,
  sentAt: now - minutesAgo * minute,
  read,
});

export const threads: Thread[] = [
  {
    id: "t1",
    title: "Salt Water",
    unreadCount: 2,
    messages: [
      msg("t1-1", "t1", "u1", "are you coming to the thing on saturday", 8),
      msg("t1-2", "t1", "u1", "there will be food. allegedly", 7, false),
      msg("t1-3", "t1", "u1", "ok but actually confirm", 3, false),
    ],
  },
  {
    id: "t2",
    title: "Low Tide",
    unreadCount: 0,
    messages: [
      msg("t2-1", "t2", "u4", "sent you the raw files", 54),
      msg("t2-2", "t2", "me", "got them, they look great", 41),
    ],
  },
  {
    id: "t3",
    title: "Paper Shop",
    unreadCount: 1,
    messages: [
      msg("t3-1", "t3", "u6", "misprints are up if you want first pick", 120, false),
    ],
  },
  {
    id: "t4",
    title: "Night Bus",
    unreadCount: 0,
    messages: [
      msg("t4-1", "t4", "u2", "that photo got reposted by the transit account", 300),
      msg("t4-2", "t4", "me", "no way 😭", 290),
    ],
  },
  {
    id: "t5",
    title: "Concrete Garden",
    unreadCount: 0,
    messages: [
      msg("t5-1", "t5", "u8", "seed swap next month?", 1440),
    ],
  },
];

export const comments: Record<string, { id: string; author: string; body: string }[]> = {
  p1: [
    { id: "c1", author: "lowtide", body: "the green light is unreal" },
    { id: "c2", author: "night.bus", body: "print this one please" },
    { id: "c3", author: "ferry.wav", body: "looks like a film still" },
    { id: "c4", author: "kettle", body: "what camera?" },
  ],
  p2: [
    { id: "c5", author: "radio.free", body: "the misprints are the good ones" },
    { id: "c6", author: "saltwater", body: "saving up for the big one" },
  ],
  p4: [
    { id: "c7", author: "papershop", body: "this is my whole philosophy now" },
    { id: "c8", author: "lowtide", body: "invite the weeds" },
  ],
};
