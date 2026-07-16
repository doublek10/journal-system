'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'

interface CategoryFilterProps {
  categories: string[]
  onCategoryChange?: (category: string | null) => void
}

export function CategoryFilter({ categories, onCategoryChange }: CategoryFilterProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [selected, setSelected] = useState<string | null>(searchParams.get('category'))

  const handleCategoryChange = (category: string | null) => {
    setSelected(category)
    onCategoryChange?.(category)

    const params = new URLSearchParams(searchParams)
    if (category) {
      params.set('category', category)
    } else {
      params.delete('category')
    }

    const query = params.toString()
    router.push(query ? `/?${query}` : '/')
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        onClick={() => handleCategoryChange(null)}
        className={`px-4 py-2 rounded-full font-medium text-sm transition-all duration-200 ${
          selected === null
            ? 'bg-primary text-primary-foreground shadow-md'
            : 'bg-muted text-foreground hover:bg-muted/80'
        }`}
      >
        All Journals
      </button>
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => handleCategoryChange(category)}
          className={`px-4 py-2 rounded-full font-medium text-sm transition-all duration-200 ${
            selected === category
              ? 'bg-primary text-primary-foreground shadow-md'
              : 'bg-muted text-foreground hover:bg-muted/80'
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  )
}
