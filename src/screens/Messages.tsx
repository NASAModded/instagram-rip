import { useMemo, useState } from "react";
import { Messages as MessagesIcon, Search } from "../components/Icons";
import { Avatar, Chip, Sheet } from "../components/ui";
import { timeAgo } from "../lib/format";
import { threads as initialThreads } from "../lib/mock";
import { useApp } from "../lib/store";
import type { Message, Thread } from "../lib/types";

export function MessagesScreen() {
  const { settings } = useApp();
  const [threads, setThreads] = useState<Thread[]>(initialThreads);
  const [openId, setOpenId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");

  const active = threads.find((thread) => thread.id === openId) ?? null;
  const unreadTotal = threads.reduce((total, thread) => total + thread.unreadCount, 0);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return threads;
    return threads.filter((thread) => thread.title.toLowerCase().includes(needle));
  }, [threads, query]);

  function openThread(thread: Thread) {
    setOpenId(thread.id);
    setThreads((current) =>
      current.map((item) =>
        item.id === thread.id ? { ...item, unreadCount: 0 } : item,
      ),
    );
  }

  function send() {
    const body = draft.trim();
    if (!body || !active) return;
    const message: Message = {
      id: `local-${Date.now()}`,
      threadId: active.id,
      senderId: "me",
      body,
      sentAt: Date.now(),
      read: true,
    };
    setThreads((current) =>
      current.map((item) =>
        item.id === active.id
          ? { ...item, messages: [...item.messages, message] }
          : item,
      ),
    );
    setDraft("");
  }

  return (
    <div className="messages">
      <div className="inbox-row">
        <label className="search-field glass">
          <Search size={18} />
          <input
            type="search"
            value={query}
            placeholder="Search messages"
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <Chip tone={unreadTotal > 0 ? "accent" : "neutral"}>
          {unreadTotal > 0 ? `${unreadTotal} unread` : "All read"}
        </Chip>
      </div>

      {!settings.messagePreview ? (
        <div className="glass info-note">
          <MessagesIcon size={18} />
          <span>Message previews are off. Threads show “New message” instead of content.</span>
        </div>
      ) : null}

      <ul className="thread-list">
        {filtered.map((thread) => {
          const last = thread.messages[thread.messages.length - 1];
          const preview = settings.messagePreview
            ? (last?.body ?? "Say hi")
            : "New message";
          return (
            <li key={thread.id}>
              <button
                type="button"
                className="thread glass"
                onClick={() => openThread(thread)}
              >
                <Avatar name={thread.title} size={46} />
                <span className="thread-copy">
                  <span className="thread-title">{thread.title}</span>
                  <span className={`thread-preview${thread.unreadCount > 0 ? " is-unread" : ""}`}>
                    {last?.senderId === "me" ? "You: " : ""}
                    {preview}
                  </span>
                </span>
                <span className="thread-meta">
                  <span className="muted">{last ? timeAgo(last.sentAt) : ""}</span>
                  {thread.unreadCount > 0 ? (
                    <span className="unread-badge">{thread.unreadCount}</span>
                  ) : null}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {filtered.length === 0 ? (
        <p className="muted empty-note">No threads match “{query}”.</p>
      ) : null}

      <Sheet open={active !== null} onClose={() => setOpenId(null)} title={active?.title ?? ""}>
        {active ? (
          <div className="thread-view">
            <div className="thread-bubbles">
              {active.messages.map((message) => (
                <div
                  key={message.id}
                  className={`bubble${message.senderId === "me" ? " is-me" : ""}`}
                >
                  {message.body}
                </div>
              ))}
            </div>
            <form
              className="composer"
              onSubmit={(event) => {
                event.preventDefault();
                send();
              }}
            >
              <input
                className="glass"
                value={draft}
                placeholder="Message…"
                onChange={(event) => setDraft(event.target.value)}
              />
              <button type="submit" className="glass-btn" disabled={!draft.trim()}>
                Send
              </button>
            </form>
          </div>
        ) : null}
      </Sheet>
    </div>
  );
}
