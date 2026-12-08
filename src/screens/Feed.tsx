import { useMemo, useState } from "react";
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Close,
  Comment,
  Copy,
  Download,
  Heart,
  Play,
  Send,
  Shield,
  Verified,
} from "../components/Icons";
import { Avatar, Chip, Sheet } from "../components/ui";
import { formatCount, gradientFor, timeAgo } from "../lib/format";
import { comments as commentData, posts as allPosts, stories } from "../lib/mock";
import { useApp } from "../lib/store";
import { copyText, resolveDownload } from "../lib/tauri";
import type { Post } from "../lib/types";

function toggleIn(set: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(set);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

function duration(seconds?: number | null): string {
  if (!seconds) return "";
  const whole = Math.round(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
}

export function FeedScreen() {
  const { settings, toast } = useApp();
  const [liked, setLiked] = useState<ReadonlySet<string>>(new Set());
  const [saved, setSaved] = useState<ReadonlySet<string>>(new Set());
  const [storyIndex, setStoryIndex] = useState<number | null>(null);
  const [commentPost, setCommentPost] = useState<Post | null>(null);

  const visible = useMemo(
    () => (settings.adblock ? allPosts.filter((post) => !post.isSponsored) : allPosts),
    [settings.adblock],
  );
  const blocked = allPosts.length - visible.length;

  function openStory(index: number) {
    if (!settings.storyPreview) {
      toast("Story preview is off — enable it in Settings", "warn");
      return;
    }
    setStoryIndex(index);
  }

  async function handleDownload(post: Post) {
    const media = post.media[0];
    if (!media) return;
    const resolved = await resolveDownload(media);
    if (!resolved) {
      toast("No watermark-free source for this post", "warn");
      return;
    }
    const quality = Math.max(resolved.width, resolved.height);
    const kind = media.kind === "video" ? "video" : "photo";
    toast(`Download ready · ${kind} · ${quality}p · no watermark`, "good");
  }

  async function handleShare(post: Post) {
    const ok = await copyText(`https://instagram.example/p/${post.id}`);
    toast(ok ? "Link copied" : "Share sheet is not wired up yet", ok ? "good" : "warn");
  }

  const commentList = commentPost ? (commentData[commentPost.id] ?? []) : [];

  async function handleCopyAll() {
    if (!commentPost) return;
    const text = commentList.map((item) => `${item.author}: ${item.body}`).join("\n");
    const ok = await copyText(text);
    toast(
      ok ? `Copied ${commentList.length} comments` : "Clipboard unavailable",
      ok ? "good" : "warn",
    );
  }

  return (
    <div className="feed">
      <section className="story-rail" aria-label="Stories">
        <button
          type="button"
          className="story story-mine"
          onClick={() => toast("Story camera is not wired up yet", "info")}
        >
          <span className="story-mine-ring">
            <span className="story-mine-plus">+</span>
          </span>
          <span className="story-name">Your story</span>
        </button>
        {stories.map((story, index) => (
          <button
            type="button"
            key={story.id}
            className={`story${story.seen ? " is-seen" : ""}`}
            onClick={() => openStory(index)}
          >
            <span className="story-ring">
              <Avatar name={story.user.username} size={56} />
            </span>
            <span className="story-name">{story.user.username}</span>
          </button>
        ))}
      </section>

      {settings.adblock && blocked > 0 ? (
        <div className="glass adblock-note">
          <Shield size={18} />
          <span>
            <strong>
              {blocked} sponsored post{blocked === 1 ? "" : "s"}
            </strong>{" "}
            hidden by adblock
          </span>
        </div>
      ) : null}

      {visible.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          liked={liked.has(post.id)}
          saved={saved.has(post.id)}
          onLike={() => setLiked((current) => toggleIn(current, post.id))}
          onSave={() => setSaved((current) => toggleIn(current, post.id))}
          onComments={() => setCommentPost(post)}
          onShare={() => void handleShare(post)}
          onDownload={() => void handleDownload(post)}
        />
      ))}

      <Sheet
        open={commentPost !== null}
        onClose={() => setCommentPost(null)}
        title="Comments"
      >
        {commentPost ? (
          <div className="comments">
            <div className="comments-toolbar">
              <span className="muted">
                {commentList.length} loaded of {formatCount(commentPost.commentCount)}
              </span>
              {settings.copyComments ? (
                <button type="button" className="glass-btn" onClick={() => void handleCopyAll()}>
                  <Copy size={16} /> Copy all
                </button>
              ) : null}
            </div>
            {commentList.length === 0 ? (
              <p className="muted empty-note">No comments loaded in this preview.</p>
            ) : (
              commentList.map((item) => (
                <div className="comment" key={item.id}>
                  <Avatar name={item.author} size={30} />
                  <div className="comment-body">
                    <span className="comment-author">{item.author}</span>
                    <p>{item.body}</p>
                  </div>
                  {settings.copyComments ? (
                    <button
                      type="button"
                      className="icon-btn"
                      aria-label={`Copy comment by ${item.author}`}
                      onClick={async () => {
                        const ok = await copyText(item.body);
                        toast(ok ? "Comment copied" : "Clipboard unavailable", ok ? "good" : "warn");
                      }}
                    >
                      <Copy size={16} />
                    </button>
                  ) : null}
                </div>
              ))
            )}
          </div>
        ) : null}
      </Sheet>

      {storyIndex !== null ? (
        <StoryViewer
          index={storyIndex}
          onIndex={setStoryIndex}
          onClose={() => setStoryIndex(null)}
        />
      ) : null}
    </div>
  );
}

