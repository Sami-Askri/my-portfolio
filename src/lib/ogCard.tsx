import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

// A deterministic little "network" so every card has the same backdrop.
const LAYERS = [4, 7, 9, 6, 1];
const NODES = LAYERS.map((n, li) =>
  Array.from({ length: n }, (_, i) => ({
    x: 720 + li * 105,
    y: 315 + (i - (n - 1) / 2) * 52,
  })),
);

export function ogCard({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: string;
  sub: string;
}) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#0b0e13",
        color: "#e8edf2",
        fontFamily: "sans-serif",
        position: "relative",
      }}
    >
      <svg
        width="1200"
        height="630"
        style={{ position: "absolute", left: 0, top: 0 }}
        aria-hidden="true"
      >
        <title>network</title>
        {NODES.slice(0, -1).flatMap((layer, li) =>
          layer.flatMap((a, i) =>
            NODES[li + 1].map((b, j) => (
              <line
                key={`${a.x},${a.y}-${b.x},${b.y}`}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={(i + j + li) % 5 === 0 ? "#ff6b4a" : "#2a3644"}
                strokeWidth={(i + j + li) % 5 === 0 ? 2 : 1}
              />
            )),
          ),
        )}
        {NODES.flatMap((layer, li) =>
          layer.map((n, i) => (
            <circle
              key={`${n.x},${n.y}`}
              cx={n.x}
              cy={n.y}
              r={li === 2 && i % 2 === 0 ? 11 : 6}
              fill={li === 2 && i % 2 === 0 ? "#ff6b4a" : "#3a4656"}
            />
          )),
        )}
      </svg>
      <div
        style={{
          position: "absolute",
          left: 0,
          top: 0,
          width: 760,
          height: 630,
          background: "linear-gradient(90deg, #0b0e13 70%, rgba(11,14,19,0))",
        }}
      />
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          padding: "72px",
          width: 720,
          position: "relative",
        }}
      >
        <div style={{ color: "#5fd3c4", fontSize: 28 }}>{kicker}</div>
        <div
          style={{
            fontSize: title.length > 40 ? 58 : 68,
            fontWeight: 700,
            lineHeight: 1.08,
            marginTop: 22,
          }}
        >
          {title}
        </div>
        <div
          style={{
            color: "#c3ccd6",
            fontSize: 28,
            marginTop: 26,
            lineHeight: 1.35,
          }}
        >
          {sub}
        </div>
        <div style={{ marginTop: "auto", color: "#93a0b0", fontSize: 26 }}>
          samiaskri.com
        </div>
      </div>
    </div>,
    OG_SIZE,
  );
}
