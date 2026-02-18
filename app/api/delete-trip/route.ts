import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";

export async function DELETE(req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const id = parseInt(req.nextUrl.searchParams.get("id") ?? "");
  if (isNaN(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const user = await db.user.findUnique({ where: { clerkId: userId } });
  if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

  // Verify ownership before deleting
  const trip = await db.trip.findUnique({ where: { id } });
  if (!trip || trip.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.trip.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
