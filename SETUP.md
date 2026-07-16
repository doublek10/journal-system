# Africa Journal Hub - Next.js Setup Guide

## Overview

This is a modern Next.js 16 application that serves as a beautiful frontend for the Africa Journal Hub. The app proxies requests to your existing PHP backend on cPanel, maintaining full compatibility with your current database while providing a modern, Google Scholar-optimized interface.

## Architecture

```
Vercel (Next.js App) 
    ↓ 
    API Routes (/api)
    ↓ 
cPanel Backend (PHP)
    ↓
MySQL Database (smartpublish, submission)
```

### Key Components

1. **Frontend**: Next.js 16 React components with Tailwind CSS
2. **API Layer**: Next.js API routes that proxy requests to cPanel
3. **Backend**: Existing cPanel PHP endpoint remains unchanged
4. **Database**: Existing MySQL tables on cPanel remain unchanged

## Environment Setup

### 1. Update Environment Variables

Edit `.env.local` in the project root:

```env
# Your cPanel backend URL (already set to your endpoint)
CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r

# Your domain (update this to your actual domain)
NEXT_PUBLIC_DOMAIN=https://your-domain.com
```

### 2. Update Domain in Files

Replace `your-domain.com` in these files with your actual domain:

- `public/robots.txt` - Sitemap URL and domain references
- `app/sitemap.ts` - Domain for sitemap entries

### 3. Required cPanel Endpoint Actions

Your existing PHP backend (`/E-book/r`) needs to support these actions. Update it to respond to these query parameters:

```
GET /E-book/r?action=list&search=keyword
GET /E-book/r?action=token&token=PUBLIC_TOKEN
GET /E-book/r?action=title&title=JOURNAL_TITLE
GET /E-book/r?action=download&form_id=FORM_ID
GET /E-book/r?action=metadata&form_id=FORM_ID
```

**Expected responses:**

- **list**: JSON array or object with grouped journals
- **token**: Single journal object or object with journal data
- **title**: Single journal object or array of journal objects
- **download**: PDF file binary (not JSON)
- **metadata**: JSON object with journal metadata (authors array, etc.)

## Project Structure

```
/app
  /api                    # API proxy routes
    /journals
      /list              # GET journals list with search
      /by-token          # GET journal by token
      /by-title          # GET journal by title
    /download            # GET PDF download
    /metadata
      /scholar           # GET Google Scholar metadata
  /read
    /[title]             # Dynamic journal detail page
  layout.tsx             # Root layout
  page.tsx               # Homepage with listings
  globals.css            # Tailwind CSS configuration
  sitemap.ts             # Dynamic sitemap for Scholar

/components
  journal-card.tsx       # Journal card component
  search-bar.tsx         # Search interface
  category-filter.tsx    # Category/journal filtering
  pdf-viewer.tsx         # PDF embedding viewer
  metadata-display.tsx   # Journal metadata display
  scholar-head.tsx       # Scholar meta tags (for reference)

/lib
  cpanel.ts              # cPanel backend proxy utilities
  types.ts               # TypeScript types
  scholar-metadata.ts    # Google Scholar metadata generation

/public
  robots.txt             # SEO robots configuration
```

## Features

### 1. Journal Discovery
- Browse all journals with modern card interface
- Full-text search across titles, authors, and abstracts
- Filter by journal category/name
- Responsive grid layout

### 2. Journal Detail Pages
- Beautiful detail view with embedded PDF viewer
- Complete metadata display (authors, DOI, dates, etc.)
- Quick action sidebar (download, more by author, share)
- Citation information display

### 3. Google Scholar Integration
- Automatic sitemap generation for Scholar crawling
- Citation meta tags (`citation_*`) for Scholar indexing
- JSON-LD structured data for academic content
- Open Graph tags for social sharing
- Dublin Core metadata for academic discovery

### 4. PDF Viewer
- Embedded PDF viewer in browser
- Option to download or open in new tab
- Proxy download through your API

## Deployment

### Vercel Deployment

1. **Connect your GitHub repository**
   ```bash
   git add .
   git commit -m "Initial Next.js journal hub setup"
   git push origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables:
     - `CPANEL_BACKEND_URL`: Your cPanel endpoint URL
     - `NEXT_PUBLIC_DOMAIN`: Your final domain

3. **Set custom domain** in Vercel project settings

### Local Development

```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build

