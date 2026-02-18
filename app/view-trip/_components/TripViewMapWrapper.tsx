"use client";
import dynamic from 'next/dynamic'
import type { TripData } from '@/store/tripStore'

const TripViewMap = dynamic(() => import('./TripViewMap'), { ssr: false })

export default function TripViewMapWrapper({ tripData }: { tripData: TripData }) {
  return <TripViewMap tripData={tripData} />
}
