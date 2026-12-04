import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";
import { BAND_LABEL, formatNumber, formatRs, parseUnits, round2, type Band } from "../lib/billing";
import { FORECAST_PERIODS, forecastBills, niceMax, type ForecastPoint } from "../lib/insights";
import { cn } from "../utils/cn";
import { BulletList, Segmented, Stat } from "./controls";
import { Badge, Button, Card, Section } from "./ui";

const CHANGE_MIN = -20;
const CHANGE_MAX = 20;
const TICKS = [0, 0.25, 0.5, 0.75, 1];
const TRACK = "var(--color-cream)";
const STRIPES = "repeating-linear-gradient(135deg, #1C2530 0 4px, #E2A23B 4px 8px)";
const BAND_FILL: Record<Band, string> = { low: "bg-teal", moderate: "bg-amber", high: "bg-brick" };

const signedRs = (value: number) => `${value >= 0 ? "+" : "−"}Rs. ${formatNumber(Math.abs(value))}`;
const signedPercent = (value: number) => `${value >= 0 ? "+" : "−"}${Math.abs(value).toFixed(0)}%`;

function buildInsights(points: ForecastPoint[], change: number, months: number): string[] {
  const now = points[0];
  const last = points[points.length - 1];
  const out: string[] = [];
  if (!now || !last) return out;

  if (change === 0) {
    out.push(
      `Usage stays at ${formatNumber(now.units)} units, so the bill stays at ${formatRs(now.bill.total)} every month.`,
    );
  } else {
    const rising = change > 0;
    out.push(
      `At ${rising ? "+" : "−"}${Math.abs(change)}% a month, usage ${rising ? "rises" : "falls"} from ${formatNumber(now.units)} to ${formatNumber(last.units)} units and the bill moves from ${formatRs(now.bill.total)} to ${formatRs(last.bill.total)}.`,
    );
  }

  if (now.bill.surcharge > 0) {
    out.push("The 5% surcharge already applies, so every extra unit also costs more.");
  } else {
    const hit = points.slice(1).find((p) => p.bill.surcharge > 0);
    out.push(
      hit
        ? `The 5% surcharge begins in ${hit.label} (month ${hit.index}), when the energy charge passes Rs. 1,000.`
        : `The 5% surcharge is not reached within ${months} months.`,
    );
  }

  const switched = points.slice(1).find((p, i) => p.bill.band !== points[i].bill.band);
  if (switched) {
    out.push(
      `Consumption moves from ${BAND_LABEL[points[switched.index - 1].bill.band]} to ${BAND_LABEL[switched.bill.band]} in ${switched.label}.`,
    );
  }

  return out;
}

