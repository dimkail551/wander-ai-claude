"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Share2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function TripActions() {
  const router = useRouter();
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    toast.success("Link copied to clipboard!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between mb-6">
      <Button variant="ghost" size="sm" className="gap-1.5 text-gray-600" onClick={() => router.push("/my-trips")}>
        <ArrowLeft className="h-4 w-4" /> My Trips
      </Button>
      <Button variant="outline" size="sm" className="gap-1.5" onClick={handleShare}>
        {copied ? <Check className="h-4 w-4 text-green-500" /> : <Share2 className="h-4 w-4" />}
        {copied ? "Copied!" : "Share"}
      </Button>
    </div>
  );
}
