import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Journal Article | Africa Journal Hub',
  description: 'Read and download peer-reviewed academic research from African scholars',
  openGraph: {
    type: 'article',
    locale: 'en_US',
  },
}

export default function ReadLayout({ children }: { children: React.ReactNode }) {
  return children
}
