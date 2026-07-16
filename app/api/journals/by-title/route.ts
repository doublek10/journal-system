import { NextRequest, NextResponse } from 'next/server'
import { getJournalByTitle } from '@/lib/cpanel'
import type { Journal, ErrorResponse } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const title = searchParams.get('title')

    if (!title) {
      return NextResponse.json(
        {
          error: 'Missing title parameter',
          message: 'Title is required',
        } as ErrorResponse,
        { status: 400 }
      )
    }

    const data = await getJournalByTitle(title)

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    })
  } catch (error) {
    console.error('[v0] Title endpoint error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch journal by title',
        message: error instanceof Error ? error.message : 'Unknown error',
      } as ErrorResponse,
      { status: 500 }
    )
  }
}
