export function parseDurationDays(duration: string): number {
  const match = duration.match(/\d+/)
  return match ? parseInt(match[0], 10) : 1
}

export function parsePriceRange(price: string): number {
  const numbers = (price.match(/\d+/g) ?? []).map(Number)
  if (numbers.length === 0) return 0
  if (numbers.length === 1) return numbers[0]
  return (numbers[0] + numbers[1]) / 2
}

export function parseGroupSize(groupSize: string): number {
  const lower = groupSize.toLowerCase()
  const match = groupSize.match(/\d+/)
  if (match) return parseInt(match[0], 10)
  if (lower.includes('solo') || lower.includes('just me')) return 1
  if (lower.includes('couple')) return 2
  if (lower.includes('family')) return 4
  if (lower.includes('friends')) return 4
  return 2
}

const DAILY_SPEND_PER_PERSON: Record<string, number> = {
  low: 50,
  cheap: 50,
  medium: 120,
  moderate: 120,
  high: 300,
  luxury: 300,
}

export function getDailySpendPerPerson(budget: string): number {
  const lower = budget.toLowerCase()
  for (const [key, value] of Object.entries(DAILY_SPEND_PER_PERSON)) {
    if (lower.includes(key)) return value
  }
  return 120
}
