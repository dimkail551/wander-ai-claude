"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Header from "@/app/_components/Header";
import { ArrowRight, PlusCircle, Loader, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import axios from "axios";
import { toast } from "sonner";
import type { TripData } from "@/store/tripStore";

type Trip = {
  id: number;
  userPrompt: string;
  tripData: TripData;
  createdAt: string;
};

/* ── Skeleton card ────────────────────────────────────────────────── */
function SkeletonCard() {
  return (
    <div className="rounded-2xl overflow-hidden border bg-white shadow-sm animate-pulse">
      <div className="h-48 bg-gray-200" />
      <div className="p-4 space-y-2">
        <div className="h-3 bg-gray-200 rounded w-3/4" />
        <div className="h-3 bg-gray-200 rounded w-1/2" />
      </div>
    </div>
  );
}

/* ── Trip card ────────────────────────────────────────────────────── */
function TripCard({ trip, onDelete }: { trip: Trip; onDelete: (id: number) => void }) {
  const d = trip.tripData?.tripDetails;
  const dest = d?.destination ?? "Unknown";
  const src = d?.source ?? "";
  const [deleting, setDeleting] = useState(false);

  const imgUrl = `/api/photo?q=${encodeURIComponent(dest + " city")}&w=600&h=400`;

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(`Delete trip to ${dest}?`)) return;
    setDeleting(true);
    try {
      await axios.delete(`/api/delete-trip?id=${trip.id}`);
      onDelete(trip.id);
      toast.success(`Trip to ${dest} deleted`);
    } catch {
      toast.error("Failed to delete trip. Please try again.");
      setDeleting(false);
    }
  };

  return (
    <Link
      href={`/view-trip/${trip.id}`}
      className="group block rounded-2xl overflow-hidden border bg-white shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
    >
      {/* Photo */}
      <div className="relative h-48 overflow-hidden bg-gray-100">
        <img
          src={imgUrl}
          alt={dest}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <div className="absolute bottom-3 left-3 right-10 flex items-center gap-1 text-white text-sm font-semibold drop-shadow">
          <span className="truncate">{src}</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
          <span className="truncate">{dest}</span>
        </div>

        {/* Delete button */}
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="absolute top-2.5 right-2.5 z-10 p-1.5 rounded-full bg-black/40 hover:bg-red-500 text-white transition-colors opacity-0 group-hover:opacity-100"
          title="Delete trip"
        >
          {deleting
            ? <Loader className="h-3.5 w-3.5 animate-spin" />
            : <Trash2 className="h-3.5 w-3.5" />
          }
        </button>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-sm text-gray-500">
          {d?.duration} · {d?.groupSize} · {d?.budget} Budget
        </p>
      </div>
    </Link>
  );
}

/* ── Page ─────────────────────────────────────────────────────────── */
export default function MyTrips() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get("/api/my-trips")
      .then(r => setTrips(r.data.trips ?? []))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = (id: number) => {
    setTrips(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="max-w-6xl mx-auto px-4 py-10">

        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Trips</h1>
            <p className="text-sm text-gray-500 mt-1">All your AI-generated travel plans</p>
          </div>
          <Link href="/create-new-trip">
            <Button className="gap-1.5">
              <PlusCircle className="h-4 w-4" /> New Trip
            </Button>
          </Link>
        </div>

        {/* Skeleton while loading */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : trips.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4 text-gray-400">
            <p className="text-lg font-medium">No trips yet</p>
            <Link href="/create-new-trip">
              <Button variant="outline" className="gap-1.5">
                <PlusCircle className="h-4 w-4" /> Plan your first trip
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
