import { useState } from "react";
import { Check, Copy } from "lucide-react";
import {
  BAND_LABEL,
  BAND_RULE,
  BAND_TONE,
  DISCOUNT,
  SURCHARGE,
  billToText,
  formatNumber,
  formatRs,
  slabLineLabel,
  type Bill,
} from "../lib/billing";
import { cn } from "../utils/cn";
import { Badge } from "./ui";

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="min-w-0">
      <div className="font-mono text-[11px] uppercase tracking-wider text-ink-3">{label}</div>
      <div
        className={cn(
          "mt-0.5 truncate font-semibold text-ink",
          mono ? "font-mono text-base tabular-nums" : "font-display text-xl",
        )}
      >
        {value}
      </div>
    </div>
  );
}

function Divider({ className }: { className?: string }) {
  return <div className={cn("border-t border-dashed border-line-strong/70", className)} />;
}

export function BillReceipt({ bill }: { bill: Bill }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const month = new Date().toLocaleString("en-US", { month: "long", year: "numeric" });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(billToText(bill));
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
    window.setTimeout(() => setStatus("idle"), 1600);
  };

  return (
    <div className="receipt-wrap">
      <div className="rounded-t-[14px] bg-paper-2 px-6 pt-6 pb-5 sm:px-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="eyebrow">Electricity bill</div>
            <div className="mt-1 font-mono text-xs text-ink-3">Billing month · {month}</div>
          </div>
          <Badge tone={BAND_TONE[bill.band]}>{BAND_LABEL[bill.band]}</Badge>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4">
          <Field label="Customer" value={bill.name || "Customer"} />
          <Field label="Units consumed" value={`${formatNumber(bill.units)} kWh`} mono />
        </div>

        <Divider className="my-4" />

        <table className="w-full text-sm">
          <tbody>
            {bill.lines.map((line) => (
              <tr key={line.slab.id}>
                <td className="py-1.5 text-ink-2">
                  {slabLineLabel(line)}{" "}
                  <span className="font-mono text-xs text-ink-3">× Rs. {line.rate}</span>
                </td>
                <td className="py-1.5 text-right font-mono tabular-nums text-ink">{formatRs(line.amount)}</td>
              </tr>
            ))}
            <tr className="border-t border-dashed border-line">
              <td className="pt-2.5 font-semibold text-ink">Energy charge</td>
              <td className="pt-2.5 text-right font-mono font-semibold tabular-nums text-ink">
                {formatRs(bill.energyCharge)}
              </td>
            </tr>
            <tr>
              <td className="py-1.5 text-ink-2">
                Meter charge <span className="font-mono text-xs text-ink-3">fixed</span>
              </td>
              <td className="py-1.5 text-right font-mono tabular-nums text-ink">{formatRs(bill.meterCharge)}</td>
            </tr>
            {bill.surcharge > 0 && (
              <tr className="anim-fade-up text-brick-deep">
                <td className="py-1.5">
                  {SURCHARGE.label}{" "}
                  <span className="font-mono text-xs opacity-70">energy &gt; Rs. {SURCHARGE.threshold.toLocaleString("en-US")}</span>
                </td>
                <td className="py-1.5 text-right font-mono tabular-nums">+ {formatRs(bill.surcharge)}</td>
              </tr>
            )}
            {bill.discount > 0 && (
              <tr className="anim-fade-up text-teal-deep">
                <td className="py-1.5">
                  {DISCOUNT.label}{" "}
                  <span className="font-mono text-xs opacity-70">fewer than {DISCOUNT.thresholdUnits} units</span>
                </td>
                <td className="py-1.5 text-right font-mono tabular-nums">− {formatRs(bill.discount)}</td>
              </tr>
            )}
          </tbody>
        </table>

        <Divider className="my-4" />

        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Total bill</div>
            <div className="mt-1 text-xs text-ink-3">{BAND_RULE[bill.band]} · payable within 14 days</div>
          </div>
          <div className="font-display text-[34px] font-semibold leading-none tracking-tight tabular-nums text-ink sm:text-4xl">
            {formatRs(bill.total)}
          </div>
        </div>

        <div className="mt-6 flex items-end justify-between gap-4">
          <div className="barcode h-9 w-32" aria-hidden="true" />
          <button
            type="button"
            onClick={copy}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-paper-2 px-3 font-mono text-xs font-semibold text-ink-2 transition hover:border-ink hover:text-ink active:scale-95"
          >
            {status === "copied" ? <Check size={14} className="text-teal-deep" /> : <Copy size={14} />}
            {status === "copied" ? "Copied" : status === "failed" ? "Copy failed" : "Copy bill"}
          </button>
        </div>
      </div>
      <div className="receipt-edge" aria-hidden="true" />
    </div>
  );
}
