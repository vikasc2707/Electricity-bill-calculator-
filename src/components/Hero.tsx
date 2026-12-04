import { AlertTriangle, ArrowRight, Calculator, Lightbulb, Route } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import heroImg from "../assets/hero-illustration.jpg";
import { ButtonLink, Container } from "./ui";

const FEATURES: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  {
    icon: Calculator,
    title: "Slab bill calculator",
    text: "See exactly where every rupee of the bill goes.",
    href: "#calculator",
  },
  {
    icon: Route,
    title: "Future Bill Predictor",
    text: "Forecast the next 3, 6 or 12 months of bills.",
    href: "#predictor",
  },
  {
    icon: AlertTriangle,
    title: "Smart Bill Alerts",
    text: "Budget, slab and surcharge warnings as usage changes.",
    href: "#alerts",
  },
  {
    icon: Lightbulb,
    title: "Electricity Saving Challenge",
    text: "Find savings appliance by appliance.",
    href: "#saving",
  },
];

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <div className="font-display text-3xl font-semibold tracking-tight text-ink">{value}</div>
      <div className="mt-0.5 font-mono text-xs text-ink-3">{label}</div>
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="relative">
      <Container className="pb-14 pt-14 md:pb-16 md:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="eyebrow flex items-center gap-3">
              <span className="h-px w-8 bg-amber" />
              Problem-solving project · Option B
            </div>
            <h1 className="mt-5 text-[44px] font-semibold leading-[1.05] tracking-tight text-ink md:text-6xl">
              Electricity Bill <span className="text-amber-deep">Calculator</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-2">
              Understand your monthly electricity bill in minutes. Calculate it slab by slab, predict what it will
              cost in the months ahead, get smart alerts and take a saving challenge.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="#calculator" size="lg">
                <Calculator size={18} />
                Open the calculator
              </ButtonLink>
              <ButtonLink href="#predictor" variant="secondary" size="lg">
                Predict your next bill
              </ButtonLink>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              <Fact value="3" label="tariff slabs" />
              <Fact value="Rs. 50" label="meter charge" />
              <Fact value="6" label="test cases" />
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="tape-frame -rotate-2">
              <img
                src={heroImg}
                alt="Ink and watercolor illustration of an analog electricity meter beside a glowing bulb"
                className="aspect-[3/2] w-full rounded-sm object-cover"
              />
              <div className="tape tape-left" aria-hidden="true" />
              <div className="tape tape-right" aria-hidden="true" />
              <div className="absolute inset-x-0 bottom-3 text-center font-mono text-xs uppercase tracking-[0.12em] text-ink-3">
                Fig. 1 — analog meter, slab tariff
              </div>
            </div>
            <div className="absolute -bottom-5 -left-2 rotate-[3deg] rounded-lg border border-line bg-paper-2 px-3 py-2 font-mono text-xs font-semibold text-ink shadow-card sm:-left-5">
              250 units → Rs. 800
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-4 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <a
              key={feature.title}
              href={feature.href}
              className="group flex gap-3 rounded-[14px] border border-line bg-paper-2 p-4 shadow-card transition duration-150 hover:-translate-y-0.5 hover:border-ink active:translate-y-0"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-ink text-amber">
                <feature.icon size={20} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold leading-snug text-ink">{feature.title}</span>
                <span className="mt-1 block text-sm leading-relaxed text-ink-2">{feature.text}</span>
                <span className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-amber-deep transition group-hover:gap-2">
                  Open <ArrowRight size={12} />
                </span>
              </span>
            </a>
          ))}
        </div>
      </Container>
    </section>
  );
}
