import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const shareSize = { width: 1200, height: 630 };

/**
 * The picture shown when a page without one of its own is sent on WhatsApp or
 * posted somewhere: its title in our type on lilac.
 */
export async function sharePicture(title: string, note: string) {
  // Each path is written out in full: only then does the build see the files
  // and send them along with the page.
  const [ojuju, commissioner, logo] = await Promise.all([
    readFile(join(process.cwd(), "assets/og/ojuju-800.ttf")),
    readFile(join(process.cwd(), "assets/og/commissioner-700.ttf")),
    readFile(join(process.cwd(), "public/logo-mark.svg")),
  ]);
  const size = title.length > 70 ? 62 : title.length > 40 ? 74 : 92;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "58px 64px",
          background: "#cdb8ff",
          color: "#0b3528",
          fontFamily: "Commissioner",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 31 }}>
          {/* eslint-disable-next-line @next/next/no-img-element -- next/image doesn't work inside a drawn picture */}
          <img src={`data:image/svg+xml;base64,${logo.toString("base64")}`} width={62} height={62} alt="" />
          NOBS AGENT
        </div>
        <div style={{ display: "flex", fontFamily: "Ojuju", fontSize: size, lineHeight: 1.06, maxWidth: 1040 }}>
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 29 }}>{note}</div>
      </div>
    ),
    {
      ...shareSize,
      fonts: [
        { name: "Ojuju", data: ojuju, weight: 800 },
        { name: "Commissioner", data: commissioner, weight: 700 },
      ],
    },
  );
}
