import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('@/lib/db', () => ({
  db: {
    trip: { findUnique: vi.fn() },
    user: { findUnique: vi.fn() },
  },
}))

import { db } from '@/lib/db'
import { getOwnedTrip } from './trips'

describe('getOwnedTrip', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns null for a non-numeric id', async () => {
    expect(await getOwnedTrip(NaN, 'clerk_1')).toBeNull()
    expect(db.trip.findUnique).not.toHaveBeenCalled()
  })

  it('returns null when the trip does not exist', async () => {
    vi.mocked(db.trip.findUnique).mockResolvedValue(null)
    expect(await getOwnedTrip(1, 'clerk_1')).toBeNull()
  })

  it('returns null when the trip belongs to a different user', async () => {
    vi.mocked(db.trip.findUnique).mockResolvedValue({ id: 1, userId: 2 } as never)
    vi.mocked(db.user.findUnique).mockResolvedValue({ id: 1, clerkId: 'clerk_1' } as never)
    expect(await getOwnedTrip(1, 'clerk_1')).toBeNull()
  })

  it('returns null when the requesting user has no account', async () => {
    vi.mocked(db.trip.findUnique).mockResolvedValue({ id: 1, userId: 1 } as never)
    vi.mocked(db.user.findUnique).mockResolvedValue(null)
    expect(await getOwnedTrip(1, 'clerk_1')).toBeNull()
  })

  it('returns the trip when owned by the requesting user', async () => {
    vi.mocked(db.trip.findUnique).mockResolvedValue({ id: 1, userId: 1 } as never)
    vi.mocked(db.user.findUnique).mockResolvedValue({ id: 1, clerkId: 'clerk_1' } as never)
    const trip = await getOwnedTrip(1, 'clerk_1')
    expect(trip).toEqual({ id: 1, userId: 1 })
  })
})
