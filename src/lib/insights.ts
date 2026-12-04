/**
 * Extra insight layers built on top of the slab billing engine:
 * future bill forecast, smart alerts and the electricity saving challenge.
 */

import {
  METER_CHARGE,
  SURCHARGE,
  computeBill,
  formatNumber,
  formatRs,
  nextRate,
  round2,
  type Bill,
} from "./billing";

/* ======================== Future Bill Predictor ======================== */

export interface ForecastPoint {
  /** 0 = this month, 1 = next month, ... */
  index: number;
  label: string;
  year: number;
  units: number;
  bill: Bill;
}

export const FORECAST_PERIODS = [3, 6, 12];

/**
 * Projects usage forward with the same percentage change every month and
 * prices each month with the normal slab rates.
 */
export function forecastBills(units: number, monthlyChange: number, months: number): ForecastPoint[] {
  const now = new Date();
  const count = Math.min(12, Math.max(1, Math.round(months)));
  const points: ForecastPoint[] = [];

  for (let i = 0; i <= count; i++) {
    const bill = computeBill(units * Math.pow(1 + monthlyChange, i));
    const date = new Date(now.getFullYear(), now.getMonth() + i, 1);
    points.push({
      index: i,
      label: i === 0 ? "Now" : date.toLocaleString("en-US", { month: "short" }),
      year: date.getFullYear(),
      units: bill.units,
      bill,
    });
  }

  return points;
}

/** Rounds an axis maximum up to a tidy number so the gridlines get friendly labels. */
export function niceMax(value: number): number {
  if (!Number.isFinite(value) || value <= 0) return 100;
  const scale = Math.pow(10, Math.floor(Math.log10(value)));
  const fraction = value / scale;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const step = steps.find((s) => fraction <= s) ?? 10;
  return step * scale;
}

/* =========================== Smart Bill Alerts ========================== */

export type AlertLevel = "alert" | "warning" | "good" | "info";

export interface SmartAlert {
  id: string;
  level: AlertLevel;
  title: string;
  message: string;
}

export const ALERT_META: Record<AlertLevel, { label: string; tone: "brick" | "amber" | "teal" | "neutral" }> = {
  alert: { label: "Alert", tone: "brick" },
  warning: { label: "Watch", tone: "amber" },
  good: { label: "Good", tone: "teal" },
  info: { label: "Note", tone: "neutral" },
};

const LEVEL_ORDER: Record<AlertLevel, number> = { alert: 0, warning: 1, good: 2, info: 3 };

/**
 * Largest number of units that still fits inside a budget. The total bill never
 * falls as units rise, so a binary search is enough.
 */
export function maxUnitsForBudget(budget: number): number {
  if (budget < METER_CHARGE) return 0;
  let low = 0;
  let high = 10000;
  for (let i = 0; i < 60; i++) {
    const mid = (low + high) / 2;
    if (computeBill(mid).total <= budget) low = mid;
    else high = mid;
  }
  return Math.floor(low + 1e-6);
}

