import { ImageResponse } from "next/og";

export const alt = "Clutch — Never stranded.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "linear-gradient(135deg, #0D2B1F 0%, #116f51 50%, #1D9E75 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "64px",
              height: "64px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#1D9E75",
              borderRadius: "14px",
              border: "3px solid rgba(255,255,255,0.3)",
            }}
          >
            <span
              style={{ fontSize: "40px", fontWeight: 700, color: "white" }}
            >
              c
            </span>
          </div>
          <span
            style={{ fontSize: "64px", fontWeight: 800, color: "white" }}
          >
            Clutch
          </span>
        </div>
        <span
          style={{
            marginTop: "24px",
            fontSize: "32px",
            fontWeight: 500,
            color: "rgba(255,255,255,0.8)",
          }}
        >
          Never stranded.
        </span>
      </div>
    ),
    { ...size }
  );
}
