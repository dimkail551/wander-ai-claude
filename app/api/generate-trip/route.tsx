import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import arcjet, { tokenBucket } from "@arcjet/next";
import OpenAI from "openai";

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    tokenBucket({
      mode: "LIVE",
      characteristics: ["userId"],
      refillRate: 5,
      interval: 3600,   // 5 trip generations per hour per user
      capacity: 5,
    }),
  ],
});

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

const TRIP_GENERATION_PROMPT = `You are a travel planner. Based on the conversation history provided, extract all trip details and generate a complete travel plan.

Return ONLY a valid JSON object with this EXACT structure (no extra text):
{
  "tripDetails": {
    "source": "starting location",
    "destination": "destination city/country",
    "groupSize": "group description",
    "budget": "budget level",
    "duration": "X days",
    "interests": "list of interests",
    "specialRequirements": "any special requirements or None"
  },
  "hotels": [
    {
      "hotelName": "Hotel Name",
      "hotelAddress": "Full Address",
      "pricePerNight": "price range",
      "rating": 4.5,
      "description": "Brief description",
      "geoCoordinates": { "latitude": 0.0, "longitude": 0.0 }
    }
  ],
  "itinerary": [
    {
      "day": 1,
      "theme": "Day theme title",
      "plan": [
        {
          "time": "Morning",
          "placeName": "Place Name",
          "placeDetails": "What to do and see here",
          "ticketPricing": "Free or price range",
          "bestTimeToVisit": "Best visiting time",
          "geoCoordinates": { "latitude": 0.0, "longitude": 0.0 }
        }
      ]
    }
  ]
}

Rules:
- Generate exactly 3 hotel options matching the budget level
- Generate a full day-by-day itinerary (Morning, Afternoon, Evening per day) for the entire trip duration
- Use realistic geo-coordinates for all locations
- Match hotel prices and activity choices to the specified budget
- Make recommendations relevant to the stated travel interests`;

export async function POST(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const decision = await aj.protect(req, { userId, requested: 1 });
  if (decision.isDenied()) {
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
  }

  const { messages } = await req.json();

  try {
    const completion = await client.chat.completions.create({
      model: "google/gemini-2.0-flash-lite-001",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: TRIP_GENERATION_PROMPT },
        ...messages,
      ],
    });

    const content = completion.choices[0].message.content ?? "{}";
    return NextResponse.json(JSON.parse(content));
  } catch {
    return NextResponse.json({ error: "Trip generation failed. Please try again." }, { status: 500 });
  }
}
