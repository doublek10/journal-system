import { MetadataRoute } from 'next'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    // Fetch journals from the API
    const response = await fetch(
      `${process.env.CPANEL_BACKEND_URL || 'https://intra-africajournalhub.org/E-book/r'}?action=list`,
      {
        next: { revalidate: 86400 }, // Revalidate once per day
      }
    )

    if (!response.ok) {
      throw new Error('Failed to fetch journals')
    }

    const data = await response.json()

    // Flatten journals from grouped structure if present
    let journals = []
    if (data.grouped) {
      Object.values(data.grouped).forEach((group: any) => {
        journals = journals.concat(group)
      })
    } else if (Array.isArray(data.journals)) {
      journals = data.journals
    } else if (Array.isArray(data)) {
      journals = data
    }

    // Generate sitemap entries
    const entries: MetadataRoute.Sitemap = [
      {
        url: 'https://your-domain.com',
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
    ]

    // Add journal detail pages
    journals.forEach((journal: any) => {
      if (journal.title) {
        entries.push({
          url: `https://your-domain.com/read/${encodeURIComponent(journal.title)}`,
          lastModified: journal.publication_date
            ? new Date(journal.publication_date)
            : new Date(),
          changeFrequency: 'monthly',
          priority: 0.8,
        })
      }
    })

    return entries
  } catch (error) {
    console.error('[v0] Sitemap generation error:', error)
    // Return minimal sitemap on error
    return [
      {
        url: 'https://your-domain.com',
        lastModified: new Date(),
        changeFrequency: 'daily',
        priority: 1,
      },
    ]
  }
}
