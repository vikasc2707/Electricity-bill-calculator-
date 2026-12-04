import { useEffect, useRef, useState } from "react";
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../utils/cn";
import type { Tone } from "../lib/billing";

/* ------------------------------ tones ------------------------------- */

export const TONE_DOT: Record<Tone, string> = { teal: "bg-teal", amber: "bg-amber", brick: "bg-brick" };
export const TONE_BAND: Record<Tone, string> = { teal: "bg-teal/15", amber: "bg-amber/25", brick: "bg-brick/15" };
export const TONE_FILL: Record<Tone, string> = { teal: "bg-teal", amber: "bg-amber", brick: "bg-brick" };
export const TONE_TEXT: Record<Tone, string> = {
  teal: "text-teal-deep",
  amber: "text-amber-deep",
  brick: "text-brick-deep",
};

export type BadgeTone = Tone | "neutral" | "ink";

const BADGE_CLASSES: Record<BadgeTone, string> = {
  teal: "bg-teal-soft text-teal-deep",
  amber: "bg-amber-soft text-amber-deep",
  brick: "bg-brick-soft text-brick-deep",
  neutral: "bg-cream text-ink-2",
  ink: "bg-ink text-paper-2",
};

export function Badge({
  tone = "neutral",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 font-mono text-xs font-semibold",
        BADGE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------ layout ------------------------------ */

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 md:px-8", className)}>{children}</div>;
}

export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn("rounded-[14px] border border-line bg-paper-2 shadow-card", className)}>{children}</div>;
}

interface SectionProps {
  id: string;
  number: string;
  eyebrow: string;
  title: string;
  lede?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Section({ id, number, eyebrow, title, lede, className, children }: SectionProps) {
  return (
    <section id={id} className={cn("scroll-mt-14 py-16 md:py-24", className)}>
      <Container>
        <Reveal>
          <div className="mb-10 max-w-3xl">
            <div className="eyebrow flex items-center gap-3">
              <span className="text-ink-3">{number}</span>
              <span className="h-px w-8 bg-amber" />
              <span>{eyebrow}</span>
            </div>
            <h2 className="mt-3 text-[32px] font-semibold leading-[1.15] tracking-tight text-ink md:text-[40px]">
              {title}
            </h2>
            {lede && <p className="mt-4 text-lg leading-relaxed text-ink-2">{lede}</p>}
          </div>
        </Reveal>
        {children}
      </Container>
    </section>
  );
}

/** Fades content up the first time it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -4% 0px" },
    );
    observer.observe(el);
    const fallback = window.setTimeout(() => setShown(true), 2500);
    return () => {
      observer.disconnect();
      window.clearTimeout(fallback);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={cn(
        "transition-all duration-700 ease-out motion-reduce:transition-none",
        shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
        className,
      )}
      style={{ transitionDelay: shown ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}

/* ------------------------------ buttons ----------------------------- */

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const BTN_VARIANT: Record<Variant, string> = {
  primary: "bg-ink text-paper-2 shadow-sm hover:bg-ink-2",
  secondary: "border border-line-strong bg-paper-2 text-ink hover:border-ink hover:bg-cream/60",
  ghost: "text-ink-2 hover:bg-cream/70 hover:text-ink",
};

const BTN_SIZE: Record<Size, string> = {
  sm: "h-8 gap-1.5 px-3 text-[13px]",
  md: "h-10 gap-2 px-4 text-sm",
  lg: "h-12 gap-2 px-5 text-base",
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(
    "inline-flex shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-lg font-semibold transition duration-150 active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100",
    BTN_VARIANT[variant],
    BTN_SIZE[size],
    className,
  );
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

export function Button({ variant, size, className, type = "button", ...rest }: ButtonProps) {
  return <button type={type} className={buttonClasses(variant, size, className)} {...rest} />;
}

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant;
  size?: Size;
}

export function ButtonLink({ variant, size, className, ...rest }: ButtonLinkProps) {
  return <a className={buttonClasses(variant, size, className)} {...rest} />;
}

/* ------------------------------ callout ----------------------------- */

const CALLOUT: Record<BadgeTone, string> = {
  amber: "border-amber bg-amber-soft/70 text-amber-deep",
  teal: "border-teal bg-teal-soft/80 text-teal-deep",
  brick: "border-brick bg-brick-soft/80 text-brick-deep",
  neutral: "border-line-strong bg-cream/70 text-ink-2",
  ink: "border-ink bg-cream/70 text-ink-2",
};

export function Callout({
  tone = "amber",
  icon,
  title,
  className,
  children,
}: {
  tone?: BadgeTone;
  icon?: ReactNode;
  title: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("flex gap-3 rounded-[14px] border-l-4 px-4 py-3.5", CALLOUT[tone], className)}>
      {icon && <span className="mt-0.5 shrink-0">{icon}</span>}
      <div className="min-w-0">
        <div className="font-semibold">{title}</div>
        {children && <div className="mt-1 text-sm leading-relaxed opacity-90">{children}</div>}
      </div>
    </div>
  );
}
