import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { TouchEvent } from "react";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Download,
  LoaderCircle,
  Maximize,
  Minimize,
  StickyNote,
  X,
  Zap,
} from "lucide-react";
import { cn } from "../utils/cn";
import { Button } from "../components/ui";
import { buildPptxBlob, PPTX_FILENAME } from "./pptx";
import { buildSlides, SLIDE_COUNT } from "./content";
import { SLIDE_H, SLIDE_W } from "./theme";
import { SlideView } from "./SlideView";

const PRESENTER_KEY = "ebc-presenter";

type ExportState = "idle" | "working" | "done" | "failed";

function readHash(): number {
  const match = window.location.hash.match(/^#slide=(\d+)/);
  if (!match) return 0;
  return Math.min(SLIDE_COUNT - 1, Math.max(0, parseInt(match[1], 10) - 1));
}

function readPresenter(): string {
  try {
    return window.localStorage.getItem(PRESENTER_KEY) ?? "";
  } catch {
    return "";
  }
}

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

export function Deck({ onOpenProject }: { onOpenProject: () => void }) {
  const [index, setIndex] = useState(readHash);
  const [presenter, setPresenter] = useState(readPresenter);
  const [notesOpen, setNotesOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [exportState, setExportState] = useState<ExportState>("idle");
  const [scale, setScale] = useState(1);

  const stageRef = useRef<HTMLElement>(null);
  const touchStartX = useRef<number | null>(null);

  const slides = useMemo(() => buildSlides(presenter), [presenter]);
  const slide = slides[index] ?? slides[0];
  const isFirst = index === 0;
  const isLast = index >= SLIDE_COUNT - 1;

  useEffect(() => {
    try {
      if (presenter) window.localStorage.setItem(PRESENTER_KEY, presenter);
      else window.localStorage.removeItem(PRESENTER_KEY);
    } catch {
      /* storage unavailable — the name simply is not remembered */
    }
  }, [presenter]);

  // Scale the fixed-size slide to fit the available space.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const rect = el.getBoundingClientRect();
      const gutter = window.innerWidth < 640 ? 16 : 48;
      const next = Math.min((rect.width - gutter) / SLIDE_W, (rect.height - gutter) / SLIDE_H);
      setScale(Math.max(0.1, Math.min(2.5, next)));
    };

    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const go = useCallback((n: number) => setIndex(Math.min(SLIDE_COUNT - 1, Math.max(0, n))), []);
  const next = useCallback(() => setIndex((i) => Math.min(SLIDE_COUNT - 1, i + 1)), []);
  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  const toggleFullscreen = useCallback(() => {
    try {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => undefined);
      } else {
        document.documentElement.requestFullscreen?.().catch(() => undefined);
      }
    } catch {
      /* fullscreen not permitted in this browser */
    }
  }, []);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  useEffect(() => {
    window.history.replaceState(null, "", `#slide=${index + 1}`);
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
        return;
      }
      // Let a focused button or link keep its normal Space / Enter activation.
      const onControl = !!target && (target.tagName === "BUTTON" || target.tagName === "A");

      switch (e.key) {
        case "ArrowRight":
        case "ArrowDown":
        case "PageDown":
          e.preventDefault();
          next();
          break;
        case " ":
          if (onControl) return;
          e.preventDefault();
          next();
          break;
        case "ArrowLeft":
        case "ArrowUp":
        case "PageUp":
          e.preventDefault();
          prev();
          break;
        case "Home":
          e.preventDefault();
          go(0);
          break;
        case "End":
          e.preventDefault();
          go(SLIDE_COUNT - 1);
          break;
        case "f":
        case "F":
          toggleFullscreen();
          break;
        case "n":
        case "N":
          setNotesOpen((open) => !open);
          break;
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, go, toggleFullscreen]);

  const download = async () => {
    if (exportState === "working") return;
    setExportState("working");
    try {
      await wait(40); // let the "Preparing…" state paint before the heavy work
      const blob = await buildPptxBlob(presenter);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = PPTX_FILENAME;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 5000);
      setExportState("done");
    } catch (error) {
      console.error("PowerPoint export failed:", error);
      setExportState("failed");
    }
    window.setTimeout(() => setExportState("idle"), 2600);
  };

  const onTouchStart = (e: TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const onTouchEnd = (e: TouchEvent) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = e.changedTouches[0]?.clientX;
    if (start === null || end === undefined) return;
    const delta = end - start;
    if (Math.abs(delta) < 50) return;
    if (delta < 0) next();
    else prev();
  };

  const exportLabel =
    exportState === "working"
      ? "Preparing…"
      : exportState === "done"
        ? "Saved"
        : exportState === "failed"
          ? "Export failed"
          : "Download PPTX";

  return (
    <div className="flex h-dvh flex-col overflow-hidden">
      {/* Top bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-paper-2/90 px-4 backdrop-blur">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-ink text-amber">
            <Zap size={15} strokeWidth={2.25} />
          </span>
          <span className="truncate font-display text-[17px] font-semibold tracking-tight text-ink">
            Electricity Bill Calculator
          </span>
          <span className="hidden shrink-0 rounded-full bg-cream px-2.5 py-1 font-mono text-xs text-ink-2 sm:inline">
            {SLIDE_COUNT} slides
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <label className="hidden items-center gap-2 md:flex">
            <span className="font-mono text-xs text-ink-3">Presented by</span>
            <input
              value={presenter}
              onChange={(e) => setPresenter(e.target.value)}
              placeholder="Your name"
              maxLength={60}
              autoComplete="off"
              aria-label="Presenter name"
              className="h-8 w-40 rounded-lg border border-line bg-paper-2 px-3 text-sm text-ink transition placeholder:text-ink-3/70 hover:border-line-strong focus:border-amber focus:outline-none focus:ring-2 focus:ring-amber/40"
            />
          </label>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setNotesOpen((open) => !open)}
            aria-pressed={notesOpen}
            title="Presenter notes (N)"
            className={cn(notesOpen && "border-ink bg-ink text-paper-2 hover:bg-ink-2")}
          >
            <StickyNote size={15} />
            <span className="hidden lg:inline">Notes</span>
          </Button>

          <Button size="sm" onClick={download} disabled={exportState === "working"} title="Download as PowerPoint (.pptx)">
            {exportState === "working" ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : exportState === "done" ? (
              <CircleCheck size={15} />
            ) : exportState === "failed" ? (
              <X size={15} />
            ) : (
              <Download size={15} />
            )}
            <span className="hidden sm:inline">{exportLabel}</span>
            <span className="sm:hidden">PPTX</span>
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={toggleFullscreen}
            title="Fullscreen (F)"
            aria-label={isFullscreen ? "Exit fullscreen" : "Enter fullscreen"}
          >
            {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
          </Button>

          <Button variant="ghost" size="sm" onClick={onOpenProject} title="Open the full project">
            <BookOpen size={15} />
            <span className="hidden lg:inline">Open project</span>
          </Button>
        </div>
      </header>

      {/* Stage */}
      <main
        ref={stageRef}
        className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="relative shrink-0 rounded-[4px] bg-paper-2 shadow-pop"
          style={{ width: Math.round(SLIDE_W * scale), height: Math.round(SLIDE_H * scale) }}
        >
          <div
            className="absolute left-0 top-0 origin-top-left"
            style={{ width: SLIDE_W, height: SLIDE_H, transform: `scale(${scale})` }}
          >
            <div key={slide.id} className="anim-slide h-full w-full">
              <SlideView slide={slide} />
            </div>
          </div>
        </div>

        {!isFirst && (
          <button
            type="button"
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-1 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-paper-2 text-ink shadow-card transition hover:border-ink active:scale-95 md:grid"
          >
            <ChevronLeft size={18} />
          </button>
        )}
        {!isLast && (
          <button
            type="button"
            onClick={next}
            aria-label="Next slide"
            className="absolute right-1 top-1/2 hidden h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-line bg-paper-2 text-ink shadow-card transition hover:border-ink active:scale-95 md:grid"
          >
            <ChevronRight size={18} />
          </button>
        )}

        {notesOpen && (
          <aside className="anim-fade-up absolute inset-x-4 bottom-4 mx-auto max-w-2xl rounded-[14px] border border-line bg-paper-2 p-4 shadow-pop">
            <div className="eyebrow">Presenter notes · slide {index + 1}</div>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{slide.notes}</p>
          </aside>
        )}

        <p className="pointer-events-none absolute right-4 top-2 hidden font-mono text-xs text-ink-3 xl:block">
          ← → navigate · F fullscreen · N notes
        </p>
      </main>

      {/* Bottom bar */}
      <footer className="flex h-16 shrink-0 items-center justify-between gap-3 border-t border-line bg-paper-2/90 px-4">
        <Button variant="secondary" onClick={prev} disabled={isFirst} aria-label="Previous slide">
          <ChevronLeft size={16} />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        <div className="flex min-w-0 items-center gap-4" role="tablist" aria-label="Slides">
          <div className="flex shrink-0 items-center gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Slide ${i + 1}: ${s.title}`}
                title={s.title}
                onClick={() => go(i)}
                className={cn(
                  "grid h-8 w-8 cursor-pointer place-items-center rounded-full font-mono text-xs font-semibold transition duration-150 active:scale-90",
                  i === index ? "bg-ink text-paper-2" : "text-ink-3 hover:bg-cream hover:text-ink",
                )}
              >
                {i + 1}
              </button>
            ))}
          </div>
          <span className="hidden min-w-0 truncate text-sm text-ink-2 md:inline">
            <span className="mr-2 font-mono text-xs text-ink-3">
              {index + 1} / {SLIDE_COUNT}
            </span>
            {slide.title}
          </span>
        </div>

        <Button onClick={next} disabled={isLast} aria-label="Next slide">
          <span className="hidden sm:inline">Next</span>
          <ChevronRight size={16} />
        </Button>
      </footer>
    </div>
  );
}
