import { auth } from '@clerk/nextjs/server'
import { getOwnedTrip } from '@/lib/trips'
import Header from '@/app/_components/Header'
import { MapPin, Clock, Ticket, Star, Hotel, Calendar, ExternalLink } from 'lucide-react'
import { notFound } from 'next/navigation'
import type { TripData } from '@/store/tripStore'
import TripViewMapWrapper from '@/app/view-trip/_components/TripViewMapWrapper'
import TripActions from '@/app/view-trip/_components/TripActions'
import BudgetBreakdown from '@/app/view-trip/_components/BudgetBreakdown'

const img = (query: string, w: number, h: number, seed?: number) =>
  `/api/photo?q=${encodeURIComponent(query)}&w=${w}&h=${h}${seed !== undefined ? `&seed=${seed}` : ''}`

const bookingUrl = (name: string, address: string) =>
  `https://www.google.com/search?q=${encodeURIComponent(name + ' ' + address + ' booking.com')}`

const mapsUrl = (place: string) =>
  `https://www.google.com/maps/search/${encodeURIComponent(place)}`

// Generic activity names that don't make sense to search on Maps
const GENERIC = [
  'departure', 'check in', 'check into', 'check out', 'checkout',
  'arrival', 'arrive', 'transfer', 'free time', 'rest', 'settle',
  'pack', 'luggage', 'airport shuttle', 'flight', 'hotel check',
]
const isRealPlace = (name: string) => {
  const lower = name.toLowerCase()
  return !GENERIC.some(g => lower.includes(g))
}

