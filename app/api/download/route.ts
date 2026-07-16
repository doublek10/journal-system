import { NextRequest, NextResponse } from 'next/server'
import { getPDF } from '@/lib/cpanel'
import type { ErrorResponse } from '@/lib/types'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const formId = searchParams.get('form_id') || searchParams.get('id')

    if (!formId) {
      return NextResponse.json(
        {
          error: 'Missing form_id parameter',
          message: 'Form ID is required for download',
        } as ErrorResponse,
        { status: 400 }
      )
    }

    const pdfBlob = await getPDF(formId)

    // If the response is JSON (error), return it
    if (pdfBlob instanceof Blob && pdfBlob.type === 'application/json') {
      const text = await pdfBlob.text()
      return NextResponse.json(JSON.parse(text), { status: 500 })
    }

    // Return PDF as downloadable file
    return new NextResponse(pdfBlob, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="journal-${formId}.pdf"`,
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
      },
    })
  } catch (error) {
    console.error('[v0] Download endpoint error:', error)
    return NextResponse.json(
      {
        error: 'Failed to download PDF',
        message: error instanceof Error ? error.message : 'Unknown error',
      } as ErrorResponse,
      { status: 500 }
    )
  }
}
