import { db } from '@/lib/db'

export async function getOwnedTrip(tripId: number, clerkUserId: string) {
  if (Number.isNaN(tripId)) return null

  const trip = await db.trip.findUnique({ where: { id: tripId } })
  if (!trip) return null

  const user = await db.user.findUnique({ where: { clerkId: clerkUserId } })
  if (!user || trip.userId !== user.id) return null

  return trip
}
