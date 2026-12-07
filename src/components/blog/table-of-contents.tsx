"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { buildChapters, type TocChapter, type TocHeading } from "@/lib/toc";

/** How far below the top of the viewport a heading counts as "current". */
const ACTIVE_OFFSET = 120;

/** Marks the element that holds the post body; used for reading progress. */
const TOC_CONTENT_ATTR = "data-toc-content";

type ReadingState = {
  /** Index into the flat heading list, -1 before the first heading. */
  active: number;
  /** Index into the chapter list, -1 before the first chapter. */
  chapter: number;
  /** 0–1 through the current chapter. */
  chapterProgress: number;
  /** 0–1 through the whole post body. */
  progress: number;
  /** The reader has scrolled past the post header and is inside the body. */
  inBody: boolean;
};

const INITIAL_STATE: ReadingState = {
  active: -1,
  chapter: -1,
  chapterProgress: 0,
  progress: 0,
  inBody: false,
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const round = (value: number) => Math.round(value * 1000) / 1000;

function sameState(a: ReadingState, b: ReadingState) {
  return (
    a.active === b.active &&
    a.chapter === b.chapter &&
    a.chapterProgress === b.chapterProgress &&
    a.progress === b.progress &&
    a.inBody === b.inBody
  );
}

function useReadingState(headings: TocHeading[], chapters: TocChapter[]) {
  const [state, setState] = React.useState<ReadingState>(INITIAL_STATE);

  React.useEffect(() => {
    if (headings.length === 0) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const content = document.querySelector(`[${TOC_CONTENT_ATTR}]`);
      const tops = headings.map(
        (h) => document.getElementById(h.id)?.getBoundingClientRect().top ?? null,
      );

      let active = -1;
      tops.forEach((top, index) => {
        if (top !== null && top <= ACTIVE_OFFSET) active = index;
      });

      let chapter = -1;
      chapters.forEach((c, index) => {
        if (c.index <= active) chapter = index;
      });

      const rect = content?.getBoundingClientRect();
      let chapterProgress = 0;
      if (chapter >= 0) {
        const start = tops[chapters[chapter].index] ?? 0;
        const next = chapters[chapter + 1];
        const end =
          (next ? tops[next.index] : null) ?? rect?.bottom ?? start + 1;
        chapterProgress = clamp((ACTIVE_OFFSET - start) / Math.max(1, end - start));
      }

      let progress = 0;
      let inBody = false;
      if (rect) {
        const scrollable = rect.height - window.innerHeight;
        progress = scrollable > 0 ? clamp(-rect.top / scrollable) : rect.top <= 0 ? 1 : 0;
        inBody = rect.top < 0 && rect.bottom > ACTIVE_OFFSET;
      }

      const next: ReadingState = {
        active,
        chapter,
        chapterProgress: round(chapterProgress),
        progress: round(progress),
        inBody,
      };
      setState((prev) => (sameState(prev, next) ? prev : next));
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [headings, chapters]);

  return state;
}

const pad = (n: number) => String(n);

function minutesLeft(minutes: number, progress: number) {
  if (progress >= 0.995) return "Done";
  return `${Math.max(1, Math.ceil(minutes * (1 - progress)))} min left`;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/* -------------------------------------------------------------------------- */
/*                                Desktop rail                                */
/* -------------------------------------------------------------------------- */

function RailToc({
  headings,
  chapters,
  minutes,
  footer,
}: {
  headings: TocHeading[];
  chapters: TocChapter[];
  minutes: number;
  footer?: React.ReactNode;
}) {
  const state = useReadingState(headings, chapters);
  const listRef = React.useRef<HTMLOListElement>(null);

  // Keep the current chapter in view when the list is taller than the rail.
  React.useEffect(() => {
    const list = listRef.current;
    const item = list?.querySelector<HTMLElement>("[data-current-chapter]");
    if (!list || !item) return;
    const top = item.offsetTop - list.offsetTop;
    const bottom = top + item.offsetHeight;
    if (top < list.scrollTop || bottom > list.scrollTop + list.clientHeight) {
      list.scrollTo({
        top: Math.max(0, top - 16),
        behavior: prefersReducedMotion() ? "auto" : "smooth",
      });
    }
  }, [state.chapter]);

  return (
    <div className="sticky top-8 flex max-h-[calc(100vh-4rem)] flex-col">
      <nav aria-label="Table of contents" className="flex min-h-0 flex-col">
        <div className="flex items-baseline justify-between gap-3 border-b border-border pb-3">
          <p className="font-serif text-2xl leading-none italic text-foreground">Contents</p>
          <span className="text-xs text-muted-foreground tabular-nums">
            {minutesLeft(minutes, state.progress)}
          </span>
        </div>

        <ol ref={listRef} className="-mr-2 mt-3 overflow-y-auto overscroll-contain pr-2 pb-1">
          {chapters.map((chapter, i) => {
            const isCurrent = i === state.chapter;
            const isRead = i < state.chapter;
            return (
              <li key={chapter.heading.id} data-current-chapter={isCurrent || undefined}>
                <a
                  href={`#${chapter.heading.id}`}
                  title={chapter.heading.text}
                  aria-current={state.active === chapter.index ? "location" : undefined}
                  className={cn(
                    "group flex items-baseline gap-3.5 rounded-sm py-1.5 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                    isCurrent
                      ? "text-foreground"
                      : isRead
                        ? "text-foreground/65 hover:text-foreground"
                        : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "w-5 shrink-0 text-xs tabular-nums",
                      isCurrent ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {pad(i + 1)}
                  </span>
                  <span className={cn("truncate text-[13.5px] leading-snug", isCurrent && "font-medium")}>
                    {chapter.heading.text}
                  </span>
                </a>

                {isCurrent && chapter.children.length > 0 ? (
                  <div className="mb-2 ml-8 pt-1 animate-in fade-in duration-300 motion-reduce:animate-none">
                    <div className="h-0.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
                      <div
                        className="h-full origin-left bg-primary transition-transform duration-150 motion-reduce:transition-none"
                        style={{ transform: `scaleX(${state.chapterProgress})` }}
                      />
                    </div>
                    <ol className="mt-1.5">
                      {chapter.children.map(({ heading, index }) => {
                        const childCurrent = index === state.active;
                        return (
                          <li key={heading.id}>
                            <a
                              href={`#${heading.id}`}
                              title={heading.text}
                              aria-current={childCurrent ? "location" : undefined}
                              className={cn(
                                "block truncate rounded-sm py-1 text-[12.5px] leading-snug outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                                childCurrent
                                  ? "font-medium text-foreground"
                                  : index < state.active
                                    ? "text-foreground/65 hover:text-foreground"
                                    : "text-muted-foreground hover:text-foreground",
                              )}
                            >
                              {heading.text}
                            </a>
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ol>
      </nav>
      {footer ? <div className="mt-7 shrink-0">{footer}</div> : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                        Mobile progress bar and sheet                       */
/* -------------------------------------------------------------------------- */

function ProgressRing({ value }: { value: number }) {
  const radius = 11;
  const circumference = 2 * Math.PI * radius;
  return (
    <svg viewBox="0 0 28 28" className="size-7 shrink-0 -rotate-90" aria-hidden="true">
      <circle cx="14" cy="14" r={radius} fill="none" strokeWidth="2.5" className="stroke-border" />
      <circle
        cx="14"
        cy="14"
        r={radius}
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * (1 - value)}
        className="stroke-primary transition-[stroke-dashoffset] duration-150 motion-reduce:transition-none"
      />
    </svg>
  );
}

function MobileToc({
  headings,
  chapters,
}: {
  headings: TocHeading[];
  chapters: TocChapter[];
}) {
  const state = useReadingState(headings, chapters);
  const [open, setOpen] = React.useState(false);
  const barRef = React.useRef<HTMLButtonElement>(null);
  const sheetRef = React.useRef<HTMLDivElement>(null);
  const pendingTarget = React.useRef<string | null>(null);
  const wasOpen = React.useRef(false);
  const sheetId = React.useId();
  const titleId = React.useId();

  const chapterNumber = React.useMemo(() => {
    const map = new Map<number, number>();
    chapters.forEach((c, i) => map.set(c.index, i + 1));
    return map;
  }, [chapters]);

  React.useEffect(() => {
    if (!open) {
      // Runs after the scroll lock below is released, so the jump can land.
      const id = pendingTarget.current;
      pendingTarget.current = null;
      if (id) {
        document.getElementById(id)?.scrollIntoView({
          behavior: prefersReducedMotion() ? "auto" : "smooth",
        });
        window.history.replaceState(null, "", `#${id}`);
      }
      if (wasOpen.current) barRef.current?.focus({ preventScroll: true });
      wasOpen.current = false;
      return;
    }

    wasOpen.current = true;
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    // Start on the current row, scrolled to the middle of the list.
    const sheet = sheetRef.current;
    const list = sheet?.querySelector("ol");
    const current = sheet?.querySelector<HTMLElement>("[aria-current]");
    if (list && current) {
      list.scrollTop = current.offsetTop - list.offsetTop - list.clientHeight / 2;
    }
    (current ?? sheet?.querySelector<HTMLElement>("button"))?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      root.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Keep Tab inside the sheet while it is open.
  const trapFocus = (event: React.KeyboardEvent) => {
    if (event.key !== "Tab" || !sheetRef.current) return;
    const focusable = sheetRef.current.querySelectorAll<HTMLElement>("a[href], button");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const choose = (event: React.MouseEvent, id: string) => {
    event.preventDefault();
    pendingTarget.current = id;
    setOpen(false);
  };

  const current = state.active >= 0 ? headings[state.active] : null;
  const showBar = state.inBody || open;

  return (
    <>
      <div
        className={cn(
          "fixed inset-x-0 top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md duration-200 ease-out motion-reduce:transition-none",
          showBar
            ? "visible translate-y-0 transition-transform"
            : "invisible -translate-y-full transition-[transform,visibility]",
        )}
      >
        <nav aria-label="Table of contents" className="mx-auto max-w-3xl px-4 sm:px-6 md:max-w-4xl">
          <button
            ref={barRef}
            type="button"
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={sheetId}
            onClick={() => setOpen(true)}
            className="flex h-12 w-full items-center gap-3 rounded-sm text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ProgressRing value={state.progress} />
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              <span className="sr-only">Table of contents, section </span>
              {state.active + 1} of {headings.length}
            </span>
            <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
              {current?.text ?? "Introduction"}
            </span>
            <ChevronDown aria-hidden="true" className="size-4 shrink-0 text-muted-foreground" />
          </button>
        </nav>
      </div>

      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-[60] bg-black/40 transition-opacity duration-200 motion-reduce:transition-none",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <div
        ref={sheetRef}
        id={sheetId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onKeyDown={trapFocus}
        className={cn(
          "fixed inset-x-0 bottom-0 z-[60] mx-auto flex max-h-[80dvh] max-w-2xl flex-col rounded-t-[18px] border border-b-0 border-border bg-background shadow-2xl duration-300 ease-out motion-reduce:transition-none",
          // Visible at once when opening (so focus can move in), hidden only
          // after the slide-out when closing.
          open
            ? "visible translate-y-0 transition-transform"
            : "invisible translate-y-full transition-[transform,visibility]",
        )}
      >
        <div className="mx-auto mt-2.5 h-1 w-9 shrink-0 rounded-full bg-muted-foreground/30" aria-hidden="true" />
        <div className="flex shrink-0 items-center justify-between border-b border-border px-5 pt-2 pb-3">
          <h2 id={titleId} className="font-serif text-2xl italic text-foreground">
            Contents
          </h2>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="-mr-2 min-h-10 rounded-md px-2 text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            Close
          </button>
        </div>
        <ol className="overflow-y-auto overscroll-contain px-3 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {headings.map((heading, index) => {
            const number = chapterNumber.get(index);
            const isCurrent = index === state.active;
            return (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  onClick={(event) => choose(event, heading.id)}
                  aria-current={isCurrent ? "location" : undefined}
                  className={cn(
                    "flex min-h-10 items-center gap-3 rounded-lg px-2 py-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none",
                    isCurrent ? "bg-primary/10 text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span
                    className={cn(
                      "w-5 shrink-0 text-xs tabular-nums",
                      isCurrent ? "text-primary" : "text-muted-foreground",
                    )}
                  >
                    {number ? pad(number) : null}
                  </span>
                  <span
                    className={cn(
                      "min-w-0 flex-1",
                      number ? "text-[15px]" : "pl-3 text-sm",
                      (isCurrent || (number && index < state.active)) && "text-foreground",
                      isCurrent && "font-medium",
                    )}
                  >
                    {heading.text}
                  </span>
                </a>
              </li>
            );
          })}
        </ol>
      </div>
    </>
  );
}

/**
 * Table of contents for a blog post, drawn as numbered chapters. On xl it is
 * a sticky rail where only the current chapter expands; below xl it is a
 * reading-progress bar pinned to the top that opens a bottom sheet.
 * Headings come from contentlayer's `headings` computed field.
 */
export function TableOfContents({
  headings,
  minutes,
  variant,
  railFooter,
}: {
  headings: TocHeading[];
  /** Estimated reading time of the whole post. */
  minutes: number;
  variant: "rail" | "mobile";
  /** Rendered under the rail's list, inside the same sticky container. */
  railFooter?: React.ReactNode;
}) {
  const chapters = React.useMemo(() => buildChapters(headings), [headings]);

  return variant === "rail" ? (
    <RailToc
      headings={headings}
      chapters={chapters}
      minutes={minutes}
      footer={railFooter}
    />
  ) : (
    <MobileToc headings={headings} chapters={chapters} />
  );
}
