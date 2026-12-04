import type { Tone } from "../lib/billing";

/**
 * A slide is described once as a list of absolutely positioned elements on a
 * 1280 x 720 canvas. The same spec is drawn by React (on-screen deck) and by
 * pptxgenjs (downloadable PowerPoint), so both versions stay identical.
 */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export type FontKind = "heading" | "body" | "mono";
export type HAlign = "left" | "center" | "right";
export type VAlign = "top" | "middle" | "bottom";

export interface RectEl {
  type: "rect";
  box: Box;
  fill: string;
  radius?: number;
  line?: string;
}

export interface TextEl {
  type: "text";
  box: Box;
  /** "\n" starts a new paragraph */
  text: string;
  font: FontKind;
  size: number;
  bold?: boolean;
  color: string;
  align?: HAlign;
  valign?: VAlign;
  /** line-height multiplier (default 1.3) */
  line?: number;
  /** letter spacing in em */
  spacing?: number;
}

export interface ListEl {
  type: "list";
  box: Box;
  items: string[];
  numbered: boolean;
  size: number;
  color: string;
  rowH: number;
}

export interface TableRow {
  cells: string[];
  /** colours the first cell */
  tone?: Tone;
}

export interface TableEl {
  type: "table";
  box: Box;
  colW: number[];
  head: string[];
  rows: TableRow[];
  size: number;
  headH: number;
  rowH: number;
}

export interface ImageEl {
  type: "image";
  box: Box;
  src: string;
  radius?: number;
  alt?: string;
}

export type SlideElement = RectEl | TextEl | ListEl | TableEl | ImageEl;

export interface SlideSpec {
  id: string;
  title: string;
  /** speaker notes, included in the PowerPoint file */
  notes: string;
  elements: SlideElement[];
}
