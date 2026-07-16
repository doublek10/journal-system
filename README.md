# Africa Journal Hub - Next.js

A modern, Google Scholar-optimized journal discovery platform built with Next.js 16, React 19, and Tailwind CSS. Seamlessly integrates with your existing cPanel PHP backend and MySQL database.

![Preview](preview.png)

## Features

### 🎨 Beautiful Discovery Interface
- Modern card-based journal listings
- Full-text search across titles, authors, and abstracts
- Filter by journal category
- Responsive design for all devices

### 📚 Rich Journal Details
- Complete article metadata display
- Embedded browser PDF viewer
- Author information and DOI links
- Related author discovery
- Citation management features

### 🔍 Google Scholar Optimized
- Automatic sitemap generation
- Citation meta tags for Scholar indexing
- JSON-LD structured data (ScholarlyArticle schema)
- Open Graph tags for social sharing
- Dublin Core metadata
- SEO-friendly robots.txt

### ⚡ Performance & Reliability
- Server-side rendering for fast loads
- Global CDN through Vercel
- Intelligent caching strategy
- Error handling and fallbacks
- Type-safe TypeScript throughout

### 🔗 Backend Integration
- Proxy layer to your existing cPanel PHP backend
- Zero changes to existing database
- Maintains all historical data
- API-based communication
- Flexible and extensible

## Tech Stack

```
Frontend:      Next.js 16 + React 19 + TypeScript
Styling:       Tailwind CSS 4
PDF Viewer:    pdfjs-dist
Icons:         Lucide React
Deployment:    Vercel (global CDN)
Backend:       Existing PHP (unchanged)
Database:      MySQL on cPanel (unchanged)
```

## Project Structure

```
Africa-Journal-Hub/
├── app/
│   ├── api/                    # API proxy routes
│   │   ├── journals/
│   │   │   ├── list/          # Browse journals
│   │   │   ├── by-token/      # Token redirects
│   │   │   └── by-title/      # Detail pages
│   │   ├── download/           # PDF downloads
│   │   └── metadata/scholar/   # Scholar metadata
│   ├── read/[title]/           # Journal detail pages
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Homepage
│   ├── globals.css             # Tailwind config
│   └── sitemap.ts              # Dynamic sitemap
├── components/
│   ├── journal-card.tsx        # Journal card UI
│   ├── search-bar.tsx          # Search interface
│   ├── category-filter.tsx     # Category filtering
│   ├── pdf-viewer.tsx          # PDF viewer
│   ├── metadata-display.tsx    # Article metadata
│   └── scholar-head.tsx        # Scholar meta tags
├── lib/
│   ├── cpanel.ts               # Backend proxy
│   ├── types.ts                # TypeScript types
│   └── scholar-metadata.ts     # Scholar metadata
├── public/
│   └── robots.txt              # SEO robots config
├── .env.local                  # Environment variables
├── SETUP.md                    # Complete setup guide
├── MIGRATION_SUMMARY.md        # Project overview
└── QUICK_START.md              # 5-minute quickstart
```

## Quick Start

### 1. Configure Environment
```bash
# Edit .env.local
CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r
NEXT_PUBLIC_DOMAIN=https://your-domain.com
```

### 2. Update Domain References
Replace `your-domain.com` in:
- `public/robots.txt`
- `app/sitemap.ts`

### 3. Deploy to Vercel
```bash
git push origin main
# Then import at vercel.com
```

