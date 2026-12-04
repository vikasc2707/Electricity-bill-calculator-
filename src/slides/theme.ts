/** Shared slide geometry + palette. Colours are hex without "#" so pptxgenjs can use them directly. */

export const SLIDE_W = 1280;
export const SLIDE_H = 720;

export const T = {
  bg: "FBF9F3",
  white: "FFFFFF",
  cream: "E9E1CF",
  line: "D9D0BD",
  lineStrong: "B8AC93",
  ink: "1C2530",
  ink2: "3B4754",
  ink3: "5B6572",
  amber: "E2A23B",
  amberSoft: "F8EBCF",
  amberDeep: "8A5607",
  teal: "1F7A6D",
  tealDeep: "145A50",
  brick: "C6502F",
  brickDeep: "9A3C22",
  code: "1B232D",
  codeText: "E8E2D4",
} as const;

export const TONE = {
  teal: { main: T.teal, deep: T.tealDeep },
  amber: { main: T.amber, deep: T.amberDeep },
  brick: { main: T.brick, deep: T.brickDeep },
} as const;

/** Fonts used in the exported PowerPoint file (available with Microsoft Office on Windows and macOS). */
export const PPTX_FONT = {
  heading: "Georgia",
  body: "Calibri",
  mono: "Consolas",
} as const;
