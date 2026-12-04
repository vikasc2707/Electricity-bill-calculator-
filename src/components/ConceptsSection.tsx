import type { LucideIcon } from "lucide-react";
import { ArrowRight, Filter, Puzzle, Repeat, Route } from "lucide-react";
import { cn } from "../utils/cn";
import { Card, Section } from "./ui";

/** How the four skills were applied, in order, in this project. */
const PIPELINE = ["Problem", "Decompose", "Find patterns", "Abstract", "Plan the steps", "Working calculator"];

const CONCEPTS: { title: string; definition: string; example: string; icon: LucideIcon }[] = [
  {
    title: "Problem decomposition",
    icon: Puzzle,
    definition: "Divide a large problem into smaller tasks: input, validation, calculation, and output.",
    example:
      "Reading the units, checking that they are valid, applying the slab formulas and showing the bill are four small tasks — each one is easy to build and test on its own.",
  },
  {
    title: "Pattern recognition",
    icon: Repeat,
    definition: "Identify repeated rules: each slab uses units multiplied by a rate.",
    example:
      "Every slab line on the bill has the same shape, units in slab × rate. Only the rate and the limit change, which is why the three calculations look alike.",
  },
  {
    title: "Abstraction",
    icon: Filter,
    definition: "Keep only relevant information: name, units, rates, and charges.",
    example:
      "The customer's address, payment history and due date are left out. The project needs the name, the units, three rates and one meter charge — nothing else.",
  },
  {
    title: "Algorithmic thinking",
    icon: Route,
    definition: "Arrange logical steps to solve the problem.",
    example:
      "Check the input before calculating, test the slabs from lowest to highest so each rule needs a single comparison, and only then show the bill.",
  },
];

export function ConceptsSection() {
  return (
    <Section
      id="concepts"
      number="07"
      eyebrow="Key concepts"
      title="Four thinking skills behind the project"
      lede="The bill is only the example. The method behind it works for any program: break the problem down, spot what repeats, strip away what does not matter, then arrange the steps."
    >
      <Card className="mb-6 flex flex-wrap items-center gap-x-2 gap-y-3 px-5 py-4">
        {PIPELINE.map((stage, i) => (
          <span key={stage} className="flex items-center gap-2">
            <span
              className={cn(
                "rounded-md px-2.5 py-1 font-mono text-xs",
                i === 0 || i === PIPELINE.length - 1
                  ? "bg-ink font-semibold text-paper-2"
                  : "border border-line bg-paper-2 text-ink-2",
              )}
            >
              {stage}
            </span>
            {i < PIPELINE.length - 1 && <ArrowRight size={14} className="text-amber-deep" aria-hidden="true" />}
          </span>
        ))}
      </Card>

      <div className="grid gap-5 md:grid-cols-2">
        {CONCEPTS.map((concept, i) => (
          <Card key={concept.title} className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-amber-soft text-amber-deep">
                <concept.icon size={20} />
              </span>
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-ink-3">Skill {i + 1}</div>
                <h3 className="text-xl font-semibold tracking-tight">{concept.title}</h3>
              </div>
            </div>
            <p className="mt-4 leading-relaxed text-ink">{concept.definition}</p>
            <div className="mt-4 rounded-lg bg-paper px-4 py-3 text-sm leading-relaxed text-ink-2">
              <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-deep">
                In this project
              </span>
              <p className="mt-1">{concept.example}</p>
            </div>
          </Card>
        ))}
      </div>
    </Section>
  );
}
