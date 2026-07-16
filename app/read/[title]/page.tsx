'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { PDFViewer } from '@/components/pdf-viewer'
import { MetadataDisplay } from '@/components/metadata-display'
import type { Journal } from '@/lib/types'
import { ArrowLeft, Loader2, AlertCircle } from 'lucide-react'

export default function JournalDetailPage() {
  const params = useParams()
  const title = decodeURIComponent(params.title as string)
  const [journal, setJournal] = useState<Journal | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchJournal = async () => {
      try {
        setLoading(true)
        setError(null)

        const response = await fetch(`/api/journals/by-title?title=${encodeURIComponent(title)}`)

        if (!response.ok) {
          throw new Error('Failed to fetch journal details')
        }

        const data = await response.json()

        // Handle both single object and array responses
        const journal = Array.isArray(data) ? data[0] : data

        if (!journal) {
          throw new Error('Journal not found')
        }

        setJournal(journal)
      } catch (err) {
        console.error('[v0] Failed to fetch journal:', err)
        setError(err instanceof Error ? err.message : 'Failed to load journal details')
      } finally {
        setLoading(false)
      }
    }

    fetchJournal()
  }, [title])

  const handleDownload = () => {
    if (journal?.form_id) {
      window.location.href = `/api/download?form_id=${journal.form_id}`
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin text-primary mb-4 mx-auto" size={40} />
          <p className="text-muted-foreground">Loading journal details...</p>
        </div>
      </div>
    )
  }

  if (error || !journal) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:underline mb-8"
          >
            <ArrowLeft size={18} />
            Back to journals
          </Link>

          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-8 text-center max-w-md mx-auto">
            <AlertCircle className="mx-auto text-destructive mb-4" size={40} />
            <h1 className="text-xl font-semibold text-foreground mb-2">Journal Not Found</h1>
            <p className="text-muted-foreground mb-6">{error || 'The requested journal could not be found.'}</p>
            <Link
              href="/"
              className="inline-block px-6 py-2 bg-primary text-primary-foreground rounded font-medium hover:bg-primary/90 transition-colors"
            >
              Back to all journals
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-b from-primary/5 to-transparent border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-primary hover:underline mb-6"
          >
            <ArrowLeft size={18} />
            Back to journals
          </Link>

          <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 text-balance">
            {journal.title}
          </h1>

          {journal.main_author && (
            <p className="text-lg text-muted-foreground mb-4">
              by <span className="font-medium text-foreground">{journal.main_author}</span>
            </p>
          )}

          {journal.journal_name && (
            <div className="flex items-center gap-2 text-sm">
              <span className="inline-block px-3 py-1 bg-primary/10 text-primary rounded-full font-medium">
                {journal.journal_name}
              </span>
              {journal.volume && (
                <span className="text-muted-foreground">Volume {journal.volume}</span>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            {/* Journal Content (from down_extra) */}
            {journal.has_content && journal.content && (
              <div className="bg-card border border-border rounded-lg p-8 prose prose-invert max-w-none">
                <div 
                  className="text-foreground space-y-4 font-serif leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: journal.content }}
                />
              </div>
            )}

            {/* PDF Viewer */}
            {journal.path && (
              <div>
                <h2 className="text-xl font-semibold text-foreground mb-4">
                  {journal.has_content ? 'Full PDF Document' : 'Document'}
                </h2>
                <PDFViewer
                  pdfUrl={journal.path}
                  title={journal.title}
                  onDownload={handleDownload}
                />
              </div>
            )}

            {/* Metadata */}
            <div>
              <h2 className="text-xl font-semibold text-foreground mb-6">Article Details</h2>
              <MetadataDisplay journal={journal} />
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Quick Actions */}
            <div className="bg-card border border-border rounded-lg p-6 sticky top-6 space-y-4">
              <h3 className="font-semibold text-foreground">Quick Actions</h3>

              {journal.form_id && (
                <button
                  onClick={handleDownload}
                  className="w-full py-3 px-4 bg-primary text-primary-foreground rounded font-medium hover:bg-primary/90 transition-colors"
                >
                  Download PDF
                </button>
              )}

              {journal.doi && (
                <a
                  href={`https://doi.org/${journal.doi}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 border border-border rounded font-medium hover:bg-muted transition-colors text-center block"
                >
                  View on DOI
                </a>
              )}

              <a
                href={`/?q=${encodeURIComponent(journal.main_author || '')}`}
                className="w-full py-3 px-4 border border-border rounded font-medium hover:bg-muted transition-colors text-center block"
              >
                More by this author
              </a>
            </div>

            {/* Share */}
            <div className="bg-muted/30 rounded-lg p-6 mt-6 space-y-4">
              <h3 className="font-semibold text-foreground">Share</h3>
              <div className="space-y-2 text-sm">
                <p className="text-muted-foreground">Share this article with colleagues</p>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    alert('Link copied to clipboard!')
                  }}
                  className="w-full py-2 px-3 border border-border rounded hover:bg-muted transition-colors"
                >
                  Copy link
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
