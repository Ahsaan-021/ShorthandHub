import { ImageResponse } from "next/og";
import { APP_NAME } from "@/lib/constants";

export const alt = `${APP_NAME}: type English, read it in Pitman shorthand`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The picture shown when a link to the site is shared.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#f8f9fd", padding: 72, color: "#142342" }}>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>{APP_NAME}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, lineHeight: 1.05 }}>Type English.</div>
          <div style={{ display: "flex", fontSize: 88, fontWeight: 700, lineHeight: 1.05 }}>Read it in Pitman.</div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 28, color: "#4b5a78" }}>Pitman New Era and Pitman 2000 outlines, with the rule behind each one.</div>
        </div>
        <div style={{ display: "flex", height: 6, background: "#142342", width: 360 }} />
      </div>
    ),
    size,
  );
}
