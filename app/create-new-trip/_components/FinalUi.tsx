import { Globe2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/button'

function FinalUi({ viewTrip, isGenerating, hasError, onRetry }: {
  viewTrip: () => void
  isGenerating: boolean
  hasError?: boolean
  onRetry?: () => void
}) {
  return (
    <div className='flex flex-col items-center justify-center mt-4 p-6 bg-white rounded-xl border shadow-sm'>

      {hasError ? (
        <>
          <AlertTriangle className='text-red-500 h-12 w-12' />
          <h2 className='mt-4 text-lg font-semibold text-red-600 text-center'>
            Trip generation failed
          </h2>
          <p className='text-gray-500 text-sm text-center mt-2 px-2'>
            Something went wrong while planning your trip. Your answers are still here — you can try again.
          </p>
          <Button className='mt-6 w-full' onClick={onRetry}>
            Retry
          </Button>
        </>
      ) : isGenerating ? (
        <>
          <Globe2 className='text-primary h-12 w-12 animate-spin' />
          <h2 className='mt-4 text-lg font-semibold text-primary text-center'>
            ✈️ Planning your dream trip...
          </h2>
          <p className='text-gray-500 text-sm text-center mt-2 px-2'>
            Gathering best destinations, activities, and travel details for you.
          </p>
          <Button className='mt-6 w-full' disabled>
            Generating...
          </Button>
        </>
      ) : (
        <>
          <CheckCircle2 className='text-green-500 h-12 w-12' />
          <h2 className='mt-4 text-lg font-semibold text-green-600 text-center'>
            Your trip is ready!
          </h2>
          <p className='text-gray-500 text-sm text-center mt-2 px-2'>
            Your personalized travel plan has been created and saved.
          </p>
          <Button className='mt-6 w-full' onClick={viewTrip}>
            View Trip →
          </Button>
        </>
      )}

    </div>
  )
}

export default FinalUi
