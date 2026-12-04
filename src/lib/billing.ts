/**
 * Billing engine for the Electricity Bill Calculator lesson.
 *
 * Slab tariff : first 100 units @ Rs. 2, next 100 units @ Rs. 3, above 200 units @ Rs. 5
 * Fixed cost  : meter charge Rs. 50
 * Challenges  : 5% surcharge when the energy charge > Rs. 1,000
 *               2% discount when units < 50 (applied to the energy charge)
 */

export type Tone = "teal" | "amber" | "brick";

export interface Slab {
  id: 1 | 2 | 3;
  name: string;
  range: string;
  from: number;
  to: number | null;
  rate: number;
  tone: Tone;
}

export const SLABS: Slab[] = [
  { id: 1, name: "First slab", range: "0 – 100", from: 0, to: 100, rate: 2, tone: "teal" },
  { id: 2, name: "Second slab", range: "101 – 200", from: 100, to: 200, rate: 3, tone: "amber" },
  { id: 3, name: "Third slab", range: "above 200", from: 200, to: null, rate: 5, tone: "brick" },
];

export const METER_CHARGE = 50;
export const SURCHARGE = { threshold: 1000, rate: 0.05, label: "Surcharge (5%)" } as const;
export const DISCOUNT = { thresholdUnits: 50, rate: 0.02, label: "Discount (2%)" } as const;

export type Band = "low" | "moderate" | "high";

export const BAND_LABEL: Record<Band, string> = {
  low: "Low Consumption",
  moderate: "Moderate Consumption",
  high: "High Consumption",
};

export const BAND_RULE: Record<Band, string> = {
  low: "100 units or less",
  moderate: "101 – 200 units",
  high: "more than 200 units",
};

export const BAND_TONE: Record<Band, Tone> = { low: "teal", moderate: "amber", high: "brick" };

export interface SlabLine {
  slab: Slab;
  units: number;
  rate: number;
  amount: number;
}

export interface Bill {
  name: string;
  units: number;
  lines: SlabLine[];
  energyCharge: number;
  meterCharge: number;
  surcharge: number;
  discount: number;
  total: number;
  band: Band;
}

/* ----------------------------- helpers ----------------------------- */

export const round2 = (n: number): number => Math.round(n * 100) / 100;

export const formatNumber = (n: number): string =>
  n.toLocaleString("en-US", { maximumFractionDigits: 2 });

export const formatRs = (n: number): string =>
  `${n < 0 ? "−" : ""}Rs. ${formatNumber(Math.abs(n))}`;

export function slabUnits(units: number, slab: Slab): number {
  if (units <= slab.from) return 0;
  const upper = slab.to === null ? units : Math.min(units, slab.to);
  return round2(upper - slab.from);
}

/** Price of the very next unit, given how many have been used so far. */
export function nextRate(units: number): number {
  const slab = SLABS.find((s) => s.to === null || units < s.to);
  return slab ? slab.rate : SLABS[SLABS.length - 1].rate;
}

/* ------------------------------ bill ------------------------------- */

export function computeBill(units: number, name = "Customer"): Bill {
  const safeUnits = Math.max(0, round2(Number.isFinite(units) ? units : 0));

  const lines: SlabLine[] = SLABS.map((slab) => {
    const u = slabUnits(safeUnits, slab);
    return { slab, units: u, rate: slab.rate, amount: round2(u * slab.rate) };
  }).filter((line) => line.units > 0);

  const energyCharge = round2(lines.reduce((sum, line) => sum + line.amount, 0));
  const meterCharge = METER_CHARGE;
  const surcharge = energyCharge > SURCHARGE.threshold ? round2(energyCharge * SURCHARGE.rate) : 0;
  const discount = safeUnits < DISCOUNT.thresholdUnits ? round2(energyCharge * DISCOUNT.rate) : 0;
  const total = round2(energyCharge + meterCharge + surcharge - discount);
  const band: Band = safeUnits <= 100 ? "low" : safeUnits <= 200 ? "moderate" : "high";

  return { name, units: safeUnits, lines, energyCharge, meterCharge, surcharge, discount, total, band };
}

