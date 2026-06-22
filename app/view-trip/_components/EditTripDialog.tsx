"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { toast } from 'sonner'
import { X, Loader } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { TripData } from '@/store/tripStore'
import { parseDurationDays } from '@/lib/budget'

// Same wording as the create-trip chat's BudgetUi, so it lines up with how the AI describes budget elsewhere
const BUDGET_OPTIONS = ['Cheap', 'Moderate', 'Luxury']

export default function EditTripDialog({ tripId, tripDetails, onClose }: {
  tripId: number
  tripDetails: TripData['tripDetails']
  onClose: () => void
}) {
  const router = useRouter()
  const [budget, setBudget] = useState(tripDetails.budget)
  const [duration, setDuration] = useState(parseDurationDays(tripDetails.duration))
  const [interests, setInterests] = useState(tripDetails.interests)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const prompt = `Trip from ${tripDetails.source} to ${tripDetails.destination}, ${tripDetails.groupSize}, ${budget} budget, ${duration} days, interests: ${interests}, ${tripDetails.specialRequirements || 'no special requirements'}.`

      const tripResult = await axios.post('/api/generate-trip', {
        messages: [{ role: 'user', content: prompt }],
      })

      await axios.patch('/api/update-trip', {
        id: tripId,
        tripData: tripResult.data,
      })

      toast.success('Trip updated!')
      onClose()
      router.refresh()
    } catch {
      toast.error('Failed to regenerate trip. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4' onClick={onClose}>
      <div
        className='bg-white rounded-2xl shadow-xl w-full max-w-md p-6 relative'
        onClick={(e) => e.stopPropagation()}
      >
        <button className='absolute top-4 right-4 text-gray-400 hover:text-gray-600' onClick={onClose}>
          <X className='h-5 w-5' />
        </button>

        <h2 className='text-lg font-bold mb-1'>Edit Trip</h2>
        <p className='text-sm text-gray-500 mb-5'>Tweak your trip and regenerate the itinerary.</p>

        <div className='space-y-4'>
          <div>
            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wide'>Duration (days)</label>
            <div className='flex items-center gap-3 mt-2'>
              <Button
                variant='outline' size='icon' className='h-9 w-9 rounded-full'
                disabled={duration <= 1}
                onClick={() => setDuration(d => Math.max(1, d - 1))}
              >-</Button>
              <span className='font-semibold w-16 text-center'>{duration} Days</span>
              <Button
                variant='outline' size='icon' className='h-9 w-9 rounded-full'
                onClick={() => setDuration(d => d + 1)}
              >+</Button>
            </div>
          </div>

          <div>
            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wide'>Budget</label>
            <div className='grid grid-cols-3 gap-2 mt-2'>
              {BUDGET_OPTIONS.map((b) => {
                const selected = budget.toLowerCase().includes(b.toLowerCase())
                return (
                  <button
                    key={b}
                    onClick={() => setBudget(b)}
                    className={`text-sm py-2 rounded-lg border transition-colors ${selected ? 'border-primary bg-primary/10 text-primary font-semibold' : 'border-gray-200 text-gray-600 hover:border-gray-300'}`}
                  >
                    {b}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <label className='text-xs font-semibold text-gray-500 uppercase tracking-wide'>Interests</label>
            <input
              className='w-full mt-2 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30'
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
            />
          </div>
        </div>

        <div className='flex gap-2 mt-6'>
          <Button variant='outline' className='flex-1' onClick={onClose} disabled={saving}>Cancel</Button>
          <Button className='flex-1 gap-1.5' onClick={handleSave} disabled={saving}>
            {saving && <Loader className='h-4 w-4 animate-spin' />}
            {saving ? 'Regenerating...' : 'Save & Regenerate'}
          </Button>
        </div>
      </div>
    </div>
  )
}
