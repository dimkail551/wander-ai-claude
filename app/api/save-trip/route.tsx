import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

export async function POST(req: NextRequest) {
  // Verify the caller is authenticated — never trust clerkId from the request body
  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userPrompt, tripData } = await req.json();

  try {
    const user = await db.user.findUnique({ where: { clerkId: userId } });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const trip = await db.trip.create({
      data: {
        userId: user.id,
        userPrompt,
        tripData,
      },
    });

    return NextResponse.json({ tripId: trip.id });
  } catch {
    return NextResponse.json({ error: "Failed to save trip." }, { status: 500 });
  }
}
