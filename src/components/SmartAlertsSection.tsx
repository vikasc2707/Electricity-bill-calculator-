import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { LucideIcon } from "lucide-react";
import { AlertTriangle, CircleCheck, Info, Lightbulb } from "lucide-react";
import { computeBill, formatNumber, formatRs, parseUnits } from "../lib/billing";
import { ALERT_META, buildAlerts, maxUnitsForBudget, type AlertLevel } from "../lib/insights";
import { cn } from "../utils/cn";
import { Badge, Card, Section } from "./ui";
import type { BadgeTone } from "./ui";

const BUDGET_MIN = 100;
const BUDGET_MAX = 3000;
const BUDGET_STEP = 50;
const PREVIEW = ["30", "190", "250", "320"];
const LEVELS: AlertLevel[] = ["alert", "warning", "good", "info"];

const LEVEL_ICON: Record<AlertLevel, LucideIcon> = {
  alert: AlertTriangle,
  warning: Lightbulb,
  good: CircleCheck,
  info: Info,
};

const LEVEL_STYLE: Record<AlertLevel, string> = {
  alert: "bg-brick-soft text-brick-deep",
  warning: "bg-amber-soft text-amber-deep",
  good: "bg-teal-soft text-teal-deep",
  info: "bg-cream text-ink-2",
};

interface Props {
  unitsRaw: string;
  onUnitsChange: (value: string) => void;
}

