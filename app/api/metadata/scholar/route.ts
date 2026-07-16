import { NextRequest, NextResponse } from 'next/server'
import { getScholarMetadata } from '@/lib/cpanel'
import type { ScholarMetadata, ErrorResponse } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const formId = searchParams.get('form_id') || searchParams.get('id')

    if (!formId) {
      return NextResponse.json(
        {
          error: 'Missing form_id parameter',
          message: 'Form ID is required',
        } as ErrorResponse,
        { status: 400 }
      )
    }

    const metadata = await getScholarMetadata(formId)

    // Convert to JSON-LD format for Google Scholar
    const jsonLd: ScholarMetadata = {
      title: metadata.title || '',
      authors: metadata.authors || [metadata.main_author || ''],
      abstract: metadata.abstract || '',
      publication_date: metadata.publication_date || new Date().toISOString(),
      journal: metadata.journal_name || '',
      volume: metadata.volume,
      issue: metadata.issue,
      pages: metadata.pages,
      doi: metadata.doi,
    }

    return NextResponse.json(jsonLd, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    })
  } catch (error) {
    console.error('[v0] Scholar metadata endpoint error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch metadata',
        message: error instanceof Error ? error.message : 'Unknown error',
      } as ErrorResponse,
      { status: 500 }
    )
  }
}