export function buildAlerts(bill: Bill, budget: number): SmartAlert[] {
  const { units, total, energyCharge, surcharge, discount, band } = bill;
  const alerts: SmartAlert[] = [];

  const maxUnits = maxUnitsForBudget(budget);
  const spareUnits = Math.max(0, Math.floor(maxUnits - units + 1e-6));

  // Budget
  if (total > budget) {
    alerts.push({
      id: "budget",
      level: "alert",
      title: "Over your budget",
      message: `Your bill is ${formatRs(total)}, which is ${formatRs(total - budget)} above your budget of ${formatRs(budget)}. Using ${maxUnits} units or less keeps it within budget.`,
    });
  } else {
    const left = budget - total;
    if (left <= budget * 0.1) {
      alerts.push({
        id: "budget",
        level: "warning",
        title: "Close to your budget",
        message: `Only ${formatRs(left)} of your ${formatRs(budget)} budget is left — about ${spareUnits} more units.`,
      });
    } else {
      alerts.push({
        id: "budget",
        level: "good",
        title: "Within your budget",
        message: `${formatRs(left)} left of your ${formatRs(budget)} budget. You can use about ${spareUnits} more units before reaching it.`,
      });
    }
  }

  // Consumption band
  if (band === "high") {
    alerts.push({
      id: "band",
      level: "alert",
      title: "High consumption",
      message: `${formatNumber(units)} units is above 200. Every extra unit now costs Rs. 5, the highest rate.`,
    });
  } else if (band === "moderate") {
    alerts.push({
      id: "band",
      level: "info",
      title: "Moderate consumption",
      message: "You are in the second slab: units from 101 to 200 cost Rs. 3 each.",
    });
  } else {
    alerts.push({
      id: "band",
      level: "good",
      title: "Low consumption",
      message: `${formatNumber(units)} units, all billed at the lowest rate of Rs. 2 per unit.`,
    });
  }

  // Distance to the next slab
  if (units < 200) {
    const boundary = units < 100 ? 100 : 200;
    const rate = boundary === 100 ? 3 : 5;
    const distance = Math.max(1, Math.ceil(boundary - units));
    if (distance <= 20) {
      alerts.push({
        id: "slab",
        level: "warning",
        title: "Slab change ahead",
        message: `Only ${distance} units away from the Rs. ${rate} slab. Each unit beyond ${boundary} costs Rs. ${rate}.`,
      });
    } else {
      alerts.push({
        id: "slab",
        level: "info",
        title: `Next slab at ${boundary} units`,
        message: `${distance} more units to go. Beyond ${boundary}, units cost Rs. ${rate} each.`,
      });
    }
  }

  // Surcharge
  if (surcharge > 0) {
    alerts.push({
      id: "surcharge",
      level: "alert",
      title: "Surcharge applied",
      message: `The energy charge is above Rs. 1,000, so a 5% surcharge of ${formatRs(surcharge)} is added to this bill.`,
    });
  } else if (energyCharge > 850) {
    const more = Math.max(1, Math.ceil((SURCHARGE.threshold - energyCharge) / nextRate(units)));
    alerts.push({
      id: "surcharge",
      level: "warning",
      title: "Surcharge ahead",
      message: `About ${more} more units and the energy charge passes Rs. 1,000. A 5% surcharge is then added.`,
    });
  } else {
    alerts.push({
      id: "surcharge",
      level: "good",
      title: "No surcharge",
      message: "The 5% surcharge starts only when the energy charge passes Rs. 1,000, which is above 300 units.",
    });
  }

  // Discount
  if (discount > 0) {
    alerts.push({
      id: "discount",
      level: "good",
      title: "Discount earned",
      message: `Fewer than 50 units, so 2% (${formatRs(discount)}) is taken off the energy charge.`,
    });
  } else if (units < 70) {
    const cut = Math.floor(units) - 49;
    alerts.push({
      id: "discount",
      level: "info",
      title: "Discount within reach",
      message: `Use ${cut} fewer units to drop below 50 and earn a 2% discount on the energy charge.`,
    });
  }

  // Fixed charge share
  const share = total > 0 ? (METER_CHARGE / total) * 100 : 0;
  if (share >= 20) {
    alerts.push({
      id: "meter",
      level: "info",
      title: "Fixed charge is a large share",
      message: `The Rs. 50 meter charge is ${Math.round(share)}% of this bill. It is charged even when no units are used.`,
    });
  }

  return alerts.sort((a, b) => LEVEL_ORDER[a.level] - LEVEL_ORDER[b.level]);
}

/* ==================== Electricity Saving Challenge ===================== */

export interface Appliance {
  id: string;
  name: string;
  /** typical power draw in watts */
  watts: number;
  note?: string;
  maxHours: number;
  maxQty: number;
}

export interface ApplianceUse {
  qty: number;
  hours: number;
}

export type ApplianceState = Record<string, ApplianceUse>;

const NO_USE: ApplianceUse = { qty: 0, hours: 0 };

