import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import type { BadgeTone } from "./ui";

const TONE_TEXT: Record<BadgeTone, string> = {
  teal: "text-teal-deep",
  amber: "text-amber-deep",
  brick: "text-brick-deep",
  neutral: "text-ink-3",
  ink: "text-ink-2",
};

/** A single key figure: label, big value and a short line underneath. */
export function Stat({
  label,
  value,
  sub,
  tone = "neutral",
  className,
}: {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <div className={cn("rounded-[14px] border border-line bg-paper-2 p-4 shadow-card", className)}>
      <div className="font-mono text-xs text-ink-3">{label}</div>
      <div className="mt-1 font-display text-[28px] font-semibold leading-tight tracking-tight tabular-nums text-ink">
        {value}
      </div>
      {sub !== undefined && <div className={cn("mt-1 text-sm leading-snug", TONE_TEXT[tone])}>{sub}</div>}
    </div>
  );
}

/** Compact toggle for a small set of options. */
export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex rounded-lg border border-line bg-paper-2 p-1">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={String(option.value)}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "h-8 cursor-pointer whitespace-nowrap rounded-md px-3 font-mono text-xs font-semibold transition duration-150 active:scale-95",
              selected ? "bg-ink text-paper-2" : "text-ink-2 hover:bg-cream hover:text-ink",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/** Minus / plus counter. */
export function Stepper({
  value,
  min,
  max,
  onChange,
  label,
}: {
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
  label: string;
}) {
  const button =
    "grid h-8 w-8 cursor-pointer place-items-center text-base text-ink-2 transition hover:bg-cream active:bg-cream disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:bg-transparent";
  return (
    <div className="inline-flex items-center rounded-lg border border-line bg-paper-2" role="group" aria-label={label}>
      <button
        type="button"
        className={cn(button, "rounded-l-lg")}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label={`Decrease ${label}`}
      >
        −
      </button>
      <span className="w-7 text-center font-mono text-sm font-semibold tabular-nums text-ink">{value}</span>
      <button
        type="button"
        className={cn(button, "rounded-r-lg")}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label={`Increase ${label}`}
      >
        +
      </button>
    </div>
  );
}

/** Short list of plain-language findings. */
export function BulletList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-2">
          <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
