import { create } from 'zustand'

type GeoCoordinates = { latitude: number; longitude: number }

type Hotel = {
  hotelName: string
  hotelAddress: string
  pricePerNight: string
  rating: number
  description: string
  geoCoordinates: GeoCoordinates
}

type PlanItem = {
  time: string
  placeName: string
  placeDetails: string
  ticketPricing: string
  bestTimeToVisit: string
  geoCoordinates: GeoCoordinates
}

type DayPlan = {
  day: number
  theme: string
  plan: PlanItem[]
}

export type TripData = {
  tripDetails: {
    source: string
    destination: string
    groupSize: string
    budget: string
    duration: string
    interests: string
    specialRequirements: string
  }
  hotels: Hotel[]
  itinerary: DayPlan[]
}

type TripStore = {
  destination: string | null
  tripData: TripData | null
  tripId: number | null
  isGenerating: boolean
  setDestination: (dest: string) => void
  setTripData: (data: TripData) => void
  setTripId: (id: number) => void
  setIsGenerating: (value: boolean) => void
  reset: () => void
}

export const useTripStore = create<TripStore>((set) => ({
  destination: null,
  tripData: null,
  tripId: null,
  isGenerating: false,
  setDestination: (dest) => set({ destination: dest }),
  setTripData: (data) => set({ tripData: data, destination: data.tripDetails?.destination }),
  setTripId: (id) => set({ tripId: id }),
  setIsGenerating: (value) => set({ isGenerating: value }),
  reset: () => set({ destination: null, tripData: null, tripId: null, isGenerating: false }),
}))
