import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { getOwnedTrip } from "@/lib/trips";

export async function PATCH(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id, tripData } = await req.json();
  const tripId = parseInt(id);
  if (isNaN(tripId)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const trip = await getOwnedTrip(tripId, userId);
  if (!trip) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await db.trip.update({ where: { id: tripId }, data: { tripData } });
  return NextResponse.json({ success: true });
}
