import { NextRequest, NextResponse } from 'next/server'
import { getJournals } from '@/lib/cpanel'
import type { JournalListResponse, ErrorResponse } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get('search') || undefined
    const volume = searchParams.get('volume') || undefined

    const data = await getJournals(search, volume)

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600',
      },
    })
  } catch (error) {
    console.error('[v0] Journal list endpoint error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch journals',
        message: error instanceof Error ? error.message : 'Unknown error',
      } as ErrorResponse,
      { status: 500 }
    )
  }
}
