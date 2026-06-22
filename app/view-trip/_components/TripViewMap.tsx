"use client";

import { useEffect, useRef, useState } from 'react'
import Map, { Marker, Popup, NavigationControl, type MapRef, type MarkerEvent } from 'react-map-gl/mapbox'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Hotel, MapPin } from 'lucide-react'
import type { TripData } from '@/store/tripStore'

type PopupInfo = {
  lat: number
  lng: number
  name: string
  sub: string
  type: 'hotel' | 'activity'
} | null

export default function TripViewMap({ tripData }: { tripData: TripData }) {
  const mapRef = useRef<MapRef>(null)
  const [popupInfo, setPopupInfo] = useState<PopupInfo>(null)

  const hotelMarkers = (tripData?.hotels ?? []).filter(
    h => h.geoCoordinates?.latitude && h.geoCoordinates?.longitude
  )

  const activityMarkers = (tripData?.itinerary ?? [])
    .flatMap(day => day.plan ?? [])
    .filter(p => p.geoCoordinates?.latitude && p.geoCoordinates?.longitude)

  // Fit map to show all markers on load
  useEffect(() => {
    if (!mapRef.current) return
    const allPoints = [
      ...hotelMarkers.map(h => ({ lng: h.geoCoordinates.longitude, lat: h.geoCoordinates.latitude })),
      ...activityMarkers.map(p => ({ lng: p.geoCoordinates.longitude, lat: p.geoCoordinates.latitude })),
    ]
    if (allPoints.length === 0) return

    const lngs = allPoints.map(p => p.lng)
    const lats = allPoints.map(p => p.lat)
    mapRef.current.fitBounds(
      [[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]],
      { padding: 60, duration: 1500, maxZoom: 14 }
    )
    // run once on mount — tripData is a static prop for this page, no need to re-fit on every render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const firstHotel = hotelMarkers[0]
  const initialCenter = firstHotel
    ? { longitude: firstHotel.geoCoordinates.longitude, latitude: firstHotel.geoCoordinates.latitude, zoom: 12 }
    : { longitude: 0, latitude: 20, zoom: 2 }

  if (!mapboxgl.supported()) {
    return (
      <div className='w-full h-[500px] rounded-2xl border bg-gray-50 flex items-center justify-center text-gray-400 text-sm'>
        Map requires WebGL (enable hardware acceleration in your browser)
      </div>
    )
  }

  return (
    <div className='w-full h-[500px] rounded-2xl overflow-hidden border shadow-sm relative'>
      <Map
        ref={mapRef}
        initialViewState={initialCenter}
        mapStyle='mapbox://styles/mapbox/outdoors-v12'
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
        style={{ width: '100%', height: '100%' }}
        onClick={() => setPopupInfo(null)}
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
            <div className='bg-blue-600 text-white rounded-full p-2 shadow-lg cursor-pointer hover:scale-110 transition-transform'>
              <Hotel className='h-4 w-4' />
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
            <div className='bg-orange-500 text-white rounded-full p-2 shadow-lg cursor-pointer hover:scale-110 transition-transform'>
              <MapPin className='h-4 w-4' />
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
            maxWidth='220px'
          >
            <div className='text-sm px-1 py-0.5'>
              <p className='font-semibold text-gray-800'>{popupInfo.name}</p>
              <p className='text-xs text-gray-500 mt-0.5 capitalize'>{popupInfo.sub}</p>
            </div>
          </Popup>
        )}
      </Map>

      {/* Legend */}
      <div className='absolute bottom-3 left-3 bg-white/90 backdrop-blur rounded-lg shadow px-3 py-2 flex gap-3 text-xs pointer-events-none'>
        <span className='flex items-center gap-1.5'>
          <span className='w-3 h-3 rounded-full bg-blue-600 inline-block' /> Hotels
        </span>
        <span className='flex items-center gap-1.5'>
          <span className='w-3 h-3 rounded-full bg-orange-500 inline-block' /> Activities
        </span>
      </div>
    </div>
  )
}