function PostCard({
  post,
  liked,
  saved,
  onLike,
  onSave,
  onComments,
  onShare,
  onDownload,
}: {
  post: Post;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
  onComments: () => void;
  onShare: () => void;
  onDownload: () => void;
}) {
  const media = post.media[0];
  const source = media?.sources[0];
  const ratio = source ? `${source.width} / ${source.height}` : "1 / 1";
  const isVideo = media?.kind === "video";

  return (
    <article className="post glass">
      <header className="post-head">
        <Avatar name={post.user.username} size={38} />
        <div className="post-head-text">
          <div className="post-user">
            {post.user.username}
            {post.user.isVerified ? <Verified /> : null}
          </div>
          <div className="post-meta">
            {post.isSponsored ? "Sponsored" : `${timeAgo(post.takenAt)} ago`}
          </div>
        </div>
        {post.isSponsored ? <Chip tone="warn">Ad</Chip> : null}
      </header>

      <div
        className="post-media"
        style={{ aspectRatio: ratio, background: gradientFor(post.id) }}
        role="img"
        aria-label={`${post.media.length > 1 ? "Carousel" : isVideo ? "Video" : "Photo"} by ${post.user.username}`}
      >
        {isVideo ? (
          <span className="post-play">
            <Play size={30} />
          </span>
        ) : null}
        {isVideo && media?.durationSecs ? (
          <span className="post-duration">{duration(media.durationSecs)}</span>
        ) : null}
        {isVideo ? (
          <Chip tone="good" style={{ position: "absolute", left: 12, bottom: 12 }}>
            No watermark
          </Chip>
        ) : null}
        {post.media.length > 1 ? (
          <span className="post-dots" aria-hidden="true">
            {post.media.map((item, index) => (
              <i key={item.id} className={index === 0 ? "is-on" : ""} />
            ))}
          </span>
        ) : null}
      </div>

      <div className="post-actions">
        <button
          type="button"
          className={`icon-btn${liked ? " is-liked" : ""}`}
          onClick={onLike}
          aria-label={liked ? "Unlike" : "Like"}
          aria-pressed={liked}
        >
          <Heart size={24} filled={liked} />
        </button>
        <button type="button" className="icon-btn" onClick={onComments} aria-label="Comments">
          <Comment size={23} />
        </button>
        <button type="button" className="icon-btn" onClick={onShare} aria-label="Share">
          <Send size={22} />
        </button>
        <span className="spacer" />
        <button
          type="button"
          className="icon-btn"
          onClick={onSave}
          aria-label={saved ? "Remove from saved" : "Save"}
          aria-pressed={saved}
        >
          <Bookmark size={22} filled={saved} />
        </button>
        <button type="button" className="icon-btn" onClick={onDownload} aria-label="Download">
          <Download size={22} />
        </button>
      </div>

      <div className="post-body">
        <p className="post-likes">{formatCount(post.likeCount + (liked ? 1 : 0))} likes</p>
        <p className="post-caption">
          <span className="post-username">{post.user.username}</span> {post.caption}
        </p>
        <button type="button" className="post-comments-link" onClick={onComments}>
          View all {formatCount(post.commentCount)} comments
        </button>
      </div>
    </article>
  );
}

function StoryViewer({
  index,
  onIndex,
  onClose,
}: {
  index: number;
  onIndex: (index: number) => void;
  onClose: () => void;
}) {
  const story = stories[index];
  if (!story) return null;
  return (
    <div
      className="story-viewer"
      role="dialog"
      aria-modal="true"
      aria-label={`Story by ${story.user.username}`}
    >
      <div className="story-bars" aria-hidden="true">
        {stories.map((item, itemIndex) => (
          <span key={item.id} className={`story-bar${itemIndex <= index ? " is-done" : ""}`} />
        ))}
      </div>
      <header className="story-viewer-head">
        <Avatar name={story.user.username} size={32} />
        <span className="story-viewer-user">{story.user.username}</span>
        <span className="muted">{timeAgo(story.publishedAt)}</span>
        <span className="spacer" />
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close story">
          <Close size={20} />
        </button>
      </header>
      <div
        className="story-viewer-media"
        style={{ background: gradientFor(story.id) }}
      >
        {story.media.kind === "video" ? <Play size={44} /> : null}
      </div>
      <footer className="story-viewer-foot glass">
        <Chip tone="accent">Preview</Chip>
        <span>Not marked as seen</span>
      </footer>
      <button
        type="button"
        className="story-nav story-nav-prev"
        onClick={() => onIndex(Math.max(0, index - 1))}
        aria-label="Previous story"
      >
        <ChevronLeft size={26} />
      </button>
      <button
        type="button"
        className="story-nav story-nav-next"
        onClick={() => {
          if (index + 1 < stories.length) onIndex(index + 1);
          else onClose();
        }}
        aria-label="Next story"
      >
        <ChevronRight size={26} />
      </button>
    </div>
  );
}
