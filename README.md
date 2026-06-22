# WanderAI — AI Trip Planner

WanderAI is a conversational AI travel agent: a chat interface gathers trip preferences one question at a time, then an LLM generates a complete itinerary (hotels, day-by-day plan, geo-coordinates) which is saved to a database and rendered as a shareable trip page with an interactive 3D map.

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router, Turbopack) | Server components for data-bound pages (`view-trip`), client components for interactive chat/map |
| Auth | Clerk | Session handling + `auth()` in both middleware and server components/route handlers |
| Database | PostgreSQL (Neon) via Prisma | `User` / `Trip` models; `Trip.tripData` stores the AI's full itinerary as `Json` |
| AI | OpenRouter (`google/gemini-2.5-flash-lite`) via the `openai` SDK | OpenAI-compatible API, lets the model be swapped without touching call sites |
| Rate limiting | Arcjet (`tokenBucket`) | Caps AI-cost-incurring endpoints per user |
| Map | Mapbox GL / react-map-gl | 3D globe during chat, flat map with markers on the trip page |
| Images | Pexels API → Wikipedia → picsum.photos fallback chain | Best-effort relevant photos without a paid image API requirement |
| State | Zustand (`store/tripStore.ts`) | Shares trip-in-progress state between the chat, map, and summary panel during creation |
| Tests | Vitest | Unit tests for pure logic and mocked API routes (see below) |

## Architecture / request flow

```
1. User chats in ChatBox →  POST /api/aimodel
   - System prompt asks one question at a time (source, destination, group size,
     budget, duration, interests, special requirements)
   - Returns { resp, ui, destination } as strict JSON
   - "ui" tells the client which interactive widget to render (budget picker,
     day counter, etc.) instead of free text input
   - "destination" is echoed back as soon as it's known, so the map can fly to
     it mid-conversation — before the full itinerary exists

2. Once all questions are answered →  POST /api/generate-trip
   - A second, larger system prompt takes the full conversation and returns a
     complete structured plan: tripDetails, 3 hotels, and a day-by-day itinerary
     with real named places and geo-coordinates

3. The trip is persisted →  POST /api/save-trip  (creates a row)
                              PATCH /api/update-trip (used by "Edit Trip", re-saves
                              after a regeneration with tweaked budget/duration/interests)

4. /view-trip/[id] (server component) loads the saved trip, verifies the
   requesting user owns it (see "Security" below), and renders hotels,
   itinerary, an estimated budget breakdown, and a Mapbox map with markers.
```

## AI prompting decisions

- **Strict JSON mode, not free text.** Both `/api/aimodel` and `/api/generate-trip` use `response_format: { type: 'json_object' }` with an explicit schema in the system prompt. This lets the frontend treat the AI's reply as structured data (drive which UI widget to show, populate map markers) instead of parsing prose.
- **One question at a time, server-driven UI.** The chat model decides *which* generative UI component to show (`ui: "budget" | "groupSize" | "tripDuration" | "final" | "none"`) rather than the frontend guessing from free text. This keeps the conversation flow logic in one place (the prompt) instead of duplicated client-side regex.
- **Real, named places — not categories.** Early versions returned generic placeholders like `"a local market"` or `"souvenir shop"`, which don't resolve to anything on Google Maps. The prompt now requires every `placeName` to be a real, specific, named establishment that exists in the destination.
- **Interest-dominance rule.** A nightlife-focused trip was initially generated with mostly generic daytime sightseeing and only one or two relevant stops. The prompt now requires that *at least two of each day's time slots* reflect the stated interests, and adds a conditional "Late Night" time slot (real named bars/clubs) specifically when the interests mention nightlife/clubbing — without forcing that slot onto unrelated trip types.
- **Model choice.** `google/gemini-2.5-flash-lite` was chosen for cost/latency over reasoning-heavy models, since this task is closer to structured extraction + templated generation than open-ended reasoning. The original model pinned in the project (`google/gemini-2.0-flash-lite-001`) had been deprecated by OpenRouter and silently 404'd in production — model IDs on OpenRouter are not permanent and should be re-verified periodically against `GET /api/v1/models`.

## Security notes

- `view-trip/[id]` checks both authentication **and** ownership (`lib/trips.ts#getOwnedTrip`) — a signed-in user cannot view another user's trip by guessing/incrementing the numeric ID. The same check is reused by `delete-trip` and `update-trip`.
- Because of this, there is no public "Share" link feature — a trip page is only ever viewable by its owner. The "Download PDF" button on the trip page is a placeholder for now (shows a toast, generates nothing) — it's the planned way to get a trip out of the app to share, without needing a public/unguessable URL.
- `.env` is gitignored and was never committed; secrets are not embedded client-side except `NEXT_PUBLIC_*` keys, which are meant to be public (Clerk publishable key, Mapbox token).

## Environment variables

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_MAPBOX_TOKEN=
ARCJET_KEY=
OPENROUTER_API_KEY=
PEXELS_API_KEY=        # optional — falls back to Wikipedia, then picsum.photos
DATABASE_URL=          # Postgres connection string (Neon or any Postgres)
```

## Running locally

```bash
npm install
npx prisma generate
npm run dev
```

## Testing

```bash
npm test        # vitest — pure-function and mocked API-route tests
npm run lint    # eslint
npx tsc --noEmit
```

Tests cover:
- `lib/budget.ts` — price/duration/group-size parsing used by the budget breakdown
- `lib/trips.ts` — the ownership-check helper (owned / not found / wrong owner / no account)
- `app/api/aimodel`, `app/api/generate-trip` — auth rejection, rate-limit rejection, success, and upstream-failure paths (Clerk, Arcjet, and the OpenAI client are mocked; no real network/API calls are made)

## Known limitations

- Generated hotels/places are AI output, not verified against a real booking inventory — names and addresses can occasionally be approximate. The "Book" link searches Google for the hotel name + address + "booking.com" rather than deep-linking booking.com directly, since booking.com's own search-by-URL parameter was found to reject queries unpredictably regardless of formatting.
- `/api/generate-trip` is rate-limited to 5 calls/hour/user (the AI-cost-incurring step); `/api/aimodel` (chat) is limited to 60/hour/user.
- Image relevance depends on Pexels' text search; very specific/obscure named places without a Wikipedia article or strong stock-photo match may still get a generic but on-theme photo.
