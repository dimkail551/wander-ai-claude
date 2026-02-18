import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "travel";
  const w = req.nextUrl.searchParams.get("w") || "400";
  const h = req.nextUrl.searchParams.get("h") || "300";

  const seed = q.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20) || "travel";
  const fallback = `https://picsum.photos/seed/${seed}/${w}/${h}`;

  // 1. Pexels (best quality — landscape, curated travel photos)
  const pexelsKey = process.env.PEXELS_API_KEY;
  if (pexelsKey) {
    try {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=1&orientation=landscape`,
        { headers: { Authorization: pexelsKey }, next: { revalidate: 86400 } }
      );
      if (res.ok) {
        const data = await res.json();
        const photoUrl = data.photos?.[0]?.src?.large;
        if (photoUrl) return NextResponse.redirect(photoUrl);
      }
    } catch { /* fall through */ }
  }

  // 2. Wikipedia fallback (free, no key, real landmark photos)
  try {
    const cleanTitle = q.replace(/ hotel room$/, "").replace(/ city$/, "");
    const wikiRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`,
      { next: { revalidate: 86400 } }
    );
    if (wikiRes.ok) {
      const data = await wikiRes.json();
      const url = data.thumbnail?.source ?? data.originalimage?.source;
      if (url) return NextResponse.redirect(url);
    }
  } catch { /* fall through */ }

  // 3. Final fallback: picsum (always loads)
  return NextResponse.redirect(fallback);
}
