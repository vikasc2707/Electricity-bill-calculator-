import PptxGenJS from "pptxgenjs";
import { buildSlides } from "./content";
import { PPTX_FONT, T, TONE } from "./theme";
import type { Box, HAlign, ImageEl, ListEl, SlideElement, TableEl, VAlign } from "./spec";

/** Slide canvas is 1280 x 720 px and the deck uses the 13.333 x 7.5 in wide layout, so 96 px = 1 inch. */
const px = (value: number): number => Math.round((value / 96) * 10000) / 10000;

const MARKER = 28;

export const PPTX_FILENAME = "Electricity-Bill-Calculator.pptx";
export const PPTX_MIME = "application/vnd.openxmlformats-officedocument.presentationml.presentation";

type Slide = PptxGenJS.Slide;

function drawRect(slide: Slide, pptx: PptxGenJS, box: Box, fill: string, radius = 0, line?: string) {
  const options: PptxGenJS.ShapeProps = {
    x: px(box.x),
    y: px(box.y),
    w: px(box.w),
    h: px(box.h),
    fill: { color: fill },
  };
  if (line) options.line = { color: line, width: 1 };
  if (radius > 0) options.rectRadius = Math.min(0.5, radius / Math.min(box.w, box.h));
  slide.addShape(radius > 0 ? pptx.ShapeType.roundRect : pptx.ShapeType.rect, options);
}

interface TextStyle {
  font: string;
  size: number;
  bold?: boolean;
  color: string;
  align?: HAlign;
  valign?: VAlign;
  line?: number;
  spacing?: number;
}

function drawText(slide: Slide, box: Box, paragraphs: string[], style: TextStyle) {
  const options: PptxGenJS.TextPropsOptions = {
    x: px(box.x),
    y: px(box.y),
    w: px(box.w),
    h: px(box.h),
    fontFace: style.font,
    fontSize: style.size * 0.75,
    bold: !!style.bold,
    color: style.color,
    align: style.align ?? "left",
    valign: style.valign ?? "top",
    margin: 0,
    // PowerPoint's "multiple" is relative to the font's natural line height (~1.2 x size).
    lineSpacingMultiple: Math.round(((style.line ?? 1.3) / 1.2) * 100) / 100,
    charSpacing: style.spacing ? Math.round(style.spacing * style.size * 0.75 * 10) / 10 : 0,
  };

  if (paragraphs.length === 1) {
    slide.addText(paragraphs[0], options);
    return;
  }

  slide.addText(
    paragraphs.map((value, i) => ({ text: value, options: { breakLine: i < paragraphs.length - 1 } })),
    options,
  );
}

function drawList(slide: Slide, pptx: PptxGenJS, el: ListEl) {
  const lineHeight = el.size * 1.3;
  const offset = el.numbered ? MARKER + 16 : 26;
  const textTop = el.numbered ? (MARKER - lineHeight) / 2 : 12 - lineHeight / 2;

  el.items.forEach((item, i) => {
    const rowY = el.box.y + i * el.rowH;

    if (el.numbered) {
      slide.addText(String(i + 1), {
        shape: pptx.ShapeType.ellipse,
        x: px(el.box.x),
        y: px(rowY),
        w: px(MARKER),
        h: px(MARKER),
        fill: { color: T.ink },
        color: T.bg,
        fontFace: PPTX_FONT.mono,
        fontSize: 10,
        bold: true,
        align: "center",
        valign: "middle",
        margin: 0,
      });
    } else {
      slide.addShape(pptx.ShapeType.rect, {
        x: px(el.box.x + 4),
        y: px(rowY + 7),
        w: px(10),
        h: px(10),
        fill: { color: T.amber },
      });
    }

    slide.addText(item, {
      x: px(el.box.x + offset),
      y: px(rowY + textTop),
      w: px(el.box.w - offset),
      h: px(el.rowH - textTop),
      fontFace: PPTX_FONT.body,
      fontSize: el.size * 0.75,
      color: el.color,
      valign: "top",
      margin: 0,
      lineSpacingMultiple: 1.1,
    });
  });
}

function drawTable(slide: Slide, el: TableEl) {
  const none = { type: "none" as const };
  const rule = { type: "solid" as const, pt: 0.75, color: T.line };
  const strong = { type: "solid" as const, pt: 1.25, color: T.lineStrong };

  const headRow: PptxGenJS.TableRow = el.head.map((cell) => ({
    text: cell,
    options: { bold: true, color: T.ink3, fontSize: el.size * 0.75 - 1.5, border: [none, none, strong, none] },
  }));

  const bodyRows: PptxGenJS.TableRow[] = el.rows.map((row) =>
    row.cells.map((cell, c) => ({
      text: cell,
      options: {
        bold: c === 0,
        color: c === 0 ? (row.tone ? TONE[row.tone].deep : T.ink) : T.ink2,
        border: [none, none, rule, none],
      },
    })),
  );

  slide.addTable([headRow, ...bodyRows], {
    x: px(el.box.x),
    y: px(el.box.y),
    w: px(el.box.w),
    colW: el.colW.map(px),
    rowH: [px(el.headH), ...el.rows.map(() => px(el.rowH))],
    fontFace: PPTX_FONT.body,
    fontSize: el.size * 0.75,
    valign: "middle",
    margin: 0.08,
    autoPage: false,
  });
}

function drawImage(slide: Slide, el: ImageEl) {
  const source = el.src.startsWith("data:")
    ? { data: el.src.replace(/^data:/, "") }
    : { path: el.src };

  slide.addImage({
    ...source,
    x: px(el.box.x),
    y: px(el.box.y),
    w: px(el.box.w),
    h: px(el.box.h),
    sizing: { type: "cover", w: px(el.box.w), h: px(el.box.h) },
    altText: el.alt,
  });
}

function drawElement(slide: Slide, pptx: PptxGenJS, el: SlideElement) {
  switch (el.type) {
    case "rect":
      drawRect(slide, pptx, el.box, el.fill, el.radius ?? 0, el.line);
      break;
    case "text":
      drawText(slide, el.box, el.text.split("\n"), {
        font: PPTX_FONT[el.font],
        size: el.size,
        bold: el.bold,
        color: el.color,
        align: el.align,
        valign: el.valign,
        line: el.line,
        spacing: el.spacing,
      });
      break;
    case "list":
      drawList(slide, pptx, el);
      break;
    case "table":
      drawTable(slide, el);
      break;
    case "image":
      drawImage(slide, el);
      break;
  }
}

/** Builds the whole presentation. Call `write()` on the result to serialise it. */
export function createDeck(presenter: string): PptxGenJS {
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  pptx.title = "Electricity Bill Calculator";
  pptx.subject = "Bill calculator, future bill predictor, smart bill alerts, saving challenge and test cases";
  pptx.author = presenter.trim() || "Electricity Bill Calculator";

  for (const spec of buildSlides(presenter)) {
    const slide = pptx.addSlide();
    slide.background = { color: T.bg };
    spec.elements.forEach((el) => drawElement(slide, pptx, el));
    slide.addNotes(spec.notes);
  }

  return pptx;
}

export async function buildPptxBlob(presenter: string): Promise<Blob> {
  const output = await createDeck(presenter).write({ outputType: "blob" });
  // Re-wrap so the file carries the PowerPoint MIME type instead of JSZip's generic "application/zip".
  return new Blob([output as BlobPart], { type: PPTX_MIME });
}