### 4. Register with Google Scholar
1. Verify domain in [Google Search Console](https://search.google.com/search-console)
2. Submit sitemap: `https://your-domain.com/sitemap.xml`
3. Wait 1-2 weeks for indexing

See **QUICK_START.md** for detailed steps.

## Local Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Open http://localhost:3000

# Build for production
pnpm build

# Start production server
pnpm start
```

## API Endpoints

All endpoints proxy to your cPanel backend:

| Endpoint | Purpose | Response |
|----------|---------|----------|
| `GET /api/journals/list?search=keyword` | Browse journals | JSON array |
| `GET /api/journals/by-token?token=ABC` | Get by token | Single journal |
| `GET /api/journals/by-title?title=Name` | Get by title | Single journal |
| `GET /api/download?form_id=123` | Download PDF | Binary PDF |
| `GET /api/metadata/scholar?form_id=123` | Scholar meta | JSON metadata |

## Data Flow

```
User Browser (Next.js Frontend on Vercel)
    ↓
    API Routes (Proxy Layer)
    ↓
    Your cPanel Backend (PHP - Unchanged)
    ↓
    MySQL Database (Unchanged)
```

Your existing backend remains unchanged. The Next.js app acts as a modern presentation layer.

## Google Scholar Integration

### Citation Meta Tags
Automatically generated for Scholar indexing:
- `citation_title` - Article title
- `citation_author` - Authors (multiple)
- `citation_journal_title` - Journal name
- `citation_volume` - Volume number
- `citation_issue` - Issue number
- `citation_publication_date` - Publication date
- `citation_doi` - DOI identifier
- `citation_abstract` - Abstract text
- `citation_pdf_url` - PDF URL
- `citation_keywords` - Keywords

### Structured Data
JSON-LD `ScholarlyArticle` schema automatically included on detail pages.

### Sitemap
Dynamic XML sitemap at `/sitemap.xml` for Scholar crawling.

## Performance

### Caching Strategy
- Journal listings: 5 minutes
- Journal details: 1 hour
- PDFs: 24 hours
- Scholar metadata: 1 hour

### Optimization Features
- Server-side rendering
- Edge caching via Vercel
- Lazy-loaded components
- Optimized images and CSS
- Next.js 16 Turbopack bundling

### Expected Load Times
- Homepage: < 1s
- Detail page: < 1.5s
- Search: < 800ms
- PDF viewer: < 2s

## Deployment

### Vercel (Recommended)
1. Push to GitHub
2. Import repository at [vercel.com](https://vercel.com)
3. Add environment variables
4. Deploy automatically

### Custom Domain
1. In Vercel dashboard, go to project Settings
2. Click Domains
3. Add your domain
4. Follow DNS setup instructions

## Documentation

- **QUICK_START.md** - 5-minute setup guide
- **SETUP.md** - Complete configuration guide
- **MIGRATION_SUMMARY.md** - Full project overview

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## Security

- ✅ HTTPS-only in production
- ✅ API validation
- ✅ No sensitive data in frontend
- ✅ Secure environment variables
- ✅ CORS properly configured

## Troubleshooting

### Journals Not Loading
→ Check `CPANEL_BACKEND_URL` in `.env.local`
→ Verify backend is accessible
→ Check browser console for errors

### PDFs Not Opening
→ Verify PDF URLs are public
→ Check `journal.path` in database
→ Test PDF URL directly in browser

### Search Not Working
→ Test `/api/journals/list?search=test`
→ Verify backend handles search parameter
→ Check API error logs in Vercel

### Scholar Not Indexing
→ Wait 1-2 weeks
→ Submit sitemap to Google Search Console
→ Use [Rich Results Test](https://search.google.com/test/rich-results)
→ Check site is indexed in GSC

See **SETUP.md** for more troubleshooting.

## Maintenance

### Monthly
- Monitor Vercel analytics
- Check for API errors
- Verify Scholar is finding articles

### Quarterly
- Review search performance
- Update journal metadata
- Check SEO metrics

### Annual
- Review caching strategy
- Update dependencies
- Conduct security audit

## Architecture Decisions

### Why Next.js?
- Modern React framework with file-based routing
- Built-in API routes for backend proxying
- Server-side rendering for SEO
- Automatic deployment on Vercel
- Great developer experience

### Why Proxy to cPanel?
- Zero disruption to existing system
- Keeps all database logic on cPanel
- Easy to maintain and debug
- Can be replaced later without breaking frontend
- Flexible and extensible

### Why Tailwind CSS?
- Utility-first approach for fast styling
- Responsive design built-in
- Dark mode support included
- Small bundle size
- Great accessibility

## Performance Metrics

```
Lighthouse Score Target: 90+
  Performance: 95+
  Accessibility: 95+
  Best Practices: 90+
  SEO: 100+

Core Web Vitals:
  LCP: < 2.5s (good)
  INP: < 200ms (good)
  CLS: < 0.1 (good)
```

## Dependencies

Core:
- `next@16.2.6` - React framework
- `react@19.2.4` - UI library
- `react-dom@19.2.4` - DOM rendering
- `tailwindcss@4.3.3` - Styling
- `typescript@5.7.3` - Type safety

Features:
- `pdfjs-dist@6.1.200` - PDF viewing
- `lucide-react@1.16.0` - Icons

See `package.json` for complete list.

## License

This project is built for Africa Journal Hub. All rights reserved.

## Support

For questions or issues:
1. Check documentation files (SETUP.md, QUICK_START.md)
2. Review troubleshooting sections
3. Inspect Vercel logs
4. Check cPanel backend logs

---

**Status**: ✅ Ready for Production

Built with ❤️ for academic research discovery across Africa.
