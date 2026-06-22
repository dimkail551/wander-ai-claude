import React from 'react'
import { Globe2, Plane, Landmark, MapPin } from 'lucide-react'

const suggestions = [
  { title: "Create New Trip",        icon: <Globe2    className='text-blue-400 h-5 w-5' /> },
  { title: "Romantic Destinations",  icon: <Plane     className='text-green-500 h-5 w-5' /> },
  { title: "Adventure Trips",        icon: <Landmark  className='text-orange-500 h-5 w-5' /> },
  { title: "Discover Hidden Gems",   icon: <MapPin    className='text-yellow-600 h-5 w-5' /> },
]

function EmptyBoxState({onSelectOption}: {onSelectOption: (value: string) => void}) {
  return (
    <div className='flex flex-col items-center justify-center mt-10 gap-3 w-full'>
        <h2 className='font-bold text-2xl lg:text-3xl text-center leading-tight'>
            Start Planning a new <strong className='text-primary'>Trip</strong> using AI
        </h2>
        
        {/* Αυτή είναι η παράγραφος που έλειπε */}
        <p className='text-gray-500 text-center text-sm lg:text-base px-4'>
            Discover personalized travel itineraries, find the best destinations, and plan your dream vacation effortlessly with the power of AI.
        </p>
        <div className='flex  gap-5'>
                    {suggestions.map((suggestions, index) => (
                        <div key={index}
                        onClick={()=>onSelectOption(suggestions.title)} 
                        className='flex items-center gap-2 border rounded-full p-2 cursor-pointer  hover:text-primary'>
                            {suggestions.icon}
                            <h2>{suggestions.title}</h2> 
                        </div>
                    ))}
        </div> 
    </div>
  )
}

export default EmptyBoxState