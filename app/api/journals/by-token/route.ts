import { NextRequest, NextResponse } from 'next/server'
import { getJournalByToken } from '@/lib/cpanel'
import type { Journal, ErrorResponse } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json(
        {
          error: 'Missing token parameter',
          message: 'Token is required',
        } as ErrorResponse,
        { status: 400 }
      )
    }

    const data = await getJournalByToken(token)

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
      },
    })
  } catch (error) {
    console.error('[v0] Token endpoint error:', error)
    return NextResponse.json(
      {
        error: 'Failed to fetch journal by token',
        message: error instanceof Error ? error.message : 'Unknown error',
      } as ErrorResponse,
      { status: 500 }
    )
  }
}
