import type { CSSProperties } from "react";
import { useMemo } from "react";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { computeBill, parseUnits } from "../lib/billing";
import { cn } from "../utils/cn";
import { Badge, Card, Section } from "./ui";
import { SlabBar } from "./SlabBar";
import { BillReceipt } from "./BillReceipt";

const QUICK = ["50", "100", "150", "200", "250", "350", "480"];
const SLIDER_MAX = 600;

interface Props {
  name: string;
  unitsRaw: string;
  onNameChange: (value: string) => void;
  onUnitsChange: (value: string) => void;
}

function InvalidCard({ raw, message, hint }: { raw: string; message: string; hint: string }) {
  return (
    <Card className="overflow-hidden">
      <div className="flex items-center gap-2 bg-ink px-5 py-3 text-paper-2">
        <span className="h-2.5 w-2.5 rounded-full bg-brick" aria-hidden="true" />
        <span className="font-mono text-xs">Program output</span>
      </div>
      <pre className="overflow-x-auto px-5 py-5 font-mono text-sm leading-7 text-ink">
        {"Enter electricity units consumed: "}
        {raw.trim() === "" ? "(nothing)" : raw.trim()}
        {"\n"}
        <span className="font-semibold text-brick-deep">{message}</span>
      </pre>
      <div className="flex items-start gap-2 border-t border-line px-5 py-3 text-sm text-ink-2">
        <ArrowRight size={16} className="mt-0.5 shrink-0 text-amber-deep" />
        {hint}
      </div>
    </Card>
  );
}

export function CalculatorSection({ name, unitsRaw, onNameChange, onUnitsChange }: Props) {
  const parsed = useMemo(() => parseUnits(unitsRaw), [unitsRaw]);
  const error = parsed.ok ? null : parsed;
  const bill = useMemo(
    () => (parsed.ok ? computeBill(parsed.value, name.trim() || "Customer") : null),
    [parsed, name],
  );

  const sliderValue = parsed.ok ? Math.min(parsed.value, SLIDER_MAX) : 0;
  const sliderPercent = `${(sliderValue / SLIDER_MAX) * 100}%`;

  return (
    <Section
      id="calculator"
      number="02"
      eyebrow="Calculator"
      title="Compute a bill, slab by slab"
      lede="Type a customer name and the units consumed. The bill updates live — energy charge by slab, the fixed meter charge, a surcharge on heavy use, a discount for light use, and a consumption label."
      className="border-y border-line bg-paper-2/60"
    >
      <div className="grid gap-8 lg:grid-cols-[1fr_0.95fr] lg:items-start">
        <div className="space-y-6">
          <Card className="p-6">
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="label">Customer name</span>
                <input
                  className="field"
                  value={name}
                  onChange={(e) => onNameChange(e.target.value)}
                  placeholder="e.g. Ravi"
                  autoComplete="off"
                />
              </label>
              <label className="block">
                <span className="label">Units consumed</span>
                <input
                  className={cn("field field-mono", !parsed.ok && "is-invalid")}
                  value={unitsRaw}
                  onChange={(e) => onUnitsChange(e.target.value)}
                  inputMode="decimal"
                  placeholder="e.g. 250"
                  aria-invalid={!parsed.ok}
                  autoComplete="off"
                />
              </label>
            </div>

            {!parsed.ok && (
              <div className="anim-fade-up mt-4 flex items-start gap-2.5 rounded-lg border border-brick/30 bg-brick-soft/60 px-3.5 py-2.5 text-sm text-brick-deep">
                <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                <div>
                  <div className="font-mono font-semibold">{parsed.message}</div>
                  <div className="mt-0.5 opacity-80">{parsed.hint}</div>
                </div>
              </div>
            )}

            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <span className="label mb-0">Drag to explore</span>
                <span className="font-mono text-xs text-ink-3">0 – {SLIDER_MAX} units</span>
              </div>
              <input
                type="range"
                min={0}
                max={SLIDER_MAX}
                step={1}
                value={sliderValue}
                onChange={(e) => onUnitsChange(e.target.value)}
                className="slider"
                style={{ "--p": sliderPercent } as CSSProperties}
                aria-label="Units consumed"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {QUICK.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onUnitsChange(q)}
                    className={cn("chip", unitsRaw.trim() === q && "chip-active")}
                  >
                    {q} units
                  </button>
                ))}
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">Slab breakdown</h3>
              <Badge tone="neutral">Rs. 2 · 3 · 5 per unit</Badge>
            </div>
            <SlabBar units={bill ? bill.units : 0} lines={bill ? bill.lines : []} />
          </Card>
        </div>

        <div className="lg:sticky lg:top-20">
          {error ? (
            <InvalidCard raw={unitsRaw} message={error.message} hint={error.hint} />
          ) : bill ? (
            <BillReceipt bill={bill} />
          ) : null}
        </div>
      </div>
    </Section>
  );
}
