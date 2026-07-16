import { NextRequest, NextResponse } from 'next/server'
import { cpanelRequest } from '@/lib/cpanel'

/**
 * GET /api/journals/content
 * Fetch journal content from down_extra table
 * Query params: form_id (required)
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const formId = searchParams.get('form_id')

    if (!formId) {
      return NextResponse.json(
        { error: 'form_id is required' },
        { status: 400 }
      )
    }

    // Request from cPanel backend with action=content
    const data = await cpanelRequest({
      action: 'content',
      form_id: formId,
    })

    return NextResponse.json(data)
  } catch (error) {
    console.error('[v0] Failed to fetch content:', error)
    return NextResponse.json(
      { error: 'Failed to fetch journal content' },
      { status: 500 }
    )
  }
}
