/**
 * cPanel Backend Proxy Utility
 * Handles all requests to the existing PHP backend on cPanel
 */

const CPANEL_BACKEND_URL = process.env.CPANEL_BACKEND_URL || 'https://intra-africajournalhub.org/E-book/r'

interface RequestOptions {
  action: string
  [key: string]: any
}

/**
 * Make a request to the cPanel backend
 */
export async function cpanelRequest(
  options: RequestOptions,
  method: 'GET' | 'POST' = 'GET'
): Promise<any> {
  try {
    const params = new URLSearchParams()
    
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        params.append(key, String(value))
      }
    })

    const url = `${CPANEL_BACKEND_URL}?${params.toString()}`

    const response = await fetch(url, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'Africa-Journal-Hub/Next.js',
      },
      // Cache responses for 5 minutes by default
      next: { revalidate: 300 },
    })

    if (!response.ok) {
      throw new Error(`cPanel backend returned ${response.status}`)
    }

    // Try to parse as JSON, fall back to text
    const contentType = response.headers.get('content-type')
    if (contentType?.includes('application/json')) {
      return await response.json()
    } else {
      // For PDF or binary data, return as blob
      return await response.blob()
    }
  } catch (error) {
    console.error('[v0] cPanel request failed:', error)
    throw error
  }
}

/**
 * Get all journals with optional search and volume filter
 */
export async function getJournals(search?: string, volume?: string) {
  return cpanelRequest({
    action: 'list',
    ...(search && { search }),
    ...(volume && { volume }),
  })
}

/**
 * Get journal by token (for redirects)
 */
export async function getJournalByToken(token: string) {
  return cpanelRequest({
    action: 'token',
    token,
  })
}

/**
 * Get journal by title (for detail pages)
 */
export async function getJournalByTitle(title: string) {
  return cpanelRequest({
    action: 'title',
    title,
  })
}

/**
 * Get PDF for download
 */
export async function getPDF(formId: string) {
  return cpanelRequest({
    action: 'download',
    form_id: formId,
  })
}

/**
 * Get metadata for Google Scholar
 */
export async function getScholarMetadata(formId: string) {
  return cpanelRequest({
    action: 'metadata',
    form_id: formId,
  })
}
