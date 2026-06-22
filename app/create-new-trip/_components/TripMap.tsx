"use client";

import { useEffect, useRef, useState, useCallback } from 'react'
import Map, { Marker, Popup, NavigationControl, type MapRef, type MarkerEvent } from 'react-map-gl/mapbox'
import mapboxgl, { type FogSpecification, type ProjectionSpecification } from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { useTripStore } from '@/store/tripStore'
import { Hotel, MapPin, Globe2 } from 'lucide-react'

type PopupInfo = {
  lat: number
  lng: number
  name: string
  sub: string
  type: 'hotel' | 'activity'
} | null

export default function TripMap() {
  const { tripData, destination, isGenerating } = useTripStore()
  const mapRef = useRef<MapRef>(null)
  const rotationRef = useRef<number | null>(null)
  const [popupInfo, setPopupInfo] = useState<PopupInfo>(null)

  // Slowly rotate globe when idle
  const startRotation = useCallback(() => {
    let bearing = 0
    const rotate = () => {
      bearing = (bearing + 0.08) % 360
      mapRef.current?.rotateTo(bearing, { duration: 0 })
      rotationRef.current = requestAnimationFrame(rotate)
    }
    rotationRef.current = requestAnimationFrame(rotate)
  }, [])

  const stopRotation = useCallback(() => {
    if (rotationRef.current) {
      cancelAnimationFrame(rotationRef.current)
      rotationRef.current = null
    }
  }, [])

  // Start rotation on mount
  useEffect(() => {
    const timer = setTimeout(startRotation, 1000)
    return () => {
      clearTimeout(timer)
      stopRotation()
    }
  }, [startRotation, stopRotation])

  // Fly to the destination as soon as it's mentioned in chat, before the full trip is generated
  useEffect(() => {
    if (!destination || tripData || !mapRef.current) return
    const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN
    if (!token) return

    let cancelled = false
    fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(destination)}.json?access_token=${token}&limit=1`)
      .then(res => res.json())
      .then(data => {
        if (cancelled) return
        const center = data?.features?.[0]?.center
        if (!center) return
        stopRotation()
        mapRef.current?.flyTo({ center, zoom: 9, duration: 2500, pitch: 30 })
      })
      .catch(() => { /* ignore — keep globe rotating */ })

    return () => { cancelled = true }
  }, [destination, tripData, stopRotation])

  // Fly to destination when trip data arrives
  useEffect(() => {
    if (!tripData?.hotels?.length || !mapRef.current) return

    const firstHotel = tripData.hotels.find(
      h => h.geoCoordinates?.latitude && h.geoCoordinates?.longitude
    )
    if (!firstHotel) return

    stopRotation()
    mapRef.current.flyTo({
      center: [firstHotel.geoCoordinates.longitude, firstHotel.geoCoordinates.latitude],
      zoom: 12,
      duration: 3000,
      pitch: 45,
    })
  }, [tripData, stopRotation])

  const hotelMarkers = (tripData?.hotels ?? []).filter(
    h => h.geoCoordinates?.latitude && h.geoCoordinates?.longitude
  )

  const activityMarkers = (tripData?.itinerary ?? [])
    .flatMap(day => day.plan ?? [])
    .filter(p => p.geoCoordinates?.latitude && p.geoCoordinates?.longitude)

  if (!mapboxgl.supported()) {
    return (
      <div className='h-full flex flex-col items-center justify-center gap-2 bg-gray-50 rounded-2xl border text-gray-400'>
        <Globe2 className='h-8 w-8' />
        <p className='text-sm'>Map requires WebGL (enable hardware acceleration)</p>
      </div>
    )
  }

  return (
    <div className='h-full flex flex-col rounded-2xl overflow-hidden border shadow-sm'>

      {/* Header */}
      <div className='px-4 py-3 bg-white border-b flex items-center gap-2 shrink-0'>
        <MapPin className='h-4 w-4 text-primary' />
        <span className='text-sm font-semibold text-gray-700 truncate'>
          {destination ? destination : 'Map will update as you plan'}
        </span>
        {tripData && (
          <span className='ml-auto text-xs text-gray-400 whitespace-nowrap'>
            {hotelMarkers.length} hotels · {activityMarkers.length} stops
          </span>
        )}
      </div>

      {/* Map */}
      <div className='flex-1 relative'>
        <Map
          ref={mapRef}
          initialViewState={{ longitude: 20, latitude: 20, zoom: 1.5 }}
          mapStyle='mapbox://styles/mapbox/outdoors-v12'
          mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
          projection={{ name: 'globe' } satisfies ProjectionSpecification}
          style={{ width: '100%', height: '100%' }}
          onMouseDown={stopRotation}
          onTouchStart={stopRotation}
          fog={{
            color: 'rgb(186, 210, 235)',
            'high-color': 'rgb(36, 92, 223)',
            'horizon-blend': 0.02,
            'space-color': 'rgb(11, 11, 25)',
            'star-intensity': 0.6,
          } satisfies FogSpecification}
        >
          <NavigationControl position='top-right' />

          {/* Hotel markers — blue */}
          {hotelMarkers.map((h, i) => (
            <Marker
              key={`hotel-${i}`}
              longitude={h.geoCoordinates.longitude}
              latitude={h.geoCoordinates.latitude}
              anchor='bottom'
              onClick={(e: MarkerEvent<MouseEvent>) => {
                e.originalEvent.stopPropagation()
                setPopupInfo({
                  lat: h.geoCoordinates.latitude,
                  lng: h.geoCoordinates.longitude,
                  name: h.hotelName,
                  sub: `${h.pricePerNight} / night · ⭐ ${h.rating}`,
                  type: 'hotel',
                })
              }}
            >
              <div className='bg-blue-600 text-white rounded-full p-1.5 shadow-lg cursor-pointer hover:scale-110 transition-transform'>
                <Hotel className='h-3.5 w-3.5' />
              </div>
            </Marker>
          ))}

          {/* Activity markers — orange */}
          {activityMarkers.map((p, i) => (
            <Marker
              key={`activity-${i}`}
              longitude={p.geoCoordinates.longitude}
              latitude={p.geoCoordinates.latitude}
              anchor='bottom'
              onClick={(e: MarkerEvent<MouseEvent>) => {
                e.originalEvent.stopPropagation()
                setPopupInfo({
                  lat: p.geoCoordinates.latitude,
                  lng: p.geoCoordinates.longitude,
                  name: p.placeName,
                  sub: p.placeDetails,
                  type: 'activity',
                })
              }}
            >
              <div className='bg-orange-500 text-white rounded-full p-1.5 shadow-lg cursor-pointer hover:scale-110 transition-transform'>
                <MapPin className='h-3.5 w-3.5' />
              </div>
            </Marker>
          ))}

          {/* Popup */}
          {popupInfo && (
            <Popup
              longitude={popupInfo.lng}
              latitude={popupInfo.lat}
              anchor='top'
              onClose={() => setPopupInfo(null)}
              closeOnClick={false}
              maxWidth='200px'
            >
              <div className='text-sm px-1 py-0.5'>
                <p className='font-semibold text-gray-800'>{popupInfo.name}</p>
                <p className='text-xs text-gray-500 mt-0.5'>{popupInfo.sub}</p>
              </div>
            </Popup>
          )}
        </Map>

        {/* Legend */}
        {tripData && (
          <div className='absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-lg shadow px-3 py-2 flex gap-3 text-xs pointer-events-none'>
            <span className='flex items-center gap-1.5'>
              <span className='w-3 h-3 rounded-full bg-blue-600 inline-block' /> Hotels
            </span>
            <span className='flex items-center gap-1.5'>
              <span className='w-3 h-3 rounded-full bg-orange-500 inline-block' /> Activities
            </span>
          </div>
        )}

        {/* Placeholder overlay */}
        {!tripData && (
          <div className='absolute inset-0 flex flex-col items-center justify-center pointer-events-none'>
            <div className='bg-white/80 backdrop-blur-sm rounded-xl px-5 py-4 shadow text-center'>
              <Globe2 className={`h-6 w-6 text-primary mx-auto mb-2 ${isGenerating ? 'animate-spin' : ''}`} />
              <p className='text-sm font-medium text-gray-700'>
                {isGenerating ? 'Building your itinerary...' : 'Start chatting to see your trip'}
              </p>
              <p className='text-xs text-gray-400 mt-1'>
                {isGenerating ? 'Pinning hotels & activities on the map' : 'Hotels & activities will appear here'}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
