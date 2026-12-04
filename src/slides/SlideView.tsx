import type { CSSProperties } from "react";
import { SLIDE_H, SLIDE_W, T, TONE } from "./theme";
import type { Box, FontKind, ListEl, SlideElement, SlideSpec, TableEl, TextEl, VAlign } from "./spec";

const FONT: Record<FontKind, string> = {
  heading: "var(--font-display)",
  body: "var(--font-sans)",
  mono: "var(--font-mono)",
};

const VALIGN: Record<VAlign, CSSProperties["justifyContent"]> = {
  top: "flex-start",
  middle: "center",
  bottom: "flex-end",
};

const hex = (color: string) => `#${color}`;
const boxStyle = (box: Box): CSSProperties => ({
  position: "absolute",
  left: box.x,
  top: box.y,
  width: box.w,
  height: box.h,
});

/* Keep these in sync with pptx.ts so the PowerPoint matches the screen. */
const MARKER = 28;

function TextView({ el }: { el: TextEl }) {
  return (
    <div
      style={{
        ...boxStyle(el.box),
        display: "flex",
        flexDirection: "column",
        justifyContent: VALIGN[el.valign ?? "top"],
        fontFamily: FONT[el.font],
        fontSize: el.size,
        fontWeight: el.bold ? 700 : 400,
        color: hex(el.color),
        textAlign: el.align ?? "left",
        lineHeight: el.line ?? 1.3,
        letterSpacing: el.spacing ? `${el.spacing}em` : undefined,
        overflowWrap: "anywhere",
      }}
    >
      {el.text.split("\n").map((line, i) => (
        <span key={i}>{line}</span>
      ))}
    </div>
  );
}

function ListView({ el }: { el: ListEl }) {
  const lineHeight = el.size * 1.3;
  const textLeft = el.numbered ? MARKER + 16 : 26;
  const textTop = el.numbered ? (MARKER - lineHeight) / 2 : 12 - lineHeight / 2;

  return (
    <div style={{ ...boxStyle(el.box) }}>
      {el.items.map((item, i) => (
        <div
          key={i}
          style={{ position: "absolute", left: 0, top: i * el.rowH, width: "100%", height: el.rowH }}
        >
          {el.numbered ? (
            <span
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: MARKER,
                height: MARKER,
                borderRadius: "50%",
                background: hex(T.ink),
                color: hex(T.bg),
                fontFamily: FONT.mono,
                fontSize: 13,
                fontWeight: 700,
                display: "grid",
                placeItems: "center",
              }}
            >
              {i + 1}
            </span>
          ) : (
            <span
              style={{ position: "absolute", left: 4, top: 7, width: 10, height: 10, background: hex(T.amber) }}
            />
          )}
          <span
            style={{
              position: "absolute",
              left: textLeft,
              top: textTop,
              right: 0,
              fontFamily: FONT.body,
              fontSize: el.size,
              lineHeight: 1.3,
              color: hex(el.color),
            }}
          >
            {item}
          </span>
        </div>
      ))}
    </div>
  );
}

function TableView({ el }: { el: TableEl }) {
  return (
    <table style={{ ...boxStyle(el.box), tableLayout: "fixed", fontSize: el.size, fontFamily: FONT.body }}>
      <thead>
        <tr style={{ height: el.headH }}>
          {el.head.map((cell, c) => (
            <th
              key={c}
              style={{
                width: el.colW[c],
                padding: "0 8px",
                textAlign: "left",
                fontWeight: 600,
                fontSize: el.size - 2,
                color: hex(T.ink3),
                borderBottom: `1.5px solid ${hex(T.lineStrong)}`,
              }}
            >
              {cell}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {el.rows.map((row, r) => (
          <tr key={r} style={{ height: el.rowH }}>
            {row.cells.map((cell, c) => (
              <td
                key={c}
                style={{
                  padding: "0 8px",
                  color: c === 0 ? hex(row.tone ? TONE[row.tone].deep : T.ink) : hex(T.ink2),
                  fontWeight: c === 0 ? 600 : 400,
                  borderBottom: `1px solid ${hex(T.line)}`,
                }}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function ElementView({ el }: { el: SlideElement }) {
  switch (el.type) {
    case "rect":
      return (
        <div
          style={{
            ...boxStyle(el.box),
            background: hex(el.fill),
            borderRadius: el.radius,
            border: el.line ? `1px solid ${hex(el.line)}` : undefined,
          }}
        />
      );
    case "text":
      return <TextView el={el} />;
    case "list":
      return <ListView el={el} />;
    case "table":
      return <TableView el={el} />;
    case "image":
      return (
        <img
          src={el.src}
          alt={el.alt ?? ""}
          draggable={false}
          style={{ ...boxStyle(el.box), objectFit: "cover", borderRadius: el.radius }}
        />
      );
  }
}

/** Draws one slide spec at its native 1280 x 720 size. */
export function SlideView({ slide }: { slide: SlideSpec }) {
  return (
    <div
      className="select-text overflow-hidden"
      style={{ position: "relative", width: SLIDE_W, height: SLIDE_H, background: hex(T.bg), color: hex(T.ink) }}
    >
      {slide.elements.map((el, i) => (
        <ElementView key={i} el={el} />
      ))}
    </div>
  );
}
