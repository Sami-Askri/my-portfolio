import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = { width: 1200, height: 630 };

/** Black type on orange, with the robot crew along the bottom. */
export async function ogCard({
  kicker,
  title,
  sub,
}: {
  kicker: string;
  title: string;
  sub: string;
}) {
  const crew = await readFile(join(process.cwd(), "src/lib/og-crew.png"));
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: "#ff5a1f",
        color: "#120d0a",
        padding: "44px 56px",
        position: "relative",
      }}
    >
      {/* biome-ignore lint/performance/noImgElement: rendered to a PNG */}
      <img
        src={`data:image/png;base64,${crew.toString("base64")}`}
        alt=""
        width={1200}
        height={340}
        style={{ position: "absolute", left: 0, bottom: 0 }}
      />
      <div style={{ fontSize: 27 }}>{kicker}</div>
      <div
        style={{
          fontSize: title.length > 34 ? 66 : 84,
          fontWeight: 700,
          lineHeight: 1,
          letterSpacing: -3,
          marginTop: 14,
          textShadow: "1px 0 0 #120d0a",
        }}
      >
        {title}
      </div>
      <div style={{ fontSize: 28, marginTop: 14 }}>{sub}</div>
    </div>,
    OG_SIZE,
  );
}