export function slabLineLabel(line: SlabLine): string {
  const u = formatNumber(line.units);
  if (line.slab.id === 1) return line.units >= 100 ? "First 100 units" : `First ${u} units`;
  if (line.slab.id === 2) return line.units >= 100 ? "Next 100 units" : `Next ${u} units`;
  return `Remaining ${u} units`;
}

export function billToText(bill: Bill): string {
  const rows = [
    "----- ELECTRICITY BILL -----",
    `Customer: ${bill.name}`,
    `Units consumed: ${formatNumber(bill.units)}`,
    ...bill.lines.map((l) => `${slabLineLabel(l)} x Rs. ${l.rate} = Rs. ${formatNumber(l.amount)}`),
    `Energy charge: Rs. ${formatNumber(bill.energyCharge)}`,
    `Meter charge: Rs. ${formatNumber(bill.meterCharge)}`,
  ];
  if (bill.surcharge > 0) rows.push(`${SURCHARGE.label}: Rs. ${formatNumber(bill.surcharge)}`);
  if (bill.discount > 0) rows.push(`${DISCOUNT.label}: -Rs. ${formatNumber(bill.discount)}`);
  rows.push(`Consumption: ${BAND_LABEL[bill.band]}`, `Total bill: Rs. ${formatNumber(bill.total)}`);
  return rows.join("\n");
}

/* ---------------------------- validation --------------------------- */

export type ParseKind = "empty" | "nan" | "negative" | "tooLarge";

export type ParseResult =
  | { ok: true; value: number }
  | { ok: false; kind: ParseKind; message: string; hint: string };

export function parseUnits(raw: string): ParseResult {
  const text = raw.trim();

  if (text === "") {
    return {
      ok: false,
      kind: "empty",
      message: "Units consumed is missing.",
      hint: "Type a number such as 250, or pick one of the quick values.",
    };
  }

  if (!/^[+-]?(\d+\.?\d*|\.\d+)$/.test(text)) {
    return {
      ok: false,
      kind: "nan",
      message: `"${text}" is not a number.`,
      hint: "Enter units as a number, for example 250 or 150.5.",
    };
  }

  const value = Number(text);

  if (!Number.isFinite(value) || value > 1_000_000) {
    return {
      ok: false,
      kind: "tooLarge",
      message: "That reading is too large to bill.",
      hint: "Use a sensible monthly reading below 1,000,000 units.",
    };
  }

  if (value < 0) {
    return {
      ok: false,
      kind: "negative",
      message: "Invalid input: units cannot be negative.",
      hint: "Units consumed must be 0 or more. Try 250.",
    };
  }

  return { ok: true, value: round2(value) };
}

/* ----------------------------- test cases --------------------------- */

export interface TestCase {
  id: number;
  raw: string;
  note: string;
  expected: { energy?: number; total?: number; error?: string };
  custom?: boolean;
}

export const TEST_CASES: TestCase[] = [
  { id: 1, raw: "50", note: "First slab only", expected: { energy: 100, total: 150 } },
  { id: 2, raw: "100", note: "Boundary — top of the first slab", expected: { energy: 200, total: 250 } },
  { id: 3, raw: "150", note: "Spans the first and second slabs", expected: { energy: 350, total: 400 } },
  { id: 4, raw: "200", note: "Boundary — top of the second slab", expected: { energy: 500, total: 550 } },
  { id: 5, raw: "250", note: "Reaches the third slab", expected: { energy: 750, total: 800 } },
  { id: 6, raw: "-5", note: "Invalid input — negative units", expected: { error: "Invalid input: units cannot be negative." } },
];

export interface TestRun {
  energy: number | null;
  total: number | null;
  error: string | null;
  pass: boolean;
}

export function runTest(testCase: TestCase): TestRun {
  const parsed = parseUnits(testCase.raw);

  if (!parsed.ok) {
    const pass = testCase.expected.error !== undefined && parsed.message === testCase.expected.error;
    return { energy: null, total: null, error: parsed.message, pass };
  }

  const bill = computeBill(parsed.value);
  const pass =
    (testCase.expected.energy === undefined || testCase.expected.energy === bill.energyCharge) &&
    (testCase.expected.total === undefined || testCase.expected.total === bill.total);

  return { energy: bill.energyCharge, total: bill.total, error: null, pass };
}