# Start production server
pnpm start
```

The app will be available at `http://localhost:3000`

## API Routes Reference

### GET /api/journals/list
- **Query params**: `search` (optional)
- **Returns**: List of all journals, optionally filtered
- **Cache**: 5 minutes

### GET /api/journals/by-token
- **Query params**: `token` (required)
- **Returns**: Single journal by public token (used for redirects)
- **Cache**: 1 hour

### GET /api/journals/by-title
- **Query params**: `title` (required)
- **Returns**: Single journal by title (used for detail pages)
- **Cache**: 1 hour

### GET /api/download
- **Query params**: `form_id` or `id` (required)
- **Returns**: PDF file as attachment
- **Cache**: 24 hours

### GET /api/metadata/scholar
- **Query params**: `form_id` or `id` (required)
- **Returns**: JSON-LD metadata for Scholar indexing
- **Cache**: 1 hour

## Search Engine Optimization

### Google Scholar Registration

1. **Verify site ownership** in Google Search Console
2. **Submit sitemap**: Add `/sitemap.xml` to GSC
3. **Test meta tags**: Use [Google's Rich Results Test](https://search.google.com/test/rich-results)

### Citation Meta Tags

The app automatically generates:
- `citation_title` - Article title
- `citation_author` - Article authors
- `citation_journal_title` - Journal name
- `citation_volume` - Volume number
- `citation_issue` - Issue number
- `citation_publication_date` - Publication date
- `citation_doi` - Digital Object Identifier
- `citation_abstract` - Article abstract
- `citation_pdf_url` - PDF URL
- `citation_keywords` - Keywords

### Structured Data

JSON-LD `ScholarlyArticle` schema is automatically added to detail pages for better semantic understanding.

## Customization

### Update Branding

Edit `app/layout.tsx`:
```tsx
export const metadata: Metadata = {
  title: 'Your Journal Hub Title',
  description: 'Your description here',
}
```

### Modify Colors

Edit `app/globals.css` to change the color palette used throughout the app.

### Adjust Card Layout

Modify grid columns in `app/page.tsx`:
```tsx
// Change grid-cols-3 to grid-cols-2 or grid-cols-4
<div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-6">
```

## Troubleshooting

### API Returns Error
- Check `CPANEL_BACKEND_URL` in environment variables
- Verify cPanel endpoint is accessible
- Check browser console for detailed error messages

### PDFs Not Loading
- Ensure `journal.path` in database contains valid PDF URLs
- Verify PDFs are publicly accessible
- Check browser CORS settings

### Search Not Working
- Verify `search` parameter is being sent to backend
- Check cPanel backend handles search properly
- Test API directly: `/api/journals/list?search=keyword`

### Scholar Not Indexing
- Submit sitemap to Google Search Console
- Wait 1-2 weeks for indexing
- Use Google Rich Results Test to verify meta tags
- Check `robots.txt` is properly configured

## Performance Optimization

- Caching enabled on all API routes (5 mins to 24 hours)
- Database queries executed only on cPanel server
- Responsive images and optimized CSS
- Server-side sitemap generation
- Vercel Edge caching for fast global delivery

## Support & Maintenance

### Regular Tasks

1. **Monitor API errors** - Check Vercel logs weekly
2. **Update content** - Manage journals in your cPanel admin
3. **Check Scholar indexing** - Verify new journals appear in Scholar

### Common Issues

- **Slow page load**: Check cPanel backend performance
- **Missing journals**: Verify database entries and API responses
- **Download errors**: Ensure PDFs exist at specified paths

## Next Steps

1. Update `.env.local` with your domain
2. Test API routes locally: `http://localhost:3000/api/journals/list`
3. Verify cPanel endpoint responds correctly
4. Deploy to Vercel
5. Submit sitemap to Google Scholar
6. Monitor performance and user feedback

## Documentation Links

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS](https://tailwindcss.com)
- [Google Scholar Guidelines](https://scholar.google.com/intl/en/scholar/publishers.html)
- [JSON-LD for Schema.org](https://json-ld.org/)
- [Vercel Documentation](https://vercel.com/docs)
