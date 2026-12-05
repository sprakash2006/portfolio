import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { profile } from "@/data/portfolio";

// The card shown when the site's link is shared (LinkedIn, WhatsApp, X, Slack…).
// Built once at build time; every page without its own image uses it.
export const alt = `${profile.name} — ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const photo = await readFile(join(process.cwd(), "public", profile.photo));
  const src = `data:image/jpeg;base64,${photo.toString("base64")}`;
  const domain = profile.site.replace(/^https?:\/\//, "");

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 90px",
          background: "#0a0a0a",
          color: "#fafafa",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 640 }}>
          <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, color: "#a1a1aa" }}>
            <span style={{ color: "#ef4444", marginRight: 12 }}>{"//"}</span>PORTFOLIO
          </div>
          <div style={{ display: "flex", marginTop: 24, fontSize: 92, fontWeight: 800, lineHeight: 1, letterSpacing: -3 }}>
            <span style={{ color: "#ef4444" }}>{profile.name[0]}</span>
            {profile.name.slice(1)}
          </div>
          <div style={{ marginTop: 22, fontSize: 40, color: "#d4d4d8" }}>{profile.role}</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              alignSelf: "flex-start",
              marginTop: 40,
              padding: "12px 24px",
              border: "2px solid #27272a",
              borderRadius: 999,
              fontSize: 26,
              color: "#e4e4e7",
            }}
          >
            <div style={{ width: 14, height: 14, borderRadius: 999, background: "#22c55e", marginRight: 14 }} />
            {profile.availability}
          </div>
          <div style={{ marginTop: 56, fontSize: 26, color: "#71717a" }}>{domain}</div>
        </div>

        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
        <img
          src={src}
          alt=""
          width={380}
          height={380}
          style={{ borderRadius: 999, border: "6px solid #ef4444", objectFit: "cover" }}
        />
      </div>
    ),
    size,
  );
}
