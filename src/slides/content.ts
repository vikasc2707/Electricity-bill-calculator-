import heroImg from "../assets/hero-illustration.jpg";
import { computeBill } from "../lib/billing";
import { forecastBills, niceMax, summarizeChallenge, TYPICAL_HOME } from "../lib/insights";
import { SLIDE_H, T } from "./theme";
import type { Box, FontKind, RectEl, SlideElement, SlideSpec, TableEl, TextEl } from "./spec";

export const SLIDE_COUNT = 6;

/* ----------------------------- helpers ----------------------------- */

const text = (
  box: Box,
  value: string,
  font: FontKind,
  size: number,
  color: string,
  extra: Partial<TextEl> = {},
): TextEl => ({ type: "text", box, text: value, font, size, color, ...extra });

const rect = (box: Box, fill: string, extra: Partial<RectEl> = {}): RectEl => ({
  type: "rect",
  box,
  fill,
  ...extra,
});

const heading = (box: Box, value: string): TextEl => text(box, value, "body", 20, T.ink, { bold: true });

const wholeRs = (value: number) => `Rs. ${Math.round(value).toLocaleString("en-US")}`;
const exactRs = (value: number) =>
  `Rs. ${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/** Small label, title, accent rule and footer shared by every content slide. */
function chrome(number: number, label: string, title: string): SlideElement[] {
  return [
    text({ x: 64, y: 44, w: 900, h: 24 }, label, "mono", 13, T.amberDeep, { bold: true, spacing: 0.14 }),
    text({ x: 64, y: 72, w: 1152, h: 52 }, title, "heading", 34, T.ink, { bold: true, line: 1.15 }),
    rect({ x: 64, y: 134, w: 56, h: 4 }, T.amber, { radius: 2 }),
    rect({ x: 64, y: 668, w: 1152, h: 1 }, T.line),
    text({ x: 64, y: 678, w: 700, h: 22 }, "Electricity Bill Calculator", "body", 12, T.ink3),
    text({ x: 1016, y: 678, w: 200, h: 22 }, `${number} / ${SLIDE_COUNT}`, "mono", 12, T.ink3, { align: "right" }),
  ];
}

/* --------------- worked examples, computed with the real engine --------------- */

const EXAMPLE_UNITS = 250;
const EXAMPLE_BILL = computeBill(EXAMPLE_UNITS);

/** 250 units growing 5% a month for six months. */
const FORECAST = forecastBills(EXAMPLE_UNITS, 0.05, 6);
const FORECAST_LAST = FORECAST[FORECAST.length - 1];

/** The typical home, and the same home with one hour less air conditioning a day. */
const TYPICAL_UNITS = summarizeChallenge(TYPICAL_HOME, TYPICAL_HOME, 10).currentUnits;
const CHALLENGE = summarizeChallenge(TYPICAL_HOME, { ...TYPICAL_HOME, ac: { qty: 1, hours: 2 } }, 10);

/* ------------------------------ content ------------------------------ */

const TOPIC_CHIPS = ["About", "Predictor", "Alerts", "Saving", "Tests"];

const PROJECT_TOOLS = [
  "Bill calculator — the exact bill for any usage",
  "Future bill predictor — 3, 6 or 12 months ahead",
  "Smart bill alerts — budget and slab warnings",
  "Saving challenge — cut usage appliance by appliance",
];

const ALERT_ROWS: TableEl["rows"] = [
  { cells: ["Watch", "Slab change ahead", "Only 10 units away from the Rs. 5 slab"], tone: "amber" },
  { cells: ["Good", "Within your budget", "Rs. 280 left of the Rs. 800 budget"], tone: "teal" },
  { cells: ["Good", "No surcharge", "Energy charge is still below Rs. 1,000"], tone: "teal" },
  { cells: ["Note", "Moderate consumption", "Units from 101 to 200 cost Rs. 3 each"] },
];

const TEST_TABLE: TableEl["rows"] = [
  { cells: ["50", "Rs. 100", "Rs. 50", "Rs. 150", "Pass"] },
  { cells: ["100", "Rs. 200", "Rs. 50", "Rs. 250", "Pass"] },
  { cells: ["150", "Rs. 350", "Rs. 50", "Rs. 400", "Pass"] },
  { cells: ["200", "Rs. 500", "Rs. 50", "Rs. 550", "Pass"] },
  { cells: ["250", "Rs. 750", "Rs. 50", "Rs. 800", "Pass"] },
  { cells: ["−5", "—", "—", "Invalid input", "Pass"], tone: "brick" },
];

const TAKEAWAYS = [
  "The bill follows the slab tariff exactly, and all six test cases pass.",
  "Forecasts and alerts turn one bill into a plan for the months ahead.",
  "Small changes in appliance use save units — and money.",
];

/* ------------------------------- slides ------------------------------- */

function titleSlide(presenter: string): SlideSpec {
  const chipBox = (i: number): Box => ({ x: 80 + i * 118, y: 540, w: 110, h: 34 });

  return {
    id: "title",
    title: "Electricity Bill Calculator",
    notes:
      "Introduce the project: a web application that calculates a home's electricity bill under a slab tariff, " +
      "then helps the customer plan ahead with a bill forecast, smart alerts and a saving challenge. " +
      "Mention that the talk covers what the project does, its four tools and how it was tested.",
    elements: [
      rect({ x: 0, y: 0, w: 12, h: SLIDE_H }, T.amber),
      rect({ x: 736, y: 120, w: 464, h: 464 }, T.amberSoft, { radius: 8 }),
      {
        type: "image",
        box: { x: 720, y: 104, w: 464, h: 464 },
        src: heroImg,
        radius: 6,
        alt: "Ink and watercolor illustration of an analog electricity meter beside a glowing light bulb",
      },
      text(
        { x: 80, y: 168, w: 620, h: 26 },
        "PROBLEM-SOLVING PROJECT  ·  OPTION B",
        "mono",
        14,
        T.amberDeep,
        { bold: true, spacing: 0.14 },
      ),
      text(
        { x: 80, y: 206, w: 620, h: 160 },
        "Electricity Bill\nCalculator",
        "heading",
        60,
        T.ink,
        { bold: true, line: 1.1 },
      ),
      rect({ x: 80, y: 388, w: 64, h: 4 }, T.amber, { radius: 2 }),
      text(
        { x: 80, y: 416, w: 560, h: 90 },
        "Calculate a slab-tariff bill, predict future bills, get smart alerts and take on a saving challenge.",
        "body",
        20,
        T.ink2,
        { line: 1.35 },
      ),
      ...TOPIC_CHIPS.flatMap((label, i) => [
        rect(chipBox(i), T.white, { radius: 17, line: T.line }),
        text(chipBox(i), label, "mono", 12, T.ink2, { align: "center", valign: "middle" }),
      ]),
      ...(presenter
        ? [text({ x: 80, y: 618, w: 560, h: 26 }, `Presented by ${presenter}`, "body", 15, T.ink3)]
        : []),
    ],
  };
}

function aboutSlide(): SlideSpec {
  const tariff: TableEl = {
    type: "table",
    box: { x: 680, y: 204, w: 536, h: 244 },
    colW: [196, 180, 160],
    head: ["Slab", "Units", "Rate per unit"],
    rows: [
      { cells: ["First slab", "0 – 100", "Rs. 2"], tone: "teal" },
      { cells: ["Second slab", "101 – 200", "Rs. 3"], tone: "amber" },
      { cells: ["Third slab", "Above 200", "Rs. 5"], tone: "brick" },
      { cells: ["Meter charge", "All customers", "Rs. 50"] },
    ],
    size: 16,
    headH: 44,
    rowH: 50,
  };

  return {
    id: "about",
    title: "About the Project",
    notes:
      "Explain the tariff with the table: the first 100 units cost Rs. 2 each, the next 100 cost Rs. 3 and " +
      "anything above 200 costs Rs. 5, plus a fixed meter charge of Rs. 50. Walk through the 250-unit example, " +
      "then name the four tools the project offers.",
    elements: [
      ...chrome(2, "01 · ABOUT", "About the Project"),
      heading({ x: 64, y: 160, w: 560, h: 32 }, "What the project does"),
      text(
        { x: 64, y: 202, w: 560, h: 108 },
        "The Electricity Bill Calculator is a web application for homes billed under a slab tariff. It works out the monthly bill, forecasts future bills, raises smart alerts and helps plan savings.",
        "body",
        16,
        T.ink2,
        { line: 1.35 },
      ),
      heading({ x: 64, y: 328, w: 560, h: 30 }, "Four tools in one project"),
      {
        type: "list",
        box: { x: 64, y: 370, w: 560, h: 224 },
        items: PROJECT_TOOLS,
        numbered: false,
        size: 16,
        color: T.ink2,
        rowH: 56,
      },
      heading({ x: 680, y: 160, w: 536, h: 32 }, "How the bill is calculated"),
      tariff,
      text(
        { x: 680, y: 474, w: 536, h: 60 },
        "Energy charge = units in each slab × rate. Total bill = energy charge + Rs. 50 meter charge.",
        "body",
        15,
        T.ink2,
        { line: 1.35 },
      ),
      rect({ x: 680, y: 544, w: 536, h: 56 }, T.amberSoft, { radius: 10 }),
      text(
        { x: 700, y: 544, w: 496, h: 56 },
        `Example: 250 units → 200 + 300 + 250 + 50 = ${wholeRs(EXAMPLE_BILL.total)}`,
        "mono",
        14,
        T.ink,
        { bold: true, valign: "middle" },
      ),
      text(
        { x: 680, y: 614, w: 536, h: 36 },
        "Heavy use adds a 5% surcharge; usage below 50 units earns a 2% discount.",
        "body",
        13,
        T.ink3,
      ),
    ],
  };
}

function predictorSlide(): SlideSpec {
  // Column chart drawn with plain rectangles so it looks the same on screen and in PowerPoint.
  const plot = { x: 560, y: 236, w: 640, h: 294 };
  const slot = plot.w / FORECAST.length;
  const barWidth = 48;
  const yMax = niceMax(Math.max(1, ...FORECAST.map((point) => point.bill.total)) * 1.15);

  const bars: SlideElement[] = FORECAST.flatMap((point, i) => {
    const height = Math.round((point.bill.total / yMax) * plot.h);
    const barX = Math.round(plot.x + i * slot + (slot - barWidth) / 2);
    const top = plot.y + plot.h - height;
    return [
      rect({ x: barX, y: top, w: barWidth, h: height }, i === 0 ? T.ink : T.amber, { radius: 4 }),
      text(
        { x: barX - 22, y: top - 26, w: barWidth + 44, h: 22 },
        Math.round(point.bill.total).toLocaleString("en-US"),
        "mono",
        12,
        T.ink2,
        { align: "center" },
      ),
      text(
        { x: Math.round(plot.x + i * slot), y: 542, w: Math.round(slot), h: 22 },
        point.label,
        "mono",
        12,
        i === 0 ? T.ink : T.ink3,
        { align: "center", bold: i === 0 },
      ),
    ];
  });

  return {
    id: "predictor",
    title: "Future Bill Predictor",
    notes:
      "Describe how the forecast works: the current usage is changed by the same percentage every month and " +
      `each future month is priced with the slab rates. Point out that at 5% growth the bill rises from ` +
      `${wholeRs(FORECAST[0].bill.total)} to about ${wholeRs(FORECAST_LAST.bill.total)} in six months. ` +
      "Remind the audience that it is an estimate, not a promise.",
    elements: [
      ...chrome(3, "02 · FUTURE BILL PREDICTOR", "Future Bill Predictor"),
      heading({ x: 64, y: 160, w: 420, h: 32 }, "What it does"),
      {
        type: "list",
        box: { x: 64, y: 204, w: 420, h: 252 },
        items: [
          "Forecasts the bill for the next 3, 6 or 12 months.",
          "Starts from your current units and an expected monthly change, from −20% to +20%.",
          "Prices every month with the same slab rates, so slab changes are visible.",
        ],
        numbered: false,
        size: 16,
        color: T.ink2,
        rowH: 84,
      },
      rect({ x: 64, y: 490, w: 420, h: 104 }, T.ink, { radius: 10 }),
      text(
        { x: 88, y: 490, w: 372, h: 104 },
        `Example: 250 units, +5% a month\n${wholeRs(FORECAST[0].bill.total)} now → ${wholeRs(FORECAST_LAST.bill.total)} after 6 months`,
        "body",
        16,
        T.bg,
        { bold: true, valign: "middle", line: 1.4 },
      ),
      heading({ x: 536, y: 160, w: 680, h: 32 }, "Forecast example: +5% a month"),
      rect({ x: plot.x, y: plot.y + plot.h, w: plot.w, h: 1 }, T.lineStrong),
      ...bars,
      text(
        { x: 536, y: 578, w: 680, h: 48 },
        "Estimate only — it assumes usage changes by the same percentage every month.",
        "body",
        15,
        T.ink3,
      ),
    ],
  };
}

function alertsSlide(): SlideSpec {
  const table: TableEl = {
    type: "table",
    box: { x: 536, y: 204, w: 680, h: 240 },
    colW: [110, 230, 340],
    head: ["Level", "Alert", "What it means"],
    rows: ALERT_ROWS,
    size: 15,
    headH: 40,
    rowH: 50,
  };

  return {
    id: "alerts",
    title: "Smart Bill Alerts",
    notes:
      "Show the four alerts for a customer using 190 units with a budget of Rs. 800. Explain the three " +
      "levels: a red alert needs action, amber means watch out, and green confirms that everything is fine.",
    elements: [
      ...chrome(4, "03 · SMART BILL ALERTS", "Smart Bill Alerts"),
      heading({ x: 64, y: 160, w: 420, h: 32 }, "What it does"),
      {
        type: "list",
        box: { x: 64, y: 204, w: 420, h: 252 },
        items: [
          "Checks every bill against a monthly budget that you set.",
          "Watches the slab boundaries, the surcharge and the fixed meter charge.",
          "Explains each alert in plain words, with the units and rupees involved.",
        ],
        numbered: false,
        size: 16,
        color: T.ink2,
        rowH: 84,
      },
      rect({ x: 64, y: 490, w: 420, h: 104 }, T.ink, { radius: 10 }),
      text(
        { x: 88, y: 490, w: 372, h: 104 },
        "Example: 190 units\nwith a budget of Rs. 800",
        "body",
        16,
        T.bg,
        { bold: true, valign: "middle", line: 1.4 },
      ),
      heading({ x: 536, y: 160, w: 680, h: 32 }, "Alerts for this example"),
      table,
      text(
        { x: 536, y: 470, w: 680, h: 60 },
        "Alerts update as soon as the usage changes. Going over budget or into high consumption raises a red alert.",
        "body",
        15,
        T.ink3,
        { line: 1.35 },
      ),
    ],
  };
}

function savingSlide(): SlideSpec {
  const tiles: { label: string; value: string; sub: string }[] = [
    { label: "UNITS SAVED", value: String(CHALLENGE.savedUnits), sub: "per month" },
    { label: "MONEY SAVED", value: wholeRs(CHALLENGE.savedRs), sub: "per month" },
    { label: "IN A YEAR", value: wholeRs(CHALLENGE.yearlyRs), sub: "if kept up" },
  ];

  const tileElements: SlideElement[] = tiles.flatMap((tile, i) => {
    const x = 536 + i * 232;
    return [
      rect({ x, y: 204, w: 216, h: 108 }, T.white, { radius: 10, line: T.line }),
      text({ x: x + 18, y: 218, w: 180, h: 22 }, tile.label, "mono", 12, T.ink3, { spacing: 0.08 }),
      text({ x: x + 18, y: 242, w: 180, h: 44 }, tile.value, "heading", 30, T.ink, { bold: true }),
      text({ x: x + 18, y: 284, w: 180, h: 22 }, tile.sub, "body", 13, T.ink3),
    ];
  });

  const table: TableEl = {
    type: "table",
    box: { x: 536, y: 340, w: 680, h: 178 },
    colW: [240, 220, 220],
    head: ["", "Units per month", "Total bill"],
    rows: [
      { cells: ["Starting point", String(CHALLENGE.baselineUnits), exactRs(CHALLENGE.before.total)] },
      { cells: ["With the change", String(CHALLENGE.currentUnits), exactRs(CHALLENGE.after.total)] },
      { cells: ["Saved", String(CHALLENGE.savedUnits), exactRs(CHALLENGE.savedRs)], tone: "teal" },
    ],
    size: 15,
    headH: 40,
    rowH: 46,
  };

  return {
    id: "saving",
    title: "Electricity Saving Challenge",
    notes:
      `Explain that the challenge starts from a typical home of about ${Math.round(TYPICAL_UNITS)} units. ` +
      `Reducing the air conditioner from 3 to 2 hours a day saves ${CHALLENGE.savedUnits} units, which is ` +
      `${wholeRs(CHALLENGE.savedRs)} a month or ${wholeRs(CHALLENGE.yearlyRs)} a year — above the 10% target.`,
    elements: [
      ...chrome(5, "04 · ELECTRICITY SAVING CHALLENGE", "Electricity Saving Challenge"),
      heading({ x: 64, y: 160, w: 420, h: 32 }, "What it does"),
      {
        type: "list",
        box: { x: 64, y: 204, w: 420, h: 252 },
        items: [
          `Starts from a typical home, about ${Math.round(TYPICAL_UNITS)} units a month.`,
          "You lower the hours per day or the quantity of each appliance.",
          "The target is to save 5%, 10%, 15% or 20% of the units.",
        ],
        numbered: false,
        size: 16,
        color: T.ink2,
        rowH: 84,
      },
      rect({ x: 64, y: 490, w: 420, h: 104 }, T.ink, { radius: 10 }),
      text(
        { x: 88, y: 490, w: 372, h: 104 },
        "Example: air conditioner\n3 hours → 2 hours a day",
        "body",
        16,
        T.bg,
        { bold: true, valign: "middle", line: 1.4 },
      ),
      heading({ x: 536, y: 160, w: 680, h: 32 }, "Saving example: 10% target"),
      ...tileElements,
      table,
      text(
        { x: 536, y: 538, w: 680, h: 48 },
        `One hour less air conditioning a day saves ${CHALLENGE.savedUnits} units — ${CHALLENGE.savedPercent.toFixed(1)}% of usage, above the 10% target.`,
        "body",
        15,
        T.ink3,
      ),
    ],
  };
}

function testsSlide(): SlideSpec {
  const tests: TableEl = {
    type: "table",
    box: { x: 64, y: 204, w: 640, h: 308 },
    colW: [90, 150, 140, 150, 110],
    head: ["Units", "Energy charge", "Meter charge", "Total bill", "Status"],
    rows: TEST_TABLE,
    size: 15,
    headH: 44,
    rowH: 44,
  };

  return {
    id: "tests",
    title: "Test Cases and Conclusion",
    notes:
      "Show that every test case gives the expected result, including the boundary values 100 and 200 and " +
      "the invalid input −5. Close with the three takeaways and invite questions.",
    elements: [
      ...chrome(6, "05 · TESTING", "Test Cases and Conclusion"),
      heading({ x: 64, y: 160, w: 640, h: 32 }, "Test cases"),
      tests,
      rect({ x: 64, y: 538, w: 6, h: 20 }, T.amber, { radius: 3 }),
      text(
        { x: 82, y: 532, w: 622, h: 44 },
        "100 and 200 are boundary values — they test exactly where the slab rate changes.",
        "body",
        15,
        T.ink3,
      ),
      heading({ x: 760, y: 160, w: 456, h: 32 }, "Key takeaways"),
      {
        type: "list",
        box: { x: 760, y: 204, w: 456, h: 252 },
        items: TAKEAWAYS,
        numbered: true,
        size: 16,
        color: T.ink2,
        rowH: 84,
      },
      rect({ x: 760, y: 490, w: 456, h: 88 }, T.ink, { radius: 10 }),
      text(
        { x: 784, y: 490, w: 408, h: 88 },
        "Thank you — questions are welcome.",
        "body",
        20,
        T.bg,
        { bold: true, valign: "middle" },
      ),
    ],
  };
}

export function buildSlides(presenter: string): SlideSpec[] {
  return [titleSlide(presenter.trim()), aboutSlide(), predictorSlide(), alertsSlide(), savingSlide(), testsSlide()];
}
