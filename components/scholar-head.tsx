import { generateScholarMetaTags, generateScholarJsonLd, generateOpenGraphTags } from '@/lib/scholar-metadata'
import type { Journal } from '@/lib/types'

interface ScholarHeadProps {
  journal: Journal
  pageUrl: string
}

export function ScholarHead({ journal, pageUrl }: ScholarHeadProps) {
  const scholarMeta = generateScholarMetaTags(journal)
  const jsonLd = generateScholarJsonLd(journal)
  const ogTags = generateOpenGraphTags(journal, pageUrl)

  return (
    <>
      {/* Google Scholar Meta Tags */}
      <meta name="citation_title" content={journal.title} />
      {journal.main_author && <meta name="citation_author" content={journal.main_author} />}
      {journal.journal_name && <meta name="citation_journal_title" content={journal.journal_name} />}
      {journal.volume && <meta name="citation_volume" content={journal.volume} />}
      {journal.issue && <meta name="citation_issue" content={journal.issue} />}
      {journal.doi && <meta name="citation_doi" content={journal.doi} />}
      {journal.publication_date && (
        <meta
          name="citation_publication_date"
          content={new Date(journal.publication_date).toISOString().split('T')[0]}
        />
      )}
      {journal.path && <meta name="citation_pdf_url" content={journal.path} />}
      {journal.abstract && <meta name="citation_abstract" content={journal.abstract} />}
      {journal.keywords && <meta name="citation_keywords" content={journal.keywords} />}

      {/* Open Graph Tags */}
      <meta property="og:type" content="article" />
      <meta property="og:title" content={journal.title} />
      <meta property="og:description" content={journal.abstract || journal.title} />
      <meta property="og:url" content={pageUrl} />
      {journal.publication_date && (
        <meta
          property="article:published_time"
          content={new Date(journal.publication_date).toISOString()}
        />
      )}
      {journal.main_author && <meta property="article:author" content={journal.main_author} />}

      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd,
        }}
      />

      {/* Dublin Core Metadata */}
      <meta name="DC.title" content={journal.title} />
      {journal.main_author && <meta name="DC.creator" content={journal.main_author} />}
      {journal.publication_date && (
        <meta
          name="DC.issued"
          content={new Date(journal.publication_date).toISOString().split('T')[0]}
        />
      )}
      <meta name="DC.format" content="text/html" />
      <meta name="DC.type" content="Article" />
    </>
  )
}
