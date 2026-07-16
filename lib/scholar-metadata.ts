/**
 * Google Scholar Metadata Generation Utility
 * Generates structured data and meta tags for Google Scholar indexing
 */

import type { Journal } from './types'

export function generateScholarMetaTags(journal: Journal): string {
  const tags: string[] = []

  // Citation title
  tags.push(`<meta name="citation_title" content="${escapeHtml(journal.title)}" />`)

  // Citation authors
  if (journal.main_author) {
    tags.push(`<meta name="citation_author" content="${escapeHtml(journal.main_author)}" />`)
  }

  if (journal.corresponding_authors) {
    const authors = journal.corresponding_authors.split(',').map((a) => a.trim())
    authors.forEach((author) => {
      tags.push(`<meta name="citation_author" content="${escapeHtml(author)}" />`)
    })
  }

  // Citation publication date
  if (journal.publication_date) {
    const date = new Date(journal.publication_date)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    tags.push(`<meta name="citation_publication_date" content="${year}/${month}/${day}" />`)
    tags.push(`<meta name="citation_online_date" content="${year}/${month}/${day}" />`)
  }

  // Citation journal title
  if (journal.journal_name) {
    tags.push(`<meta name="citation_journal_title" content="${escapeHtml(journal.journal_name)}" />`)
  }

  // Citation volume
  if (journal.volume) {
    tags.push(`<meta name="citation_volume" content="${journal.volume}" />`)
  }

  // Citation issue
  if (journal.issue) {
    tags.push(`<meta name="citation_issue" content="${journal.issue}" />`)
  }

  // Citation first page and last page
  if (journal.pages) {
    const pages = journal.pages.split('-').map((p) => p.trim())
    if (pages[0]) tags.push(`<meta name="citation_firstpage" content="${pages[0]}" />`)
    if (pages[1]) tags.push(`<meta name="citation_lastpage" content="${pages[1]}" />`)
  }

  // Citation DOI
  if (journal.doi) {
    tags.push(`<meta name="citation_doi" content="${journal.doi}" />`)
  }

  // Citation PDF URL
  if (journal.path) {
    tags.push(`<meta name="citation_pdf_url" content="${journal.path}" />`)
  }

  // Citation abstract
  if (journal.abstract) {
    tags.push(`<meta name="citation_abstract" content="${escapeHtml(journal.abstract)}" />`)
  }

  // Citation keywords
  if (journal.keywords) {
    tags.push(`<meta name="citation_keywords" content="${escapeHtml(journal.keywords)}" />`)
  }

  return tags.join('\n')
}

export function generateScholarJsonLd(journal: Journal): string {
  const authors = []

  if (journal.main_author) {
    authors.push({
      '@type': 'Person',
      name: journal.main_author,
    })
  }

  if (journal.corresponding_authors) {
    const correspondingAuthors = journal.corresponding_authors.split(',').map((a) => a.trim())
    correspondingAuthors.forEach((author) => {
      authors.push({
        '@type': 'Person',
        name: author,
      })
    })
  }

  const schemaOrg = {
    '@context': 'https://schema.org',
    '@type': 'ScholarlyArticle',
    headline: journal.title,
    description: journal.abstract || '',
    author: authors,
    datePublished: journal.publication_date,
    publisher: {
      '@type': 'Organization',
      name: journal.journal_name || 'Africa Journal Hub',
    },
    isPartOf: {
      '@type': 'Periodical',
      name: journal.journal_name || 'Academic Journal',
      volumeNumber: journal.volume,
      issueNumber: journal.issue,
    },
    ...(journal.doi && { identifier: `https://doi.org/${journal.doi}` }),
    ...(journal.path && { url: journal.path }),
    ...(journal.keywords && {
      keywords: journal.keywords.split(',').map((k) => k.trim()),
    }),
  }

  return JSON.stringify(schemaOrg, null, 2)
}

export function generateOpenGraphTags(journal: Journal, url: string): string {
  const tags: string[] = []

  tags.push(`<meta property="og:type" content="article" />`)
  tags.push(`<meta property="og:title" content="${escapeHtml(journal.title)}" />`)
  tags.push(`<meta property="og:description" content="${escapeHtml(journal.abstract || journal.title)}" />`)
  tags.push(`<meta property="og:url" content="${url}" />`)

  if (journal.publication_date) {
    tags.push(`<meta property="article:published_time" content="${journal.publication_date}" />`)
  }

  if (journal.main_author) {
    tags.push(`<meta property="article:author" content="${escapeHtml(journal.main_author)}" />`)
  }

  if (journal.keywords) {
    journal.keywords.split(',').forEach((keyword) => {
      tags.push(`<meta property="article:tag" content="${escapeHtml(keyword.trim())}" />`)
    })
  }

  return tags.join('\n')
}

function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  }
  return text.replace(/[&<>"']/g, (char) => map[char])
}
