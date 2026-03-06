'use client'

import React, { useState } from 'react'
import { Star } from 'lucide-react'

interface RatingProps {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}

export function Rating0to10({ value, onChange, disabled = false }: RatingProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null)
  
  const displayValue = hoverValue !== null ? hoverValue : value

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2 justify-center flex-wrap">
        {Array.from({ length: 11 }).map((_, i) => (
          <button
            key={i}
            onClick={() => !disabled && onChange(i)}
            onMouseEnter={() => !disabled && setHoverValue(i)}
            onMouseLeave={() => setHoverValue(null)}
            disabled={disabled}
            className={`
              w-10 h-10 rounded-lg font-bold text-sm transition-all
              ${i <= displayValue
                ? 'bg-blue-500 text-white scale-110'
                : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
            aria-label={`Rating ${i}`}
          >
            {i}
          </button>
        ))}
      </div>
      <p className="text-center text-sm text-gray-600">
        {displayValue === 0 && 'Muito Insatisfeito'}
        {displayValue === 1 && 'Muito Insatisfeito'}
        {displayValue === 2 && 'Insatisfeito'}
        {displayValue === 3 && 'Insatisfeito'}
        {displayValue === 4 && 'Pouco Satisfeito'}
        {displayValue === 5 && 'Neutro'}
        {displayValue === 6 && 'Pouco Satisfeito'}
        {displayValue === 7 && 'Satisfeito'}
        {displayValue === 8 && 'Satisfeito'}
        {displayValue === 9 && 'Muito Satisfeito'}
        {displayValue === 10 && 'Muito Satisfeito'}
      </p>
      <div className="text-center">
        <span className="text-2xl font-bold text-blue-600">{displayValue}</span>
        <span className="text-gray-600">/10</span>
      </div>
    </div>
  )
}
