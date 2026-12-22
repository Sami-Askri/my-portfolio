import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** White type on black, beside the homepage's network. */
export async function ogCard({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: string;
  sub: string;
}) {
  const net = await readFile(join(process.cwd(), "src/lib/og-network.png"));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        background: "#0a0a0a",
        color: "#f4f1ee",
        padding: "44px 56px",
        position: "relative",
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: rendered to a PNG */}
      <img
        src={`data:image/png;base64,${net.toString("base64")}`}
        alt=""
        width={1200}
        height={630}
        style={{ position: "absolute", left: 0, top: 0 }}
      />
      <div style={{ fontSize: 27, color: "#ff5a1f" }}>{kicker}</div>
      <div
        style={{
          fontSize: title.length > 34 ? 58 : 72,
          lineHeight: 1.05,
          letterSpacing: -2,
          marginTop: 20,
          maxWidth: 620,
        }}
      >
        {title}
      </div>
      <div
        style={{ fontSize: 27, marginTop: 22, maxWidth: 560, color: "#c4bfba" }}
      >
        {sub}
      </div>
    </div>,
    OG_SIZE,
  );
}