export function SmartAlertsSection({ unitsRaw, onUnitsChange }: Props) {
  const [budget, setBudget] = useState(1000);

  const parsed = useMemo(() => parseUnits(unitsRaw), [unitsRaw]);
  const bill = useMemo(() => (parsed.ok ? computeBill(parsed.value) : null), [parsed]);
  const alerts = useMemo(() => (bill ? buildAlerts(bill, budget) : []), [bill, budget]);
  const maxUnits = useMemo(() => maxUnitsForBudget(budget), [budget]);
  const counts = useMemo(() => {
    const result: Record<AlertLevel, number> = { alert: 0, warning: 0, good: 0, info: 0 };
    alerts.forEach((alert) => {
      result[alert.level] += 1;
    });
    return result;
  }, [alerts]);

  const total = bill ? bill.total : 0;
  const ratio = budget > 0 ? total / budget : 0;
  const over = bill !== null && total > budget;
  const tight = bill !== null && !over && budget - total <= budget * 0.1;

  const statusTone: BadgeTone = bill === null ? "neutral" : over ? "brick" : tight ? "amber" : "teal";
  const statusLabel =
    bill === null ? "Waiting for usage" : over ? "Over budget" : tight ? "Nearly at budget" : "Within budget";
  const barColor = bill === null ? "bg-line-strong" : over ? "bg-brick" : tight ? "bg-amber" : "bg-teal";

  return (
    <Section
      id="alerts"
      number="04"
      eyebrow="Smart Bill Alerts"
      title="Know before the bill becomes a problem"
      lede="Set a monthly budget and the project checks your bill against it. It also watches the slab boundaries, the surcharge and the discount, and explains what each one means for you."
      className="border-y border-line bg-paper-2/60"
    >
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <div className="space-y-6">
          <Card className="p-5 sm:p-6">
            <div className="flex items-baseline justify-between gap-3">
              <span className="label mb-0">Monthly budget</span>
              <span className="font-display text-2xl font-semibold tabular-nums text-ink">{formatRs(budget)}</span>
            </div>
            <input
              type="range"
              min={BUDGET_MIN}
              max={BUDGET_MAX}
              step={BUDGET_STEP}
              value={budget}
              onChange={(e) => setBudget(Number(e.target.value))}
              className="slider mt-4"
              style={{ "--p": `${((budget - BUDGET_MIN) / (BUDGET_MAX - BUDGET_MIN)) * 100}%` } as CSSProperties}
              aria-label="Monthly budget in rupees"
            />
            <div className="mt-2 flex justify-between font-mono text-xs text-ink-3">
              <span>Rs. 100</span>
              <span>Rs. 3,000</span>
            </div>

            <div className="mt-6 border-t border-dashed border-line-strong/70 pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone={statusTone}>{statusLabel}</Badge>
                <span className="font-mono text-xs text-ink-3">{Math.round(Math.min(100, ratio * 100))}% of budget used</span>
              </div>
              <div className="mt-3 h-3 overflow-hidden rounded-full bg-cream" aria-hidden="true">
                <div
                  className={cn("h-full rounded-full transition-all duration-500 ease-out", barColor)}
                  style={{ width: `${Math.min(100, ratio * 100)}%` }}
                />
              </div>

              {bill && (
                <dl className="mt-5 grid grid-cols-3 gap-3">
                  <Figure label="Your bill" value={formatRs(bill.total)} strong />
                  <Figure label="Budget" value={formatRs(budget)} />
                  <Figure
                    label={over ? "Over by" : "Left"}
                    value={formatRs(Math.abs(budget - bill.total))}
                    tone={over ? "brick" : tight ? "amber" : "teal"}
                  />
                </dl>
              )}

              {bill && over && (
                <p className="anim-fade-up mt-4 rounded-lg bg-brick-soft/70 px-3.5 py-2.5 text-sm leading-relaxed text-brick-deep">
                  Using {formatNumber(maxUnits)} units or less brings this bill back within your budget — that is{" "}
                  {formatNumber(Math.ceil(bill.units - maxUnits))} fewer units.
                </p>
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <label className="block">
              <span className="label">Current monthly usage</span>
              <input
                className={cn("field field-mono", !parsed.ok && "is-invalid")}
                value={unitsRaw}
                onChange={(e) => onUnitsChange(e.target.value)}
                inputMode="decimal"
                autoComplete="off"
                aria-invalid={!parsed.ok}
              />
            </label>
            {!parsed.ok && <p className="mt-2 text-sm text-brick-deep">{parsed.message}</p>}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="mr-1 font-mono text-xs text-ink-3">Preview with</span>
              {PREVIEW.map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onUnitsChange(value)}
                  className={cn("chip", unitsRaw.trim() === value && "chip-active")}
                >
                  {value} units
                </button>
              ))}
            </div>
          </Card>
        </div>

        <Card className="overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
            <span className="font-mono text-xs font-semibold text-ink">Alert centre</span>
            <div className="flex flex-wrap gap-1.5">
              {LEVELS.map((level) => (
                <Badge key={level} tone={ALERT_META[level].tone}>
                  {counts[level]} {ALERT_META[level].label.toLowerCase()}
                </Badge>
              ))}
            </div>
          </div>

          {alerts.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-ink-3">
              Enter a valid usage to check your bill against the budget.
            </p>
          ) : (
            <ul className="divide-y divide-line">
              {alerts.map((alert) => {
                const Icon = LEVEL_ICON[alert.level];
                return (
                  <li key={alert.id} className="flex gap-4 px-5 py-4">
                    <span className={cn("mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg", LEVEL_STYLE[alert.level])}>
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-ink">{alert.title}</span>
                        <Badge tone={ALERT_META[alert.level].tone}>{ALERT_META[alert.level].label}</Badge>
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-ink-2">{alert.message}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </Section>
  );
}

function Figure({
  label,
  value,
  tone,
  strong,
}: {
  label: string;
  value: string;
  tone?: BadgeTone;
  strong?: boolean;
}) {
  const toneText: Record<BadgeTone, string> = {
    teal: "text-teal-deep",
    amber: "text-amber-deep",
    brick: "text-brick-deep",
    neutral: "text-ink",
    ink: "text-ink",
  };
  return (
    <div>
      <dt className="font-mono text-xs text-ink-3">{label}</dt>
      <dd className={cn("mt-0.5 font-mono tabular-nums", strong ? "font-semibold text-ink" : "text-ink-2", tone && toneText[tone])}>
        {value}
      </dd>
    </div>
  );
}
