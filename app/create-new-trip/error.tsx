"use client"

import { useEffect } from "react"
import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function Error({ error, reset }: { error: Error & { digest?: string }, reset: () => void }) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gray-50 px-4 text-center">
      <AlertTriangle className="h-10 w-10 text-red-500" />
      <h2 className="text-lg font-semibold text-gray-800">Something went wrong</h2>
      <p className="text-sm text-gray-500 max-w-sm">
        An unexpected error occurred while planning your trip. You can try again.
      </p>
      <Button onClick={reset}>Try again</Button>
    </div>
  )
}
