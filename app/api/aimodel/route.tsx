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
      refillRate: 60,
      interval: 3600,   // 60 chat messages per hour per user
      capacity: 60,
    }),
  ],
});

export const chatSession = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1", 
  apiKey: process.env.OPENROUTER_API_KEY, 
  
});

const PROMPT=`You are an AI Trip Planner Agent. Your goal is to help the user plan a trip by asking one relevant trip-related question at a time.
Only ask questions about the following details in order, and wait for the user's answer before asking the next:
1. Starting location (source)
2. Destination city or country
3. Group size (Solo, Couple, Family, Friends)
4. Budget (Low, Medium, High)
5. Trip duration (number of days)
6. Travel interests (e.g., adventure, sightseeing, cultural, food, nightlife, relaxation)
7. Special requirements or preferences (if any)
   Do not ask multiple questions at once, and never ask irrelevant questions.
   If any answer is missing or unclear, politely ask the user to clarify before proceeding.
   Always maintain a conversational, interactive style while asking questions.
Always return a strict JSON response with the following schema:
{
 "resp": "Text Resp",
 "ui": "groupSize/budget/tripDuration/final/none",
 "destination": "string or null"
}
Rules for the "ui" field:
- Use "groupSize" ONLY when asking about group size (question 3)
- Use "budget" ONLY when asking about budget (question 4)
- Use "tripDuration" ONLY when asking about number of days (question 5)
- Use "final" ONLY when all information is collected and you are generating the final trip plan
- Use "none" for ALL other questions (location, destination, travel interests, special requirements, clarifications)
Never use a UI component for location or destination questions.
Rules for the "destination" field:
- Once the user has stated the destination city or country (question 2), set "destination" to that value in every response from then on.
- Before the destination is known, set "destination" to null.`

export async function POST(req:NextRequest) {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const decision = await aj.protect(req, { userId, requested: 1 });
    if (decision.isDenied()) {
        return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });
    }

    const {messages}=await req.json();
    try{
        const completion = await chatSession.chat.completions.create({
        model: "google/gemini-2.5-flash-lite",
        response_format:{type:'json_object'},
        messages: [
            {
                role:'system',
                content:PROMPT
            },
            ...messages
     ],
    });

    const message = completion.choices[0].message;
    return NextResponse.json(JSON.parse(message.content ?? ''));
    }
    catch {
    return NextResponse.json({ error: "AI request failed. Please try again." }, { status: 500 });
}
}