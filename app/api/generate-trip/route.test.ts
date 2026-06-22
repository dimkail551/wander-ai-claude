import { describe, it, expect, vi, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'

const { protectMock, createMock } = vi.hoisted(() => ({
  protectMock: vi.fn(),
  createMock: vi.fn(),
}))

vi.mock('@clerk/nextjs/server', () => ({
  auth: vi.fn(),
}))

vi.mock('@arcjet/next', () => ({
  default: vi.fn(() => ({ protect: protectMock })),
  tokenBucket: vi.fn(),
}))

vi.mock('openai', () => ({
  default: class {
    chat = { completions: { create: createMock } }
  },
}))

import { auth } from '@clerk/nextjs/server'
import { POST } from './route'

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/generate-trip', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

describe('POST /api/generate-trip', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('returns 401 when the user is not authenticated', async () => {
    vi.mocked(auth).mockResolvedValue({ userId: null } as never)

    const res = await POST(makeRequest({ messages: [] }))

    expect(res.status).toBe(401)
  })

  it('returns 429 when the rate limit is exceeded', async () => {
    vi.mocked(auth).mockResolvedValue({ userId: 'user_1' } as never)
    protectMock.mockResolvedValue({ isDenied: () => true })

    const res = await POST(makeRequest({ messages: [] }))

    expect(res.status).toBe(429)
  })

  it('returns the parsed trip plan on success', async () => {
    vi.mocked(auth).mockResolvedValue({ userId: 'user_1' } as never)
    protectMock.mockResolvedValue({ isDenied: () => false })
    const tripPlan = {
      tripDetails: { destination: 'Paris' },
      hotels: [],
      itinerary: [],
    }
    createMock.mockResolvedValue({
      choices: [{ message: { content: JSON.stringify(tripPlan) } }],
    })

    const res = await POST(makeRequest({ messages: [{ role: 'user', content: 'Plan a trip' }] }))
    const json = await res.json()

    expect(res.status).toBe(200)
    expect(json.tripDetails.destination).toBe('Paris')
  })

  it('returns 500 when the AI call throws', async () => {
    vi.mocked(auth).mockResolvedValue({ userId: 'user_1' } as never)
    protectMock.mockResolvedValue({ isDenied: () => false })
    createMock.mockRejectedValue(new Error('upstream failure'))

    const res = await POST(makeRequest({ messages: [] }))

    expect(res.status).toBe(500)
  })
})
