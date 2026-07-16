'use client'

import { Journal } from '@/lib/types'
import { ExternalLink, Copy } from 'lucide-react'
import { useState } from 'react'

interface MetadataDisplayProps {
  journal: Journal
}

export function MetadataDisplay({ journal }: MetadataDisplayProps) {
  const [copiedDoi, setCopiedDoi] = useState(false)

  const handleCopyDoi = () => {
    if (journal.doi) {
      navigator.clipboard.writeText(journal.doi)
      setCopiedDoi(true)
      setTimeout(() => setCopiedDoi(false), 2000)
    }
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Left Column */}
      <div className="space-y-6">
        {/* Journal Info */}
        {journal.journal_name && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Journal
            </h3>
            <p className="text-foreground font-medium text-lg">{journal.journal_name}</p>
          </div>
        )}

        {/* Volume & Issue */}
        {(journal.volume || journal.issue) && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Publication Details
            </h3>
            <div className="space-y-1 text-foreground">
              {journal.volume && <p>Volume: <span className="font-medium">{journal.volume}</span></p>}
              {journal.issue && <p>Issue: <span className="font-medium">{journal.issue}</span></p>}
              {journal.pages && <p>Pages: <span className="font-medium">{journal.pages}</span></p>}
            </div>
          </div>
        )}

        {/* Publication Date */}
        {journal.publication_date && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Publication Date
            </h3>
            <p className="text-foreground">
              {new Date(journal.publication_date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        )}
      </div>

      {/* Right Column */}
      <div className="space-y-6">
        {/* Authors */}
        {journal.main_author && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Main Author
            </h3>
            <p className="text-foreground">{journal.main_author}</p>
          </div>
        )}

        {journal.corresponding_authors && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              Corresponding Authors
            </h3>
            <p className="text-foreground text-sm whitespace-pre-line">{journal.corresponding_authors}</p>
          </div>
        )}

        {/* DOI */}
        {journal.doi && (
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              DOI
            </h3>
            <div className="flex items-center gap-2">
              <a
                href={`https://doi.org/${journal.doi}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline flex items-center gap-1 break-all"
              >
                {journal.doi}
                <ExternalLink size={14} className="flex-shrink-0" />
              </a>
              <button
                onClick={handleCopyDoi}
                className="p-1 hover:bg-muted rounded transition-colors"
                title="Copy DOI"
              >
                <Copy size={14} />
              </button>
              {copiedDoi && <span className="text-xs text-green-600">Copied!</span>}
            </div>
          </div>
        )}
      </div>

      {/* Keywords */}
      {journal.keywords && (
        <div className="md:col-span-2">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Keywords
          </h3>
          <div className="flex flex-wrap gap-2">
            {journal.keywords.split(',').map((keyword, idx) => (
              <span
                key={idx}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {keyword.trim()}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Abstract */}
      {journal.abstract && (
        <div className="md:col-span-2">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Abstract
          </h3>
          <p className="text-foreground leading-relaxed">{journal.abstract}</p>
        </div>
      )}
    </div>
  )
}
