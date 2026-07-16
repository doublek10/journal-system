/**
 * Type definitions for journal data
 */

/**
 * Journal record from smartpublish table
 * Fields: id, form_id, title, path, doi, public_token, volume
 * Can also include content from down_extra table
 */
export interface Journal {
  form_id: string
  title: string
  doi?: string
  public_token?: string
  path: string
  volume?: string
  volume_number?: string | number
  pdf_url?: string
  content?: string | null
  has_content?: boolean
}

/**
 * Metadata from smartpublish + down_extra tables
 */
export interface JournalMetadata {
  title: string
  doi?: string
  volume?: string
  form_id: string
  content?: string
}

/**
 * List response with journals and available volumes
 */
export interface JournalListResponse {
  journals: Journal[]
  volumes?: string[]
  total: number
}

/**
 * Error response from API
 */
export interface ErrorResponse {
  error: string
  message?: string
}
