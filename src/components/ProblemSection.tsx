import { METER_CHARGE, SLABS, type Tone } from "../lib/billing";
import { cn } from "../utils/cn";
import { Card, Section, TONE_DOT, TONE_TEXT } from "./ui";

const REQUIREMENTS = [
  "Read the customer's name and the units consumed.",
  "Reject negative units with the message “Invalid input: units cannot be negative”.",
  "Apply the slab formula that matches the units consumed.",
  "Add the fixed meter charge, then display name, units, energy charge, meter charge and total bill.",
];

const SCOPE = [
  { title: "Inputs", items: ["Customer name", "Units consumed"] },
  { title: "Rules", items: ["Slab rates 2 · 3 · 5", "Meter charge Rs. 50", "Units must be 0 or more"] },
  { title: "Output", items: ["Energy charge", "Meter charge", "Total bill"] },
];

const TONE_SOFT: Record<Tone, string> = {
  teal: "bg-teal-soft",
  amber: "bg-amber-soft",
  brick: "bg-brick-soft",
};

const EXAMPLE: { label: string; amount: number; tone: Tone }[] = [
  { label: "First 100 × 2", amount: 200, tone: "teal" },
  { label: "Next 100 × 3", amount: 300, tone: "amber" },
  { label: "Last 50 × 5", amount: 250, tone: "brick" },
];

export function ProblemSection() {
  return (
    <Section
      id="problem"
      number="01"
      eyebrow="The problem"
      title="Bill a customer with a slab tariff"
      lede="An electricity board charges domestic customers in slabs: the more you use, the more each extra unit costs. The program must read the customer's details, check the input, apply the right formula and print a clear bill."
    >
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="text-lg font-semibold">Problem statement</h3>
            <p className="mt-3 leading-relaxed text-ink-2">
              The first 100 units cost Rs. 2 each, the next 100 units (101 – 200) cost Rs. 3 each, and
              every unit above 200 costs Rs. 5 each. Every customer also pays a fixed meter charge of
              Rs. {METER_CHARGE}. Write a program that reads a customer's name and the units consumed,
              rejects invalid input, calculates the charges and prints a bill.
            </p>
            <ol className="mt-5 space-y-3">
              {REQUIREMENTS.map((text, i) => (
                <li key={i} className="flex gap-3 text-sm leading-relaxed text-ink-2">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-ink font-mono text-[11px] font-semibold text-paper-2">
                    {i + 1}
                  </span>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </Card>

          <div className="grid gap-4 sm:grid-cols-3">
            {SCOPE.map((group) => (
              <Card key={group.title} className="p-4">
                <div className="eyebrow">{group.title}</div>
                <ul className="mt-2 space-y-1 text-sm text-ink-2">
                  {group.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-amber" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>

        <Card className="h-fit overflow-hidden">
          <div className="border-b border-line px-6 py-4">
            <div className="eyebrow">Tariff card</div>
            <div className="mt-1 text-sm text-ink-2">Rates per unit (kWh) · domestic connection</div>
          </div>
          <table className="w-full text-sm">
            <thead>
              <tr className="font-mono text-[11px] uppercase tracking-wider text-ink-3">
                <th className="px-6 py-2.5 text-left font-semibold">Slab</th>
                <th className="py-2.5 text-left font-semibold">Units</th>
                <th className="px-6 py-2.5 text-right font-semibold">Rate</th>
              </tr>
            </thead>
            <tbody>
              {SLABS.map((slab) => (
                <tr key={slab.id} className="border-t border-line">
                  <td className="px-6 py-3.5">
                    <span className="flex items-center gap-2.5 font-medium text-ink">
                      <span className={cn("h-2.5 w-2.5 rounded-full", TONE_DOT[slab.tone])} />
                      {slab.name}
                    </span>
                  </td>
                  <td className="py-3.5 font-mono text-ink-2">{slab.range}</td>
                  <td className="px-6 py-3.5 text-right font-mono font-semibold tabular-nums text-ink">
                    Rs. {slab.rate}
                  </td>
                </tr>
              ))}
              <tr className="border-t border-line bg-cream/40">
                <td className="px-6 py-3.5 font-medium text-ink" colSpan={2}>
                  Fixed meter charge
                </td>
                <td className="px-6 py-3.5 text-right font-mono font-semibold tabular-nums text-ink">
                  Rs. {METER_CHARGE}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="border-t border-line bg-paper/70 px-6 py-4">
            <div className="eyebrow">Worked example · 250 units</div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center">
              {EXAMPLE.map((tile) => (
                <div
                  key={tile.label}
                  className={cn("rounded-lg px-2 py-2 font-mono text-xs", TONE_SOFT[tile.tone], TONE_TEXT[tile.tone])}
                >
                  <div>{tile.label}</div>
                  <div className="mt-0.5 text-sm font-semibold tabular-nums">Rs. {tile.amount}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-sm">
              <span className="text-ink-2">200 + 300 + 250 + 50</span>
              <span className="rounded-md bg-ink px-2 py-1 font-semibold text-paper-2">Rs. 800</span>
            </div>
          </div>
        </Card>
      </div>
    </Section>
  );
}
