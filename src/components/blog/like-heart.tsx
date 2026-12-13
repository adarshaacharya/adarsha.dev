"use client";

import * as React from "react";
import { addLikes, getLikes } from "@/app/actions/likes";
import { cn } from "@/lib/utils";

const MAX_LIKES = 10;
const FLUSH_DELAY = 600;
const HEART_PATH =
  "M12 20.6c-.6 0-9.6-5.1-9.6-11.4C2.4 6.3 4.6 4.1 7.4 4.1c1.9 0 3.5 1 4.6 2.6 1.1-1.6 2.7-2.6 4.6-2.6 2.8 0 5 2.2 5 5.1 0 6.3-9 11.4-9.6 11.4z";

/* -------------------------------------------------------------------------- */
/*                Shared per-slug store (the heart renders twice)              */
/* -------------------------------------------------------------------------- */

type Snapshot = { total: number; mine: number };

type Entry = {
  snapshot: Snapshot;
  listeners: Set<() => void>;
  /** Likes clicked locally that have not been sent yet. */
  pending: number;
  /** Likes sent but not yet confirmed by the server. */
  inflight: number;
  timer: ReturnType<typeof setTimeout> | null;
  loadStarted: boolean;
  /** Bumped per request so a stale response never overwrites a newer one. */
  seq: number;
  applied: number;
};

const EMPTY: Snapshot = { total: 0, mine: 0 };
const entries = new Map<string, Entry>();

function getEntry(slug: string) {
  let entry = entries.get(slug);
  if (!entry) {
    entry = {
      snapshot: EMPTY,
      listeners: new Set(),
      pending: 0,
      inflight: 0,
      timer: null,
      loadStarted: false,
      seq: 0,
      applied: 0,
    };
    entries.set(slug, entry);
  }
  return entry;
}

function setSnapshot(entry: Entry, next: Snapshot) {
  if (
    next.total === entry.snapshot.total &&
    next.mine === entry.snapshot.mine
  ) {
    return;
  }
  entry.snapshot = next;
  entry.listeners.forEach((listener) => listener());
}

/** Server totals plus whatever the reader has clicked since. */
function reconcile(entry: Entry, server: Snapshot, seq: number) {
  if (seq < entry.applied) return;
  entry.applied = seq;
  const unsent = entry.pending + entry.inflight;
  const mine = Math.min(MAX_LIKES, server.mine + unsent);
  setSnapshot(entry, {
    mine,
    total: Math.max(server.total + (mine - server.mine), mine),
  });
}

function load(slug: string) {
  const entry = getEntry(slug);
  if (entry.loadStarted) return;
  entry.loadStarted = true;
  const seq = ++entry.seq;

  getLikes(slug)
    .then((server) => reconcile(entry, server, seq))
    .catch(() => {
      // Likes are decorative; keep showing the local count.
    });
}

function flush(slug: string) {
  const entry = getEntry(slug);
  if (entry.timer) {
    clearTimeout(entry.timer);
    entry.timer = null;
  }
  const n = entry.pending;
  if (n === 0) return;
  entry.pending = 0;
  entry.inflight += n;
  const seq = ++entry.seq;

  addLikes(slug, n)
    .then((server) => {
      entry.inflight -= n;
      if (server) reconcile(entry, server, seq);
    })
    .catch(() => {
      entry.inflight -= n;
    });
}

function like(slug: string) {
  const entry = getEntry(slug);
  const { total, mine } = entry.snapshot;
  if (mine >= MAX_LIKES) return false;

  entry.pending += 1;
  setSnapshot(entry, { total: total + 1, mine: mine + 1 });

  if (entry.timer) clearTimeout(entry.timer);
  entry.timer = setTimeout(() => flush(slug), FLUSH_DELAY);
  return true;
}

