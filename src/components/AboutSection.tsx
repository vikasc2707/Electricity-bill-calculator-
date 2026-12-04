import type { LucideIcon } from "lucide-react";
import { AlertTriangle, Calculator, FlaskConical, Lightbulb, Puzzle, Route } from "lucide-react";
import { Card, Section } from "./ui";

const FEATURES: { icon: LucideIcon; title: string; text: string; href: string }[] = [
  {
    icon: Calculator,
    title: "Slab bill calculator",
    text: "Energy charge for each slab, plus the meter charge, surcharge and discount.",
    href: "#calculator",
  },
  {
    icon: Route,
    title: "Future bill predictor",
    text: "Bills for the next 3, 6 or 12 months based on a monthly usage trend.",
    href: "#predictor",
  },
  {
    icon: AlertTriangle,
    title: "Smart bill alerts",
    text: "Budget, slab, surcharge and discount warnings as usage changes.",
    href: "#alerts",
  },
  {
    icon: Lightbulb,
    title: "Electricity saving challenge",
    text: "Find savings appliance by appliance and track a reduction target.",
    href: "#saving",
  },
  {
    icon: FlaskConical,
    title: "Test cases",
    text: "Six checks, including the boundary values where the slab rate changes.",
    href: "#tests",
  },
  {
    icon: Puzzle,
    title: "Key concepts",
    text: "The four thinking skills used to plan and build the project.",
    href: "#concepts",
  },
];

const STEPS = [
  "Enter the units consumed. Negative or non-numeric values are rejected with a message.",
  "Split the units into slabs and multiply each part by its rate: Rs. 2, Rs. 3 or Rs. 5.",
  "Add the fixed meter charge of Rs. 50, a 5% surcharge if the energy charge is above Rs. 1,000, and a 2% discount if usage is below 50 units.",
  "Show the total, then reuse it for the forecast, the alerts and the saving challenge.",
];

const DETAILS: [string, string][] = [
  ["Project", "Electricity Bill Calculator (Option B)"],
  ["Type", "Problem-solving web application"],
  ["Built with", "React 19, TypeScript, Vite, Tailwind CSS 4"],
  ["Presentation", "Six-slide deck with PowerPoint export (pptxgenjs)"],
  ["Runs in", "Any modern browser — no server, login or internet needed"],
  ["Your data", "Stays on this device"],
];

const ASSUMPTIONS = [
  "Tariff: Rs. 2 per unit up to 100, Rs. 3 for 101–200 and Rs. 5 above 200, plus a Rs. 50 meter charge.",
  "One unit is one kilowatt-hour (kWh).",
  "Forecasts assume usage changes by the same percentage every month.",
  "Appliance wattages are typical values; real consumption varies by model and habits.",
  "Results are estimates for learning and planning, not an official electricity bill.",
];

export function AboutSection() {
  return (
    <Section
      id="about"
      number="08"
      eyebrow="About the Project"
      title="What this project does and how it works"
      lede="A short overview of the Electricity Bill Calculator: its purpose, its features, the rules behind the bill and the assumptions it makes."
      className="border-y border-line bg-paper-2/60"
    >
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="eyebrow">Overview</div>
            <h3 className="mt-2 text-2xl font-semibold tracking-tight">
              Helping a household understand and lower its electricity bill
            </h3>
            <p className="mt-3 leading-relaxed text-ink-2">
              The Electricity Bill Calculator is a web application for domestic customers billed under a slab
              tariff. It works out a monthly bill from the units consumed, then goes one step further: it forecasts
              what the bill will be in the months ahead, points out anything that needs attention and helps plan
              real savings.
            </p>
            <p className="mt-3 leading-relaxed text-ink-2">
              The project was built as a problem-solving exercise. The bill logic was planned step by step before
              it was implemented, and it is verified with a set of test cases that include the boundary values
              where the slab rate changes.
            </p>
          </Card>

          <div>
            <div className="eyebrow mb-3">Features</div>
            <div className="grid gap-4 sm:grid-cols-2">
              {FEATURES.map((feature) => (
                <a
                  key={feature.title}
                  href={feature.href}
                  className="group flex gap-3 rounded-[14px] border border-line bg-paper-2 p-4 shadow-card transition duration-150 hover:-translate-y-0.5 hover:border-ink active:translate-y-0"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-amber-soft text-amber-deep">
                    <feature.icon size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 font-semibold text-ink group-hover:underline">
                      {feature.title}
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-ink-2">{feature.text}</span>
                  </span>
                </a>
              ))}
            </div>
          </div>

          <Card className="p-6">
            <div className="eyebrow">How the bill is calculated</div>
            <ol className="mt-4 space-y-4">
              {STEPS.map((step, i) => (
                <li key={i} className="flex gap-4">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink font-mono text-xs font-semibold text-paper-2">
                    {i + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-ink-2">{step}</p>
                </li>
              ))}
            </ol>
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-20">
          <Card className="overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <div className="eyebrow">Project details</div>
            </div>
            <dl className="divide-y divide-line">
              {DETAILS.map(([term, value]) => (
                <div key={term} className="grid grid-cols-[104px_minmax(0,1fr)] gap-3 px-5 py-3">
                  <dt className="font-mono text-xs leading-6 text-ink-3">{term}</dt>
                  <dd className="text-sm leading-6 text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card className="p-5">
            <div className="eyebrow">Assumptions and limits</div>
            <ul className="mt-3 space-y-3">
              {ASSUMPTIONS.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                  <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </Section>
  );
}
