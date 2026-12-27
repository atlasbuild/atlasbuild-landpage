import { ImageResponse } from "next/og";
import { getMessages } from "next-intl/server";

export const runtime = "edge";
export const alt = "Atlas Build";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = await getMessages({ locale });
  const hero = messages.hero as { title: string };

  const footer = messages.footer as { tagline: string };

  return new ImageResponse(
    <div
      style={{
        height: "100%",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: 80,
        background: "#070c0a",
        color: "#e8dcc4",
      }}
    >
      <div style={{ fontSize: 40, color: "#d9b26a" }}>Atlas Build</div>
      <div style={{ fontSize: 76, lineHeight: 1.12, maxWidth: 980 }}>
        {hero.title.replace(/<[^>]+>/g, "")}
      </div>
      <div style={{ fontSize: 28, color: "#94a396" }}>{footer.tagline}</div>
    </div>,
    size,
  );
}
