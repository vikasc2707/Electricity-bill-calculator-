import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { Lightbulb } from "lucide-react";
import { formatNumber, formatRs, round2 } from "../lib/billing";
import {
  APPLIANCES,
  CHALLENGE_TARGETS,
  TYPICAL_HOME,
  applianceUnits,
  cloneHome,
  summarizeChallenge,
  type ApplianceUse,
  type ApplianceState,
} from "../lib/insights";
import { cn } from "../utils/cn";
import { Segmented, Stepper } from "./controls";
import { Badge, Button, Callout, Card, Section } from "./ui";

/** Rough equivalents that turn abstract units into something easier to picture. */
const EQUIVALENTS = [
  { label: "75 W ceiling fan", watts: 75 },
  { label: "9 W LED bulb", watts: 9 },
];

export function SavingChallengeSection() {
  const [baseline, setBaseline] = useState<ApplianceState>(() => cloneHome(TYPICAL_HOME));
  const [current, setCurrent] = useState<ApplianceState>(() => cloneHome(TYPICAL_HOME));
  const [target, setTarget] = useState(10);
  const [edited, setEdited] = useState(false);

  const summary = useMemo(() => summarizeChallenge(baseline, current, target), [baseline, current, target]);

  const update = (id: string, patch: Partial<ApplianceUse>) => {
    setCurrent((prev) => ({ ...prev, [id]: { ...prev[id], ...patch } }));
    setEdited(true);
  };

  const saveBaseline = () => {
    setBaseline(cloneHome(current));
    setEdited(false);
  };

  const reset = () => {
    setBaseline(cloneHome(TYPICAL_HOME));
    setCurrent(cloneHome(TYPICAL_HOME));
    setEdited(false);
  };

  const progress = Math.min(100, target > 0 ? (summary.savedPercent / target) * 100 : 0);

  return (
    <Section
      id="saving"
      number="05"
      eyebrow="Electricity Saving Challenge"
      title="Cut your usage, appliance by appliance"
      lede="Start from a typical home, then lower the hours or quantity of each appliance. The challenge is to save a set share of your units — and to see what that is worth on the bill."
    >
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-start">
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-semibold">Your appliances</h3>
              <p className="mt-0.5 text-sm text-ink-2">
                Estimated usage:{" "}
                <span className="font-mono font-semibold tabular-nums text-ink">{formatNumber(summary.currentUnits)} units</span>{" "}
                a month
              </p>
            </div>
            <Badge tone="neutral">1 unit = 1 kWh</Badge>
          </div>

          <ul className="mt-2 divide-y divide-line">
            {APPLIANCES.map((appliance) => {
              const use = current[appliance.id] ?? { qty: 0, hours: 0 };
              const used = applianceUnits(appliance, use);
              const savedHere = round2(applianceUnits(appliance, baseline[appliance.id]) - used);
              const share = summary.currentUnits > 0 ? (used / summary.currentUnits) * 100 : 0;
              return (
                <li
                  key={appliance.id}
                  className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-5 gap-y-3 py-4 sm:grid-cols-[minmax(0,1.2fr)_96px_minmax(0,1fr)_104px]"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-ink">{appliance.name}</div>
                    <div className="font-mono text-xs text-ink-3">
                      {appliance.watts} W{appliance.note ? ` · ${appliance.note}` : ""}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:justify-center">
                    <span className="font-mono text-xs text-ink-3 sm:hidden">Qty</span>
                    <Stepper
                      value={use.qty}
                      min={0}
                      max={appliance.maxQty}
                      label={`quantity of ${appliance.name}`}
                      onChange={(qty) => update(appliance.id, { qty })}
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-ink-3">Hours per day</span>
                      <span className="font-mono text-sm font-semibold tabular-nums text-ink">{use.hours} h</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={appliance.maxHours}
                      step={0.5}
                      value={use.hours}
                      onChange={(e) => update(appliance.id, { hours: Number(e.target.value) })}
                      className="slider mt-2"
                      style={{ "--p": `${(use.hours / appliance.maxHours) * 100}%` } as CSSProperties}
                      aria-label={`${appliance.name} hours per day`}
                    />
                  </div>

                  <div className="col-span-2 text-right sm:col-span-1">
                    <div className="font-mono text-sm font-semibold tabular-nums text-ink">
                      {formatNumber(used)} <span className="font-normal text-ink-3">units</span>
                    </div>
                    <div className="font-mono text-xs text-ink-3">{share.toFixed(0)}% of usage</div>
                    {savedHere > 0 && (
                      <div className="mt-0.5 font-mono text-xs font-semibold text-teal-deep">
                        −{formatNumber(savedHere)} saved
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="max-w-md text-xs leading-relaxed text-ink-3">
              Wattages are typical values and a month is taken as 30 days. Real consumption varies by model and
              habits.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={reset}>
                Reset to typical home
              </Button>
              <Button size="sm" onClick={saveBaseline} disabled={!edited}>
                Set as my starting point
              </Button>
            </div>
          </div>
        </Card>

        <div className="space-y-4 lg:sticky lg:top-20">
          <Card className="p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="eyebrow">The challenge</div>
                <div className="mt-1 font-semibold text-ink">Cut your usage by</div>
              </div>
              <Segmented<number>
                label="Saving target"
                value={target}
                onChange={setTarget}
                options={CHALLENGE_TARGETS.map((value) => ({ value, label: `${value}%` }))}
              />
            </div>

            <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="font-display text-[40px] font-semibold leading-none tracking-tight tabular-nums text-ink">
                  {summary.savedPercent.toFixed(1)}%
                </div>
                <div className="mt-1.5 text-sm text-ink-2">of usage saved so far</div>
              </div>
              <Badge tone={summary.reached ? "teal" : "amber"}>
                {summary.reached
                  ? "Target reached"
                  : `${formatNumber(summary.remainingUnits)} units to go`}
              </Badge>
            </div>

            <div className="mt-4 h-3 overflow-hidden rounded-full bg-cream" aria-hidden="true">
              <div
                className={cn("h-full rounded-full transition-all duration-500 ease-out", summary.reached ? "bg-teal" : "bg-amber")}
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="mt-2 flex justify-between font-mono text-xs text-ink-3">
              <span>0%</span>
              <span>
                Target {target}% = {formatNumber(summary.targetUnits)} units
              </span>
            </div>

            <dl className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5">
              <Metric label="Units saved" value={formatNumber(summary.savedUnits)} unit="per month" />
              <Metric label="Money saved" value={formatRs(summary.savedRs)} unit="per month" />
              <Metric label="In a year" value={formatRs(summary.yearlyRs)} unit="if kept up" />
              <Metric label="Bill now" value={formatRs(summary.after.total)} unit={`from ${formatRs(summary.before.total)}`} />
            </dl>

            <div className="mt-6 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-paper px-3 py-3">
                <div className="font-mono text-xs text-ink-3">Starting point</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">
                  {formatNumber(summary.baselineUnits)} units
                </div>
                <div className="font-mono text-xs text-ink-2">{formatRs(summary.before.total)}</div>
              </div>
              <div className="rounded-lg bg-teal-soft/70 px-3 py-3">
                <div className="font-mono text-xs text-teal-deep">With your changes</div>
                <div className="mt-1 font-mono text-sm font-semibold tabular-nums text-ink">
                  {formatNumber(summary.currentUnits)} units
                </div>
                <div className="font-mono text-xs text-ink-2">{formatRs(summary.after.total)}</div>
              </div>
            </div>
          </Card>

          {summary.top && (
            <Callout tone="amber" icon={<Lightbulb size={18} />} title={`Biggest opportunity: ${summary.top.appliance.name}`}>
              It uses about {formatNumber(summary.top.units)} units a month, {summary.top.share.toFixed(0)}% of the
              total. One hour less per day saves {formatNumber(summary.top.perHour)} units, worth about{" "}
              {formatRs(round2(summary.top.perHour * summary.rate))} at Rs. {summary.rate} per unit.
            </Callout>
          )}

          {summary.savedUnits > 0 ? (
            <Callout tone="teal" title={`What ${formatNumber(summary.savedUnits)} saved units equal`}>
              {EQUIVALENTS.map((item, i) => (
                <span key={item.label}>
                  {i > 0 && "or "}
                  it would run a {item.label} for about{" "}
                  <span className="font-mono font-semibold">
                    {Math.round((summary.savedUnits * 1000) / item.watts).toLocaleString("en-US")}
                  </span>{" "}
                  hours
                  {i === EQUIVALENTS.length - 1 ? "." : ", "}
                </span>
              ))}
            </Callout>
          ) : (
            <Callout tone="neutral" title="How to start">
              Lower the hours per day of your biggest appliance. Every unit you save is worth Rs. {summary.rate} at
              your current slab.
            </Callout>
          )}
        </div>
      </div>
    </Section>
  );
}

function Metric({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div>
      <dt className="font-mono text-xs text-ink-3">{label}</dt>
      <dd className="mt-0.5 font-display text-2xl font-semibold leading-tight tracking-tight tabular-nums text-ink">
        {value}
      </dd>
      <dd className="text-xs text-ink-3">{unit}</dd>
    </div>
  );
}

