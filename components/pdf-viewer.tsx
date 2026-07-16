'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Download, Loader2, AlertCircle } from 'lucide-react'

interface PDFViewerProps {
  pdfUrl: string
  title?: string
  onDownload?: () => void
}

export function PDFViewer({ pdfUrl, title, onDownload }: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number>(0)
  const [pageNumber, setPageNumber] = useState<number>(1)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Since we're embedding a remote PDF, we'll use an iframe for simplicity
  // This avoids complex PDF.js setup in the browser
  
  return (
    <div className="flex flex-col gap-4 bg-card rounded-lg overflow-hidden border border-border">
      {/* Toolbar */}
      <div className="bg-muted/50 border-b border-border p-4 flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <h3 className="font-semibold text-foreground line-clamp-1">
            {title || 'PDF Document'}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          {onDownload && (
            <button
              onClick={onDownload}
              className="p-2 hover:bg-muted rounded transition-colors flex items-center gap-2 text-sm"
              title="Download PDF"
            >
              <Download size={18} />
              <span className="hidden sm:inline">Download</span>
            </button>
          )}
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="p-2 hover:bg-muted rounded transition-colors text-primary text-sm"
            title="Open in new tab"
          >
            Open in new tab →
          </a>
        </div>
      </div>

      {/* PDF Viewer */}
      <div className="relative w-full bg-black/5 min-h-96">
        <iframe
          src={`${pdfUrl}#toolbar=1&navpanes=0&scrollbar=1`}
          className="w-full h-96 border-0"
          title={`PDF: ${title}`}
        />
      </div>

      {/* Info message */}
      <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded p-4 mx-4 mb-4 flex gap-3 text-sm">
        <AlertCircle className="text-blue-600 dark:text-blue-400 flex-shrink-0" size={18} />
        <p className="text-blue-900 dark:text-blue-100">
          If the PDF viewer doesn&apos;t load, use the &quot;Open in new tab&quot; button to view the document directly.
        </p>
      </div>
    </div>
  )
}
