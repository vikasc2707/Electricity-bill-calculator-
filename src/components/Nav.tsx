import { useEffect, useState } from "react";
import { Presentation, Zap } from "lucide-react";
import { cn } from "../utils/cn";
import { Container } from "./ui";

export const SECTIONS = [
  { id: "problem", label: "Problem" },
  { id: "calculator", label: "Calculator" },
  { id: "predictor", label: "Predictor" },
  { id: "alerts", label: "Alerts" },
  { id: "saving", label: "Saving" },
  { id: "tests", label: "Tests" },
  { id: "concepts", label: "Concepts" },
  { id: "about", label: "About" },
];

function useActiveSection(key: string) {
  const [active, setActive] = useState("");

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const elements = key
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [key]);

  return active;
}

function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return progress;
}

export function Nav({ onShowDeck }: { onShowDeck?: () => void }) {
  const active = useActiveSection(SECTIONS.map((s) => s.id).join(","));
  const progress = useScrollProgress();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/85 backdrop-blur-md">
      <Container className="flex h-14 items-center justify-between gap-3">
        <a href="#top" className="flex shrink-0 items-center gap-2.5">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-ink text-amber">
            <Zap size={15} strokeWidth={2.25} />
          </span>
          <span className="hidden font-display text-[17px] font-semibold tracking-tight text-ink sm:inline">
            Electricity Bill Calculator
          </span>
          <span className="font-display text-[17px] font-semibold tracking-tight text-ink sm:hidden">
            Bill Calculator
          </span>
        </a>

        <nav
          aria-label="Lesson sections"
          className="no-scrollbar -mx-2 flex items-center gap-0.5 overflow-x-auto px-2 py-1"
        >
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? "true" : undefined}
              className={cn(
                "whitespace-nowrap rounded-md px-2.5 py-1.5 font-mono text-xs tracking-wide transition",
                active === s.id ? "bg-cream text-ink" : "text-ink-3 hover:bg-cream/60 hover:text-ink",
              )}
            >
              {s.label}
            </a>
          ))}
        </nav>
        {onShowDeck && (
          <button
            type="button"
            onClick={onShowDeck}
            title="Show the presentation slides"
            className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-md bg-ink px-3 font-mono text-xs font-semibold text-paper-2 transition duration-150 hover:bg-ink-2 active:scale-95"
          >
            <Presentation size={14} />
            Slides
          </button>
        )}
      </Container>
      <div className="absolute inset-x-0 -bottom-px h-[2px]" aria-hidden="true">
        <div className="h-full bg-amber" style={{ width: `${progress * 100}%` }} />
      </div>
    </header>
  );
}
