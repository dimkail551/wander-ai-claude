import { Wallet } from 'lucide-react'
import { parseDurationDays, parsePriceRange, parseGroupSize, getDailySpendPerPerson } from '@/lib/budget'
import type { TripData } from '@/store/tripStore'

export default function BudgetBreakdown({ tripDetails, hotels }: {
  tripDetails: TripData['tripDetails']
  hotels: TripData['hotels']
}) {
  const days = parseDurationDays(tripDetails.duration)
  const travelers = parseGroupSize(tripDetails.groupSize)
  const dailySpendPerPerson = getDailySpendPerPerson(tripDetails.budget)

  const avgHotelPrice = hotels?.length
    ? hotels.reduce((sum, h) => sum + parsePriceRange(h.pricePerNight), 0) / hotels.length
    : 0

  const hotelTotal = avgHotelPrice * days
  const dailySpendTotal = dailySpendPerPerson * travelers * days
  const grandTotal = hotelTotal + dailySpendTotal

  return (
    <section>
      <h2 className='text-xl font-bold flex items-center gap-2 mb-4'>
        <Wallet className='h-5 w-5 text-primary' /> Estimated Trip Cost
      </h2>
      <div className='bg-white rounded-2xl border shadow-sm p-5 grid grid-cols-1 sm:grid-cols-3 gap-4'>
        <div>
          <p className='text-xs text-gray-500 uppercase tracking-wide'>Hotel (avg.)</p>
          <p className='text-lg font-bold text-gray-900'>${hotelTotal.toFixed(0)}</p>
          <p className='text-xs text-gray-400'>${avgHotelPrice.toFixed(0)}/night × {days} night{days > 1 ? 's' : ''}</p>
        </div>
        <div>
          <p className='text-xs text-gray-500 uppercase tracking-wide'>Daily Spend</p>
          <p className='text-lg font-bold text-gray-900'>${dailySpendTotal.toFixed(0)}</p>
          <p className='text-xs text-gray-400'>${dailySpendPerPerson}/day × {travelers} traveler{travelers > 1 ? 's' : ''} × {days} day{days > 1 ? 's' : ''}</p>
        </div>
        <div>
          <p className='text-xs text-gray-500 uppercase tracking-wide'>Estimated Total</p>
          <p className='text-2xl font-extrabold text-primary'>${grandTotal.toFixed(0)}</p>
          <p className='text-xs text-gray-400'>Rough estimate, excludes flights</p>
        </div>
      </div>
    </section>
  )
}
