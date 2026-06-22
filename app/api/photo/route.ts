import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "travel";
  const w = req.nextUrl.searchParams.get("w") || "400";
  const h = req.nextUrl.searchParams.get("h") || "300";
  const index = Math.abs(parseInt(req.nextUrl.searchParams.get("seed") || "0", 10)) || 0;

  const seed = q.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20) || "travel";
  const fallback = `https://picsum.photos/seed/${seed}${index}/${w}/${h}`;

  // 1. Pexels (best quality — landscape, curated travel photos)
  const pexelsKey = process.env.PEXELS_API_KEY;
  if (pexelsKey) {
    try {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(q)}&per_page=8&orientation=landscape`,
        { headers: { Authorization: pexelsKey }, next: { revalidate: 86400 } }
      );
      if (res.ok) {
        const data = await res.json();
        const photos = data.photos ?? [];
        const photoUrl = photos[index % photos.length]?.src?.large;
        if (photoUrl) return NextResponse.redirect(photoUrl);
      }
    } catch { /* fall through */ }
  }

  // 2. Wikipedia fallback (free, no key, real landmark photos)
  try {
    const cleanTitle = q.replace(/ hotel room$/, "").replace(/ city$/, "");

    // Try an exact-title summary lookup first (fast path).
    const directRes = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`,
      { next: { revalidate: 86400 } }
    );
    if (directRes.ok) {
      const data = await directRes.json();
      const url = data.thumbnail?.source ?? data.originalimage?.source;
      if (url) return NextResponse.redirect(url);
    }

    // Exact title didn't resolve — search for the closest matching article
    // and fetch its summary instead, so misspelled/non-canonical place names
    // (e.g. specific restaurants, minor landmarks) still get a real photo.
    const searchRes = await fetch(
      `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanTitle)}&srlimit=1&format=json&origin=*`,
      { next: { revalidate: 86400 } }
    );
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const bestTitle = searchData.query?.search?.[0]?.title;
      if (bestTitle) {
        const summaryRes = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(bestTitle)}`,
          { next: { revalidate: 86400 } }
        );
        if (summaryRes.ok) {
          const data = await summaryRes.json();
          const url = data.thumbnail?.source ?? data.originalimage?.source;
          if (url) return NextResponse.redirect(url);
        }
      }
    }
  } catch { /* fall through */ }

  // 3. Final fallback: picsum (always loads)
  return NextResponse.redirect(fallback);
}