export const APPLIANCES: Appliance[] = [
  { id: "ac", name: "Air conditioner (1.5 ton)", watts: 1500, maxHours: 16, maxQty: 4 },
  { id: "fridge", name: "Refrigerator", watts: 60, note: "average draw", maxHours: 24, maxQty: 3 },
  { id: "fan", name: "Ceiling fan", watts: 75, maxHours: 24, maxQty: 6 },
  { id: "geyser", name: "Water heater", watts: 2000, maxHours: 4, maxQty: 2 },
  { id: "tv", name: "Television", watts: 60, maxHours: 16, maxQty: 3 },
  { id: "led", name: "LED bulb", watts: 9, maxHours: 24, maxQty: 15 },
  { id: "washer", name: "Washing machine", watts: 500, maxHours: 4, maxQty: 2 },
  { id: "laptop", name: "Laptop", watts: 65, maxHours: 16, maxQty: 4 },
];

/** A typical household that lands close to the 250-unit example used across the project. */
export const TYPICAL_HOME: ApplianceState = {
  ac: { qty: 1, hours: 3 },
  fridge: { qty: 1, hours: 24 },
  fan: { qty: 2, hours: 8 },
  geyser: { qty: 1, hours: 0.5 },
  tv: { qty: 1, hours: 4 },
  led: { qty: 5, hours: 6 },
  washer: { qty: 1, hours: 0.5 },
  laptop: { qty: 1, hours: 2 },
};

export const CHALLENGE_TARGETS = [5, 10, 15, 20];

export function cloneHome(state: ApplianceState): ApplianceState {
  return Object.fromEntries(Object.entries(state).map(([id, use]) => [id, { ...use }]));
}

/** Units (kWh) used in a 30-day month: watts x quantity x hours per day x 30 / 1000. */
export function applianceUnits(appliance: Appliance, use: ApplianceUse = NO_USE): number {
  return round2((appliance.watts * use.qty * use.hours * 30) / 1000);
}

export function totalUnits(state: ApplianceState): number {
  return round2(APPLIANCES.reduce((sum, appliance) => sum + applianceUnits(appliance, state[appliance.id]), 0));
}

export interface ChallengeTop {
  appliance: Appliance;
  units: number;
  share: number;
  /** units used per month for one extra hour a day */
  perHour: number;
}

export interface ChallengeSummary {
  baselineUnits: number;
  currentUnits: number;
  before: Bill;
  after: Bill;
  savedUnits: number;
  savedPercent: number;
  savedRs: number;
  yearlyRs: number;
  targetUnits: number;
  remainingUnits: number;
  reached: boolean;
  /** value of one more saved unit at the current slab */
  rate: number;
  top: ChallengeTop | null;
}

export function summarizeChallenge(
  baseline: ApplianceState,
  current: ApplianceState,
  targetPercent: number,
): ChallengeSummary {
  const baselineUnits = totalUnits(baseline);
  const currentUnits = totalUnits(current);
  const before = computeBill(baselineUnits);
  const after = computeBill(currentUnits);

  const savedUnits = Math.max(0, round2(baselineUnits - currentUnits));
  const savedPercent = baselineUnits > 0 ? (savedUnits / baselineUnits) * 100 : 0;
  const savedRs = Math.max(0, round2(before.total - after.total));
  const targetUnits = (baselineUnits * targetPercent) / 100;
  const remainingUnits = Math.max(0, round2(targetUnits - savedUnits));

  let top: ChallengeTop | null = null;
  for (const appliance of APPLIANCES) {
    const used = applianceUnits(appliance, current[appliance.id]);
    if (used > 0 && (!top || used > top.units)) {
      top = {
        appliance,
        units: used,
        share: currentUnits > 0 ? (used / currentUnits) * 100 : 0,
        perHour: round2((appliance.watts * 30) / 1000),
      };
    }
  }

  return {
    baselineUnits,
    currentUnits,
    before,
    after,
    savedUnits,
    savedPercent,
    savedRs,
    yearlyRs: round2(savedRs * 12),
    targetUnits,
    remainingUnits,
    reached: baselineUnits > 0 && savedPercent >= targetPercent,
    rate: nextRate(currentUnits),
    top,
  };
}
