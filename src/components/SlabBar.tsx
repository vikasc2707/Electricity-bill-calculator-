import { SLABS, formatNumber, formatRs, nextRate, type SlabLine } from "../lib/billing";
import { cn } from "../utils/cn";
import { TONE_BAND, TONE_DOT, TONE_FILL } from "./ui";

const TICKS = [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000];

export function SlabBar({ units, lines }: { units: number; lines: SlabLine[] }) {
  const axisMax = Math.max(300, Math.ceil((units + 40) / 100) * 100);
  const pct = (n: number) => `${Math.max(0, Math.min(100, (n / axisMax) * 100))}%`;
  const ticks = TICKS.filter((t) => t <= axisMax);
  const lastTick = ticks[ticks.length - 1];

  return (
    <div>
      <div className="mb-2 flex items-center justify-between font-mono text-xs">
        <span className="text-ink-3">How far the units fill each slab</span>
        <span className="font-semibold text-ink">{formatNumber(units)} units</span>
      </div>

      <div className="relative h-11 w-full overflow-hidden rounded-lg border border-line bg-paper-2">
        {SLABS.map((slab) => {
          const from = Math.min(slab.from, axisMax);
          const to = Math.min(slab.to ?? axisMax, axisMax);
          return (
            <div
              key={slab.id}
              className={cn("absolute inset-y-0", TONE_BAND[slab.tone])}
              style={{ left: pct(from), width: pct(to - from) }}
              aria-hidden="true"
            />
          );
        })}

        {lines.map((line) => (
          <div
            key={line.slab.id}
            className={cn("absolute inset-y-0 transition-all duration-500 ease-out", TONE_FILL[line.slab.tone])}
            style={{ left: pct(line.slab.from), width: pct(line.units) }}
            title={`${line.slab.name}: ${formatNumber(line.units)} units × Rs. ${line.rate} = ${formatRs(line.amount)}`}
          />
        ))}

        {[100, 200].map((tick) => (
          <div key={tick} className="absolute inset-y-0 w-px bg-ink/40" style={{ left: pct(tick) }} aria-hidden="true" />
        ))}

        {units > 0 && (
          <div
            className="absolute inset-y-0 w-0.5 bg-ink transition-all duration-500 ease-out"
            style={{ left: pct(units) }}
            aria-hidden="true"
          />
        )}
      </div>

      <div className="relative mt-1.5 h-5 font-mono text-[11px] text-ink-3">
        {ticks.map((tick) => (
          <span
            key={tick}
            className={cn("absolute", tick === 0 ? "" : tick === lastTick ? "-translate-x-full" : "-translate-x-1/2")}
            style={{ left: pct(tick) }}
          >
            {tick}
          </span>
        ))}
      </div>

      <ul className="mt-4 space-y-2">
        {lines.map((line) => (
          <li key={line.slab.id} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span className={cn("h-2.5 w-2.5 shrink-0 rounded-sm", TONE_DOT[line.slab.tone])} />
              <span className="text-ink-2">{line.slab.name}</span>
              <span className="truncate font-mono text-xs text-ink-3">
                {formatNumber(line.units)} × Rs. {line.rate}
              </span>
            </span>
            <span className="shrink-0 font-mono font-semibold tabular-nums text-ink">{formatRs(line.amount)}</span>
          </li>
        ))}
        {lines.length === 0 && (
          <li className="text-sm text-ink-3">No units yet — the bill is only the meter charge.</li>
        )}
      </ul>

      <p className="mt-3 border-t border-dashed border-line pt-3 text-sm text-ink-2">
        {units === 0 ? "The first unit costs Rs. 2." : `Each additional unit now costs Rs. ${nextRate(units)}.`}
      </p>
    </div>
  );
}
