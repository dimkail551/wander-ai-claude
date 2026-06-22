"use client";
import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import ChatBox from './_components/ChatBox'
import TripSummaryPanel from './_components/TripSummaryPanel'
import TripSummarySkeleton from './_components/TripSummarySkeleton'
import Header from '../_components/Header'
import { useTripStore } from '@/store/tripStore'

const TripMap = dynamic(() => import('./_components/TripMap'), { ssr: false })

export default function CreateNewTrip() {
  const { tripData, tripId, reset, isGenerating } = useTripStore()

  useEffect(() => {
    reset()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className='min-h-screen flex flex-col bg-gray-50'>
      <Header />
      <div className='flex-1 grid grid-cols-1 md:grid-cols-2 gap-5 p-5 md:p-10'>

        {/* Left: Chat — full height on desktop, natural on mobile */}
        <div className='md:col-span-1 order-2 md:order-1'>
          <ChatBox />
        </div>

        {/* Right: Map + summary — shown above chat on mobile */}
        <div className='md:col-span-1 order-1 md:order-2 md:h-[85vh] md:sticky md:top-20 flex flex-col gap-3'>
          {/* Map: fixed height on mobile, flexible on desktop */}
          <div className={`
            h-64 md:h-auto
            ${tripData ? 'md:h-[42%] md:shrink-0' : 'md:flex-1'}
          `}>
            <TripMap />
          </div>

          {/* Summary panel: ready trip, generation skeleton, or nothing yet */}
          {tripData ? (
            <div className='md:flex-1 md:min-h-0 md:overflow-hidden'>
              <TripSummaryPanel tripId={tripId} />
            </div>
          ) : isGenerating ? (
            <div className='md:flex-1 md:min-h-0 md:overflow-hidden'>
              <TripSummarySkeleton />
            </div>
          ) : null}
        </div>

      </div>
    </div>
  )
}
