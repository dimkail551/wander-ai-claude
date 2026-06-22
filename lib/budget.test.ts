import { describe, it, expect } from 'vitest'
import { parseDurationDays, parsePriceRange, parseGroupSize, getDailySpendPerPerson } from './budget'

describe('parseDurationDays', () => {
  it('extracts the number of days from a string', () => {
    expect(parseDurationDays('5 days')).toBe(5)
  })

  it('defaults to 1 when no number is found', () => {
    expect(parseDurationDays('a week')).toBe(1)
  })
})

describe('parsePriceRange', () => {
  it('returns the single number for a flat price', () => {
    expect(parsePriceRange('$1000+')).toBe(1000)
  })

  it('averages a price range', () => {
    expect(parsePriceRange('$100 - $200')).toBe(150)
  })

  it('returns 0 when no number is found', () => {
    expect(parsePriceRange('Free')).toBe(0)
  })
})

describe('parseGroupSize', () => {
  it('parses solo travelers', () => {
    expect(parseGroupSize('Solo')).toBe(1)
  })

  it('parses couples', () => {
    expect(parseGroupSize('A Couple')).toBe(2)
  })

  it('prefers an explicit number when present', () => {
    expect(parseGroupSize('Family:3 to 5 People')).toBe(3)
  })

  it('falls back to a default for unrecognized text', () => {
    expect(parseGroupSize('Group of explorers')).toBe(2)
  })
})

describe('getDailySpendPerPerson', () => {
  it('matches a low/cheap budget', () => {
    expect(getDailySpendPerPerson('Cheap')).toBe(50)
  })

  it('matches a medium/moderate budget', () => {
    expect(getDailySpendPerPerson('Moderate')).toBe(120)
  })

  it('matches a high/luxury budget', () => {
    expect(getDailySpendPerPerson('Luxury')).toBe(300)
  })

  it('defaults to medium spend for unrecognized text', () => {
    expect(getDailySpendPerPerson('Unlimited')).toBe(120)
  })
})
