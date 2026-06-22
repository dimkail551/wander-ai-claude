"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Download, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import type { TripData } from "@/store/tripStore";
import EditTripDialog from "./EditTripDialog";

export default function TripActions({ tripId, tripDetails }: {
  tripId: number
  tripDetails: TripData['tripDetails']
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);

  const handleDownloadPdf = () => {
    toast.info("PDF export is coming soon!");
  };

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <Button variant="ghost" size="sm" className="gap-1.5 text-gray-600" onClick={() => router.push("/my-trips")}>
          <ArrowLeft className="h-4 w-4" /> My Trips
        </Button>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="gap-1.5" onClick={() => setEditing(true)}>
            <Pencil className="h-4 w-4" /> Edit
          </Button>
          <Button variant="outline" size="sm" className="gap-1.5" onClick={handleDownloadPdf}>
            <Download className="h-4 w-4" /> Download PDF
          </Button>
        </div>
      </div>

      {editing && (
        <EditTripDialog
          tripId={tripId}
          tripDetails={tripDetails}
          onClose={() => setEditing(false)}
        />
      )}
    </>
  );
}
