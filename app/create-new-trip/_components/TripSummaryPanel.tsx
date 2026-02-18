"use client";

import { useTripStore } from "@/store/tripStore";
import { useRouter } from "next/navigation";
import { ArrowRight, Hotel, Calendar, Star, Ticket, Clock, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const img = (query: string, w: number, h: number) =>
  `/api/photo?q=${encodeURIComponent(query)}&w=${w}&h=${h}`;

const bookingUrl = (name: string, address: string) =>
  `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(name + ' ' + address)}`;

const mapsUrl = (place: string) =>
  `https://www.google.com/maps/search/${encodeURIComponent(place)}`;

const GENERIC = [
  'departure', 'check in', 'check into', 'check out', 'checkout',
  'arrival', 'arrive', 'transfer', 'free time', 'rest', 'settle',
  'pack', 'luggage', 'airport shuttle', 'flight', 'hotel check',
]
const isRealPlace = (name: string) => {
  const lower = name.toLowerCase();
  return !GENERIC.some(g => lower.includes(g));
};

export default function TripSummaryPanel({ tripId }: { tripId: number | null }) {
  const { tripData } = useTripStore();
  const router = useRouter();

  if (!tripData) return null;

  const { tripDetails, hotels, itinerary } = tripData;

  return (
    <div className="h-full overflow-y-auto rounded-2xl border bg-white shadow-sm animate-in fade-in slide-in-from-right-4 duration-500">

      {/* Hero — click to open full trip page */}
      <div
        onClick={() => tripId && router.push(`/view-trip/${tripId}`)}
        className={`relative min-h-[160px] flex items-end p-5 ${tripId ? "cursor-pointer group" : ""}`}
        style={{
          backgroundImage: `url(${img(tripDetails?.destination ?? "travel", 800, 300)})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent rounded-t-2xl group-hover:from-black/70 transition-all" />
        <div className="relative z-10 text-white">
          <div className="flex items-center gap-1 text-sm font-semibold">
            <span>{tripDetails?.source}</span>
            <ArrowRight className="h-3.5 w-3.5" />
            <span className="text-primary-foreground">{tripDetails?.destination}</span>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {[tripDetails?.duration, tripDetails?.groupSize, tripDetails?.budget + " Budget"].map((tag, i) => (
              <span key={i} className="text-xs bg-white/20 backdrop-blur-sm rounded-full px-2.5 py-0.5">{tag}</span>
            ))}
          </div>
        </div>
        {tripId && (
          <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="text-xs bg-white/20 backdrop-blur-sm text-white rounded-full px-2.5 py-1 flex items-center gap-1">
              <ExternalLink className="h-3 w-3" /> Open full page
            </span>
          </div>
        )}
      </div>

      <div className="p-4 space-y-6">

        {/* Hotels */}
        <section>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <Hotel className="h-4 w-4" /> Hotels
          </h2>
          <div className="space-y-3">
            {hotels?.map((h, i) => (
              <a
                key={i}
                href={bookingUrl(h.hotelName, h.hotelAddress)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl overflow-hidden border hover:shadow-md transition-shadow block group"
              >
                <div className="h-32 overflow-hidden bg-gray-100 relative">
                  <img
                    src={img(h.hotelName + " hotel room", 400, 200)}
                    alt={h.hotelName}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2 right-2 bg-black/50 text-white text-xs rounded-full px-2 py-0.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ExternalLink className="h-3 w-3" /> Book
                  </div>
                </div>
                <div className="p-3">
                  <div className="flex justify-between items-start">
                    <p className="font-semibold text-sm group-hover:text-primary transition-colors">{h.hotelName}</p>
                    <span className="flex items-center gap-0.5 text-xs text-yellow-500 font-medium shrink-0">
                      <Star className="h-3 w-3 fill-yellow-400 stroke-yellow-400" /> {h.rating}
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">{h.hotelAddress}</p>
                  <p className="text-xs font-semibold text-primary mt-1.5">{h.pricePerNight} / night</p>
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* Itinerary */}
        <section>
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <Calendar className="h-4 w-4" /> Itinerary
          </h2>
          <div className="space-y-4">
            {itinerary?.map((day) => (
              <div key={day.day}>
                <p className="text-xs font-bold text-primary mb-2">Day {day.day} — {day.theme}</p>
                <div className="space-y-2">
                  {day.plan?.map((item, i) => {
                    const realPlace = isRealPlace(item.placeName);
                    const cardClass = "rounded-xl overflow-hidden border transition-shadow block group";

                    const inner = (
                      <>
                        <div className="h-28 overflow-hidden bg-gray-100 relative">
                          <img
                            src={img(item.placeName, 400, 180)}
                            alt={item.placeName}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          {realPlace && (
                            <div className="absolute top-2 right-2 bg-black/50 text-white text-xs rounded-full px-2 py-0.5 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <ExternalLink className="h-3 w-3" /> Maps
                            </div>
                          )}
                        </div>
                        <div className="p-3">
                          <div className="flex items-center justify-between">
                            <p className={`font-semibold text-sm ${realPlace ? 'group-hover:text-primary transition-colors' : ''}`}>{item.placeName}</p>
                            <span className="text-xs text-primary bg-primary/10 rounded-full px-2 py-0.5 shrink-0">{item.time}</span>
                          </div>
                          <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.placeDetails}</p>
                          <div className="flex gap-3 mt-1.5">
                            <span className="flex items-center gap-1 text-xs text-gray-400"><Ticket className="h-3 w-3" />{item.ticketPricing}</span>
                            <span className="flex items-center gap-1 text-xs text-gray-400"><Clock className="h-3 w-3" />{item.bestTimeToVisit}</span>
                          </div>
                        </div>
                      </>
                    );

                    return realPlace ? (
                      <a key={i} href={mapsUrl(item.placeName)} target="_blank" rel="noopener noreferrer" className={`${cardClass} hover:shadow-md`}>
                        {inner}
                      </a>
                    ) : (
                      <div key={i} className={cardClass}>
                        {inner}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* View full trip */}
        {tripId && (
          <Button className="w-full gap-2" onClick={() => router.push(`/view-trip/${tripId}`)}>
            <ExternalLink className="h-4 w-4" /> Open Full Trip Page
          </Button>
        )}
      </div>
    </div>
  );
}