function useLikes(slug: string) {
  const subscribe = React.useCallback(
    (listener: () => void) => {
      const entry = getEntry(slug);
      entry.listeners.add(listener);
      return () => {
        entry.listeners.delete(listener);
      };
    },
    [slug],
  );
  const getSnapshot = React.useCallback(() => getEntry(slug).snapshot, [slug]);

  const snapshot = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => EMPTY,
  );

  React.useEffect(() => {
    load(slug);

    // Send anything still waiting on the debounce when the tab is hidden.
    const onHide = () => {
      if (document.visibilityState === "hidden") flush(slug);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, [slug]);

  return snapshot;
}

/* -------------------------------------------------------------------------- */
/*                                Scroll nudge                                */
/* -------------------------------------------------------------------------- */

/** Share of the page a reader scrolls through before the nudge may appear. */
const NUDGE_PROGRESS = 0.6;
const NUDGE_VISIBLE_MS = 7000;
const NUDGE_EXIT_MS = 300;

type NudgeState = "hidden" | "shown" | "leaving";

function nudgeKey(slug: string) {
  return `like-nudge:${slug}`;
}

function hasSeenNudge(slug: string) {
  try {
    return window.localStorage.getItem(nudgeKey(slug)) === "1";
  } catch {
    return true;
  }
}

function markNudgeSeen(slug: string) {
  try {
    window.localStorage.setItem(nudgeKey(slug), "1");
  } catch {
    // Storage blocked: the nudge may show again next visit, which is fine.
  }
}

/**
 * Shows a one-time "leave a heart" bubble once the reader is well into the
 * post and this heart is on screen. The heart renders twice (rail and end of
 * post); only the visible one can pass the on-screen check.
 */
function useLikeNudge(
  slug: string,
  mine: number,
  target: React.RefObject<HTMLElement | null>,
) {
  const [state, setState] = React.useState<NudgeState>("hidden");

  const dismiss = React.useCallback(() => {
    setState((current) => (current === "shown" ? "leaving" : current));
  }, []);

  React.useEffect(() => {
    if (mine > 0 || state !== "hidden" || hasSeenNudge(slug)) return;

    let frame = 0;
    const check = () => {
      frame = 0;
      const el = target.current;
      if (!el) return;
      const doc = document.documentElement;
      const progress = (window.scrollY + window.innerHeight) / doc.scrollHeight;
      if (progress < NUDGE_PROGRESS) return;
      const rect = el.getBoundingClientRect();
      const onScreen =
        rect.width > 0 && rect.top >= 0 && rect.bottom <= window.innerHeight;
      if (!onScreen) return;
      markNudgeSeen(slug);
      setState("shown");
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };

    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [slug, mine, state, target]);

  // Liking answers the nudge.
  React.useEffect(() => {
    if (mine > 0) dismiss();
  }, [mine, dismiss]);

  React.useEffect(() => {
    if (state === "shown") {
      const timer = window.setTimeout(dismiss, NUDGE_VISIBLE_MS);
      return () => window.clearTimeout(timer);
    }
    if (state === "leaving") {
      const timer = window.setTimeout(() => setState("hidden"), NUDGE_EXIT_MS);
      return () => window.clearTimeout(timer);
    }
  }, [state, dismiss]);

  return { state, dismiss };
}

/* -------------------------------------------------------------------------- */
/*                                  Component                                 */
/* -------------------------------------------------------------------------- */

export function LikeHeart({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const { total, mine } = useLikes(slug);
  const buttonRef = React.useRef<HTMLButtonElement>(null);
  const nudge = useLikeNudge(slug, mine, buttonRef);
  const [floats, setFloats] = React.useState<number[]>([]);
  const floatId = React.useRef(0);
  const id = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const baseId = `${id}-base`;
  const fillId = `${id}-fill`;
  const clipId = `${id}-clip`;

  const maxed = mine >= MAX_LIKES;
  const fillOffset = 20.6 - 16.5 * (mine / MAX_LIKES);

  const onClick = () => {
    if (!like(slug)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const key = ++floatId.current;
    setFloats((current) => [...current, key]);
  };

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <div className="relative">
        {nudge.state !== "hidden" && (
          <button
            type="button"
            onClick={nudge.dismiss}
            role="status"
            className={cn(
              "absolute bottom-full left-0 z-20 mb-2.5 w-max max-w-[15rem] cursor-pointer rounded-xl border border-border bg-popover px-3.5 py-2.5 text-left shadow-lg shadow-black/10 transition-opacity duration-300",
              "motion-safe:animate-[like-nudge-in_0.45s_cubic-bezier(.3,1.4,.5,1)_both]",
              nudge.state === "leaving" && "opacity-0",
            )}
          >
            <span className="block text-sm font-medium text-popover-foreground">
              Enjoying the read?
            </span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              Tap the heart to leave a like.
            </span>
            <span
              aria-hidden="true"
              className="absolute -bottom-[5px] left-[23px] size-2.5 rotate-45 border-r border-b border-border bg-popover"
            />
          </button>
        )}
        <button
          ref={buttonRef}
          type="button"
          onClick={onClick}
          aria-label={`Like this post, ${mine} of ${MAX_LIKES}`}
          className={cn(
            "group inline-flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            nudge.state === "shown" &&
              "motion-safe:animate-[like-heart-nudge_1.1s_ease-in-out_0.35s_2]",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            width={44}
            height={44}
            aria-hidden="true"
            className="size-11 overflow-visible transition-transform duration-[250ms] ease-[cubic-bezier(.3,1.6,.5,1)] motion-safe:group-hover:scale-[1.06] motion-safe:group-hover:-rotate-4 motion-safe:group-active:scale-90 motion-reduce:transition-none"
          >
            <defs>
              <radialGradient id={baseId} cx="35%" cy="30%" r="80%">
                <stop
                  offset="0"
                  style={{ stopColor: "var(--like-heart-base-from)" }}
                />
                <stop
                  offset="1"
                  style={{ stopColor: "var(--like-heart-base-to)" }}
                />
              </radialGradient>
              <radialGradient id={fillId} cx="35%" cy="30%" r="80%">
                <stop
                  offset="0"
                  style={{
                    stopColor:
                      "color-mix(in oklch, var(--like-heart-fill) 72%, white)",
                  }}
                />
                <stop
                  offset="1"
                  style={{
                    stopColor:
                      "color-mix(in oklch, var(--like-heart-fill) 78%, black)",
                  }}
                />
              </radialGradient>
              <clipPath id={clipId}>
                <rect
                  x="0"
                  y="0"
                  width="24"
                  height="24"
                  style={{ transform: `translateY(${fillOffset}px)` }}
                  className="transition-transform duration-300 ease-out motion-reduce:transition-none"
                />
              </clipPath>
            </defs>

            <path d={HEART_PATH} fill={`url(#${baseId})`} />
            <path
              d={HEART_PATH}
              fill={`url(#${fillId})`}
              clipPath={`url(#${clipId})`}
            />
            <ellipse
              cx="7.2"
              cy="7.6"
              rx="1.9"
              ry="1.1"
              transform="rotate(-30 7.2 7.6)"
              fill="#fff"
              opacity=".22"
            />

            <g
              fill="none"
              stroke="var(--background)"
              strokeWidth=".9"
              strokeLinecap="round"
            >
              {maxed ? (
                <path d="M8.3 11.4c.4-.7 1.4-.7 1.8 0M13.9 11.4c.4-.7 1.4-.7 1.8 0" />
              ) : (
                <>
                  <g
                    fill="var(--background)"
                    stroke="none"
                    className="transition-opacity duration-150 group-hover:opacity-0"
                  >
                    <circle cx="9.2" cy="11.2" r=".95" />
                    <circle cx="14.8" cy="11.2" r=".95" />
                  </g>
                  <path
                    d="M8.3 11.1c.4.6 1.4.6 1.8 0M13.9 11.1c.4.6 1.4.6 1.8 0"
                    className="opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                  />
                </>
              )}
              <path d="M10.6 13.4c.8.8 2 .8 2.8 0" />
            </g>
          </svg>
        </button>
      </div>

      <span
        className={cn(
          "relative text-[15px] font-medium tabular-nums transition-colors",
          mine > 0 ? "text-[var(--like-heart-fill)]" : "text-muted-foreground",
        )}
      >
        {total}
        {floats.map((key) => (
          <span
            key={key}
            aria-hidden="true"
            onAnimationEnd={() =>
              setFloats((current) => current.filter((k) => k !== key))
            }
            className="pointer-events-none absolute -top-2 left-full ml-0.5 text-[11px] font-medium text-muted-foreground animate-[like-heart-float_0.9s_ease-out_forwards]"
          >
            +1
          </span>
        ))}
      </span>
    </div>
  );
}