function ForecastPanels({ points, change, months }: { points: ForecastPoint[]; change: number; months: number }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const [tableOpen, setTableOpen] = useState(false);

  const now = points[0];
  const future = points.slice(1);
  const next = future[0];
  const last = points[points.length - 1];
  const focusIndex = Math.min(Math.max(hovered ?? months, 0), months);
  const focus = points[focusIndex] ?? now;

  const yMax = niceMax(Math.max(1, ...points.map((p) => p.bill.total)) * 1.05);
  const totalSpend = round2(future.reduce((sum, p) => sum + p.bill.total, 0));
  const vsFlat = round2(totalSpend - now.bill.total * months);
  const nextDiff = round2(next.bill.total - now.bill.total);
  const lastDiff = round2(last.bill.total - now.bill.total);
  const insights = buildInsights(points, change, months);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
      <Card className="p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">{focus.index === 0 ? "This month" : `Month +${focus.index}`}</div>
            <div className="mt-1 text-lg font-semibold text-ink">
              {focus.index === 0 ? "Now" : `${focus.label} ${focus.year}`}
              <span className="font-normal text-ink-2"> · {formatNumber(focus.units)} units</span>
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-[32px] font-semibold leading-none tracking-tight tabular-nums text-ink">
              {formatRs(focus.bill.total)}
            </div>
            <div className="mt-1.5 font-mono text-xs text-ink-3">
              Energy {formatRs(focus.bill.energyCharge)} · Meter Rs. {focus.bill.meterCharge}
              {focus.bill.surcharge > 0 ? ` · Surcharge ${formatRs(focus.bill.surcharge)}` : ""}
            </div>
          </div>
        </div>

        {/* Column chart */}
        <div className="mt-6" onMouseLeave={() => setHovered(null)}>
          <div className="relative pl-14 pt-7 sm:pl-16">
            <div className="relative h-56">
              {TICKS.map((tick) => (
                <div
                  key={tick}
                  className="absolute inset-x-0 border-t border-dashed border-line-strong/70"
                  style={{ bottom: `${tick * 100}%` }}
                  aria-hidden="true"
                >
                  <span className="absolute -left-14 -top-2.5 w-10 text-right font-mono text-xs tabular-nums text-ink-3 sm:-left-16 sm:w-12">
                    {formatNumber(yMax * tick)}
                  </span>
                </div>
              ))}

              <div className="absolute inset-0 flex items-end gap-1 px-1 sm:gap-3">
                {points.map((point, i) => {
                  const isActive = i === focusIndex;
                  return (
                    <button
                      key={point.index}
                      type="button"
                      onMouseEnter={() => setHovered(i)}
                      onFocus={() => setHovered(i)}
                      onClick={() => setHovered(i)}
                      aria-label={`${point.index === 0 ? "Now" : point.label}: ${formatNumber(point.units)} units, ${formatRs(point.bill.total)}`}
                      className="relative flex h-full min-w-0 flex-1 cursor-pointer flex-col justify-end px-0.5"
                    >
                      <span
                        className="relative block w-full"
                        style={{ height: `${Math.max(2, (point.bill.total / yMax) * 100)}%` }}
                      >
                        <span
                          className={cn(
                            "pointer-events-none absolute inset-x-0 -top-6 text-center font-mono text-xs tabular-nums",
                            months > 6 && "hidden sm:block",
                            isActive ? "font-semibold text-ink" : "text-ink-3",
                          )}
                        >
                          {formatNumber(point.bill.total)}
                        </span>
                        <span
                          className="flex h-full w-full flex-col-reverse overflow-hidden rounded-t-[6px] transition-opacity duration-150"
                          style={{ opacity: isActive ? 1 : 0.6 }}
                        >
                        <span className="w-full bg-ink" style={{ flex: `${point.bill.meterCharge} 1 0` }} />
                        <span className={cn("w-full", BAND_FILL[point.bill.band])} style={{ flex: `${point.bill.energyCharge} 1 0` }} />
                        {point.bill.surcharge > 0 && (
                            <span className="w-full" style={{ flex: `${point.bill.surcharge} 1 0`, backgroundImage: STRIPES }} />
                          )}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-2 flex gap-1 px-1 sm:gap-3">
              {points.map((point) => (
                <span
                  key={point.index}
                  className={cn(
                    "min-w-0 flex-1 truncate text-center font-mono text-xs",
                    point.index === focusIndex ? "font-semibold text-ink" : "text-ink-3",
                  )}
                >
                  {point.label}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink-2">
          <span className="flex items-center gap-2">
            <span className="flex gap-0.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-sm bg-teal" />
              <span className="h-2.5 w-2.5 rounded-sm bg-amber" />
              <span className="h-2.5 w-2.5 rounded-sm bg-brick" />
            </span>
            Energy charge, by consumption band
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm bg-ink" aria-hidden="true" />
            Meter charge Rs. 50
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundImage: STRIPES }} aria-hidden="true" />
            Surcharge 5%
          </span>
        </div>

        <div className="mt-5 border-t border-line pt-4">
          <Button variant="ghost" size="sm" onClick={() => setTableOpen((open) => !open)} aria-expanded={tableOpen}>
            {tableOpen ? "Hide monthly breakdown" : "Show monthly breakdown"}
            <ChevronDown size={14} className={cn("transition-transform duration-200", tableOpen && "rotate-180")} />
          </Button>

          {tableOpen && (
            <div className="anim-fade-up mt-3 overflow-x-auto rounded-lg border border-line">
              <table className="w-full min-w-[600px] text-sm">
                <thead>
                  <tr className="bg-cream/50 text-left font-mono text-xs uppercase tracking-wider text-ink-3">
                    <th className="px-3 py-2 font-semibold">Month</th>
                    <th className="px-3 py-2 font-semibold">Units</th>
                    <th className="px-3 py-2 font-semibold">Energy charge</th>
                    <th className="px-3 py-2 font-semibold">Meter charge</th>
                    <th className="px-3 py-2 font-semibold">Surcharge</th>
                    <th className="px-3 py-2 text-right font-semibold">Total bill</th>
                  </tr>
                </thead>
                <tbody>
                  {future.map((point) => (
                    <tr key={point.index} className="border-t border-line">
                      <td className="px-3 py-2 font-medium text-ink">
                        {point.label} {point.year}
                      </td>
                      <td className="px-3 py-2 font-mono tabular-nums text-ink-2">{formatNumber(point.units)}</td>
                      <td className="px-3 py-2 font-mono tabular-nums text-ink-2">{formatRs(point.bill.energyCharge)}</td>
                      <td className="px-3 py-2 font-mono tabular-nums text-ink-2">{formatRs(point.bill.meterCharge)}</td>
                      <td className="px-3 py-2 font-mono tabular-nums text-ink-2">
                        {point.bill.surcharge > 0 ? formatRs(point.bill.surcharge) : "—"}
                      </td>
                      <td className="px-3 py-2 text-right font-mono font-semibold tabular-nums text-ink">
                        {formatRs(point.bill.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <Stat
            label="Next month"
            value={formatRs(next.bill.total)}
            sub={`${signedRs(nextDiff)} vs today`}
            tone={nextDiff > 0 ? "brick" : nextDiff < 0 ? "teal" : "neutral"}
          />
          <Stat
            label={`After ${months} months`}
            value={formatRs(last.bill.total)}
            sub={`${signedPercent((lastDiff / (now.bill.total || 1)) * 100)} vs today`}
            tone={lastDiff > 0 ? "brick" : lastDiff < 0 ? "teal" : "neutral"}
          />
          <Stat
            label={`Total for ${months} months`}
            value={formatRs(totalSpend)}
            sub={
              vsFlat > 0
                ? `${formatRs(vsFlat)} more than steady usage`
                : vsFlat < 0
                  ? `${formatRs(Math.abs(vsFlat))} saved vs steady usage`
                  : "Same as steady usage"
            }
            tone={vsFlat > 0 ? "brick" : vsFlat < 0 ? "teal" : "neutral"}
          />
        </div>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="eyebrow">What this means</div>
            <Badge tone="neutral">
              {change > 0 ? "Rising" : change < 0 ? "Falling" : "Steady"} usage
            </Badge>
          </div>
          <BulletList items={insights} />
          <p className="mt-4 border-t border-line pt-3 text-xs leading-relaxed text-ink-3">
            Estimate only. The forecast assumes usage changes by the same percentage every month; real bills depend
            on actual consumption.
          </p>
        </Card>
      </div>
    </div>
  );
}

interface Props {
  unitsRaw: string;
  onUnitsChange: (value: string) => void;
}

export function FutureBillSection({ unitsRaw, onUnitsChange }: Props) {
  const [change, setChange] = useState(5);
  const [months, setMonths] = useState(6);

  const parsed = useMemo(() => parseUnits(unitsRaw), [unitsRaw]);
  const points = useMemo(
    () => (parsed.ok ? forecastBills(parsed.value, change / 100, months) : []),
    [parsed, change, months],
  );

  // Fill the slider track from the centre so rises and falls look different.
  const span = CHANGE_MAX - CHANGE_MIN;
  const position = ((change - CHANGE_MIN) / span) * 100;
  const middle = ((0 - CHANGE_MIN) / span) * 100;
  const from = Math.min(middle, position);
  const to = Math.max(middle, position);

  return (
    <Section
      id="predictor"
      number="03"
      eyebrow="Future Bill Predictor"
      title="See where your bill is heading"
      lede="Set the trend you expect in your usage and look 3, 6 or 12 months ahead. Every future bill is calculated with the same slab rates as today's bill."
    >
      <Card className="p-5 sm:p-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-[0.8fr_1.4fr_auto] lg:items-end">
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
            <span className="mt-1.5 block text-xs text-ink-3">Same value as the calculator — change it in either place.</span>
          </label>

          <div>
            <div className="mb-3 flex items-center justify-between gap-3">
              <span className="label mb-0">Expected monthly change</span>
              <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                {change > 0 ? "+" : change < 0 ? "−" : ""}
                {Math.abs(change)}% per month
              </span>
            </div>
            <input
              type="range"
              min={CHANGE_MIN}
              max={CHANGE_MAX}
              step={1}
              value={change}
              onChange={(e) => setChange(Number(e.target.value))}
              className="slider"
              style={{
                background: `linear-gradient(90deg, ${TRACK} 0% ${from}%, var(--color-amber) ${from}% ${to}%, ${TRACK} ${to}% 100%)`,
              }}
              aria-label="Expected monthly change in usage"
            />
            <div className="mt-2 flex justify-between font-mono text-xs text-ink-3">
              <span>−20% saving</span>
              <span>No change</span>
              <span>+20% more</span>
            </div>
          </div>

          <div>
            <span className="label">Predict for the next</span>
            <Segmented<number>
              label="Forecast period"
              value={months}
              onChange={setMonths}
              options={FORECAST_PERIODS.map((period) => ({ value: period, label: `${period} months` }))}
            />
          </div>
        </div>
      </Card>

      <div className="mt-6">
        {parsed.ok && points.length > 1 ? (
          <ForecastPanels points={points} change={change} months={months} />
        ) : (
          <Card className="p-6">
            <h3 className="text-lg font-semibold">Enter a valid usage to see the forecast</h3>
            <p className="mt-1 text-sm leading-relaxed text-ink-2">
              {parsed.ok ? "" : `${parsed.message} `}
              Type a number of units above, for example 250.
            </p>
          </Card>
        )}
      </div>
    </Section>
  );
}
