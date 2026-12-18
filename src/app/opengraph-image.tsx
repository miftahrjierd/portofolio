import { ImageResponse } from "next/og";
import { portfolioData } from "@/data/portfolio";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          backgroundColor: "#0a0a0a",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            fontSize: "24px",
            color: "#34d399",
          }}
        >
          <div
            style={{
              width: "14px",
              height: "14px",
              borderRadius: "9999px",
              backgroundColor: "#34d399",
            }}
          />
          <span>{portfolioData.statusBadge}</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "72px", fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1.05 }}>
            {portfolioData.name}
          </div>
          <div style={{ fontSize: "32px", color: "#a1a1aa", maxWidth: "920px", lineHeight: 1.35 }}>
            {portfolioData.headline}
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "22px", color: "#71717a" }}>
          <span>Information Systems · Universitas Negeri Semarang</span>
          <span>github.com/miftahrjierd</span>
        </div>
      </div>
    ),
    size
  );
}