export default async function ViewTrip({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const { userId } = await auth()
  if (!userId) return notFound()

  const trip = await getOwnedTrip(parseInt(id), userId)
  if (!trip) return notFound()

  const data = trip.tripData as unknown as TripData
  const { tripDetails, hotels, itinerary } = data

  return (
    <div className='min-h-screen bg-gray-50'>
      <Header />

      <div className='max-w-4xl mx-auto px-4 py-10 space-y-10'>

        <TripActions tripId={trip.id} tripDetails={tripDetails} />

        {/* Hero */}
        <div
          className='rounded-2xl overflow-hidden relative min-h-[220px] flex items-end'
          style={{
            backgroundImage: `url(${img(tripDetails?.destination ?? 'travel', 1200, 500)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className='absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10' />
          <div className='relative z-10 w-full p-8 text-white'>
            <h1 className='text-3xl font-bold drop-shadow'>✈️ {tripDetails?.destination}</h1>
            <p className='mt-1 text-white/80'>From {tripDetails?.source}</p>
            <div className='mt-4 flex flex-wrap gap-3 text-sm'>
              <span className='bg-white/20 backdrop-blur-sm rounded-full px-3 py-1'>{tripDetails?.duration}</span>
              <span className='bg-white/20 backdrop-blur-sm rounded-full px-3 py-1'>{tripDetails?.groupSize}</span>
              <span className='bg-white/20 backdrop-blur-sm rounded-full px-3 py-1'>{tripDetails?.budget} Budget</span>
              <span className='bg-white/20 backdrop-blur-sm rounded-full px-3 py-1'>{tripDetails?.interests}</span>
            </div>
          </div>
        </div>

        <BudgetBreakdown tripDetails={tripDetails} hotels={hotels} />

        {/* Hotels */}
        <section>
          <h2 className='text-xl font-bold flex items-center gap-2 mb-4'>
            <Hotel className='h-5 w-5 text-primary' /> Hotel Recommendations
          </h2>
          <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
            {hotels?.map((hotel, i) => (
              <a
                key={i}
                href={bookingUrl(hotel.hotelName, hotel.hotelAddress)}
                target='_blank'
                rel='noopener noreferrer'
                className='bg-white rounded-xl border shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1 group block'
              >
                <div className='h-40 overflow-hidden bg-gray-100 relative'>
                  <img
                    src={img(`hotel room interior ${tripDetails?.destination ?? ''}`, 400, 200, i)}
                    alt={hotel.hotelName}
                    className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                  />
                  <div className='absolute top-2 right-2 bg-black/50 text-white text-xs rounded-full px-2 py-0.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                    <ExternalLink className='h-3 w-3' /> Book
                  </div>
                </div>
                <div className='p-4'>
                  <div className='flex items-start justify-between gap-2'>
                    <h3 className='font-semibold text-sm leading-tight group-hover:text-primary transition-colors'>{hotel.hotelName}</h3>
                    <span className='flex items-center gap-0.5 text-xs text-yellow-500 font-semibold shrink-0'>
                      <Star className='h-3 w-3 fill-yellow-400 stroke-yellow-400' />{hotel.rating}
                    </span>
                  </div>
                  <p className='text-xs text-gray-500 mt-1 flex items-start gap-1'>
                    <MapPin className='h-3 w-3 mt-0.5 shrink-0' />{hotel.hotelAddress}
                  </p>
                  <p className='text-xs text-gray-600 mt-2 line-clamp-2'>{hotel.description}</p>
                  <p className='text-sm font-bold text-primary mt-2'>{hotel.pricePerNight} <span className='text-xs font-normal text-gray-400'>/ night</span></p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Map */}
        <section>
          <h2 className='text-xl font-bold flex items-center gap-2 mb-4'>
            <MapPin className='h-5 w-5 text-primary' /> Trip Map
          </h2>
          <TripViewMapWrapper tripData={data} />
        </section>

        {/* Itinerary */}
        <section>
          <h2 className='text-xl font-bold flex items-center gap-2 mb-4'>
            <Calendar className='h-5 w-5 text-primary' /> Day-by-Day Itinerary
          </h2>
          <div className='space-y-8'>
            {itinerary?.map((day) => (
              <div key={day.day}>
                <div className='flex items-center gap-3 mb-4'>
                  <span className='bg-primary text-white text-xs font-bold rounded-full w-8 h-8 flex items-center justify-center shrink-0'>
                    {day.day}
                  </span>
                  <h3 className='font-bold text-base text-gray-800'>{day.theme}</h3>
                </div>
                <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                  {day.plan?.map((item, i) => {
                    const realPlace = isRealPlace(item.placeName)
                    const cardClass = 'bg-white rounded-xl border shadow-sm overflow-hidden transition-shadow group block'

                    const inner = (
                      <>
                        <div className='h-36 overflow-hidden bg-gray-100 relative'>
                          <img
                            src={img(item.placeName, 400, 180)}
                            alt={item.placeName}
                            className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                          />
                          {realPlace && (
                            <div className='absolute top-2 right-2 bg-black/50 text-white text-xs rounded-full px-2 py-0.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity'>
                              <ExternalLink className='h-3 w-3' /> Maps
                            </div>
                          )}
                        </div>
                        <div className='p-4'>
                          <div className='flex items-start justify-between gap-2'>
                            <p className={`font-semibold text-sm ${realPlace ? 'group-hover:text-primary transition-colors' : ''}`}>{item.placeName}</p>
                            <span className='text-xs text-primary bg-primary/10 rounded-full px-2.5 py-0.5 whitespace-nowrap shrink-0'>{item.time}</span>
                          </div>
                          <p className='text-xs text-gray-600 mt-1.5 line-clamp-2'>{item.placeDetails}</p>
                          <div className='flex flex-wrap gap-3 mt-2'>
                            <span className='flex items-center gap-1 text-xs text-gray-500'>
                              <Ticket className='h-3 w-3 text-primary' />{item.ticketPricing}
                            </span>
                            <span className='flex items-center gap-1 text-xs text-gray-500'>
                              <Clock className='h-3 w-3 text-primary' />{item.bestTimeToVisit}
                            </span>
                          </div>
                        </div>
                      </>
                    )

                    return realPlace ? (
                      <a key={i} href={mapsUrl(item.placeName)} target='_blank' rel='noopener noreferrer' className={`${cardClass} hover:shadow-md`}>
                        {inner}
                      </a>
                    ) : (
                      <div key={i} className={cardClass}>
                        {inner}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  )
}
