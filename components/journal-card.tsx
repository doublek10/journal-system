'use client'

import Link from 'next/link'
import { Journal } from '@/lib/types'
import { ExternalLink, Download } from 'lucide-react'

interface JournalCardProps {
  journal: Journal
  onDownload?: (formId: string) => void
}

export function JournalCard({ journal, onDownload }: JournalCardProps) {
  const encodedTitle = encodeURIComponent(journal.title)
  
  return (
    <div className="bg-card border border-border rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col h-full">
      {/* Header with journal name */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-4 border-b border-border">
        <p className="text-sm font-semibold text-primary line-clamp-1">
          {journal.journal_name || 'Academic Journal'}
        </p>
        {journal.volume && (
          <p className="text-xs text-muted-foreground mt-1">
            Volume {journal.volume}
            {journal.issue && ` • Issue ${journal.issue}`}
          </p>
        )}
      </div>

      {/* Main content */}
      <div className="flex-1 p-4 flex flex-col gap-3">
        <div>
          <h3 className="font-semibold text-foreground line-clamp-3 text-balance hover:text-primary transition-colors">
            <Link href={`/read/${encodedTitle}`}>
              {journal.title}
            </Link>
          </h3>
        </div>

        {journal.main_author && (
          <div className="text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Authors</p>
            <p className="line-clamp-2">{journal.main_author}</p>
            {journal.corresponding_authors && (
              <p className="text-xs mt-1 italic">{journal.corresponding_authors}</p>
            )}
          </div>
        )}

        {journal.abstract && (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {journal.abstract}
          </p>
        )}

        {journal.doi && (
          <a
            href={`https://doi.org/${journal.doi}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-primary hover:underline flex items-center gap-1 w-fit"
          >
            DOI: {journal.doi}
            <ExternalLink size={12} />
          </a>
        )}
      </div>

      {/* Footer with actions */}
      <div className="bg-muted/30 p-4 border-t border-border flex gap-2">
        <Link
          href={`/read/${encodedTitle}`}
          className="flex-1 py-2 px-3 bg-primary text-primary-foreground rounded font-medium text-sm hover:bg-primary/90 transition-colors text-center"
        >
          View
        </Link>
        {journal.form_id && (
          <button
            onClick={() => onDownload?.(journal.form_id)}
            className="py-2 px-3 border border-border rounded font-medium text-sm hover:bg-muted transition-colors flex items-center justify-center gap-2"
            title="Download PDF"
          >
            <Download size={16} />
            <span className="hidden sm:inline">Download</span>
          </button>
        )}
      </div>
    </div>
  )
}
