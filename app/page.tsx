'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { JournalCard } from '@/components/journal-card'
import { SearchBar } from '@/components/search-bar'
import { CategoryFilter } from '@/components/category-filter'
import type { Journal, JournalListResponse } from '@/lib/types'
import { Loader2 } from 'lucide-react'

function JournalListContent() {
  const searchParams = useSearchParams()
  const [journals, setJournals] = useState<Journal[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<string[]>([])
  const [volumes, setVolumes] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    searchParams.get('category')
  )
  const [selectedVolume, setSelectedVolume] = useState<string | null>(
    searchParams.get('volume')
  )

  const search = searchParams.get('q') || ''

  useEffect(() => {
    const fetchJournals = async () => {
      try {
        setLoading(true)
        setError(null)

        const params = new URLSearchParams()
        if (search) params.append('search', search)

        const response = await fetch(`/api/journals/list?${params.toString()}`)

        if (!response.ok) {
          throw new Error('Failed to fetch journals')
        }

        const data: JournalListResponse = await response.json()

        // Flatten journals from grouped structure if present
        let allJournals: Journal[] = []
        if (data.grouped) {
          Object.values(data.grouped).forEach((group) => {
            allJournals = allJournals.concat(group)
          })
        } else if (Array.isArray(data.journals)) {
          allJournals = data.journals
        } else if (Array.isArray(data)) {
          allJournals = data
        }

        // Extract unique categories from journal names
        const uniqueCategories = Array.from(
          new Set(allJournals.map((j) => j.journal_name || 'Other').filter(Boolean))
        ).sort()

        // Extract unique volumes
        const uniqueVolumes = Array.from(
          new Set(allJournals.map((j) => j.volume).filter(Boolean))
        ).sort((a, b) => {
          const numA = parseInt(a || '0')
          const numB = parseInt(b || '0')
          return numA - numB
        })

        setCategories(uniqueCategories as string[])
        setVolumes(uniqueVolumes as string[])
        setJournals(allJournals)
      } catch (err) {
        console.error('[v0] Failed to fetch journals:', err)
        setError(err instanceof Error ? err.message : 'Failed to load journals')
      } finally {
        setLoading(false)
      }
    }

    fetchJournals()
  }, [search])

  // Filter by category and volume if selected
  const filteredJournals = journals.filter((j) => {
    const matchesCategory = !selectedCategory || j.journal_name === selectedCategory
    const matchesVolume = !selectedVolume || j.volume === selectedVolume
    return matchesCategory && matchesVolume
  })

  const handleDownload = (formId: string) => {
    window.location.href = `/api/download?form_id=${formId}`
  }

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary/5 to-transparent border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="mb-8">
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-2 text-balance">
              Intra Africa Journal Hub
            </h1>
            <p className="text-sm font-semibold text-primary mb-3">
              [IAJH]
            </p>
            <p className="text-lg text-muted-foreground max-w-2xl">
              Discover peer-reviewed academic research from African scholars. Search, browse, and download published papers.
            </p>
          </div>

          {/* Search Bar */}
          <SearchBar />
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Category Filter */}
        <div className="mb-8">
          <h2 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">
            Filter by Journal
          </h2>
          <CategoryFilter
            categories={categories}
            onCategoryChange={setSelectedCategory}
          />
        </div>

        {/* Volume Filter */}
        {volumes.length > 0 && (
          <div className="mb-8">
            <h2 className="text-sm font-semibold text-muted-foreground mb-4 uppercase tracking-wider">
              Filter by Volume
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setSelectedVolume(null)}
                className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                  selectedVolume === null
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'bg-muted text-foreground hover:bg-muted/80'
                }`}
              >
                All Volumes
              </button>
              {volumes.map((volume) => (
                <button
                  key={volume}
                  onClick={() => setSelectedVolume(volume)}
                  className={`px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                    selectedVolume === volume
                      ? 'bg-primary text-primary-foreground shadow-md'
                      : 'bg-muted text-foreground hover:bg-muted/80'
                  }`}
                >
                  Volume {volume}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results count */}
        {!loading && (
          <p className="text-sm text-muted-foreground mb-6">
            Showing <span className="font-semibold text-foreground">{filteredJournals.length}</span> journal
            {filteredJournals.length !== 1 ? 's' : ''}
          </p>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="animate-spin text-primary mb-4" size={40} />
            <p className="text-muted-foreground">Loading journals...</p>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6 text-center">
            <p className="text-destructive font-medium mb-2">Unable to load journals</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredJournals.length === 0 && !error && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">
              {search ? 'No journals found matching your search.' : 'No journals available.'}
            </p>
          </div>
        )}

        {/* Journal Grid */}
        {!loading && filteredJournals.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJournals.map((journal) => (
              <JournalCard
                key={journal.form_id}
                journal={journal}
                onDownload={handleDownload}
              />
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mb-4 mx-auto" size={40} />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <JournalListContent />
    </Suspense>
  )
}
