# Quick Start Guide - Africa Journal Hub

## In 5 Minutes

### 1. Set Your Domain
Edit `.env.local`:
```env
CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r
NEXT_PUBLIC_DOMAIN=https://your-actual-domain.com
```

### 2. Update Files with Your Domain
Replace `your-domain.com` in:
- `public/robots.txt` (line 20)
- `app/sitemap.ts` (line 29, 33, 42)

### 3. Deploy to Vercel
```bash
git add .
git commit -m "Next.js journal hub"
git push origin main
# Then go to vercel.com and import this repository
```

### 4. Register with Google Scholar
1. Go to [Google Search Console](https://search.google.com/search-console)
2. Verify your domain
3. Add sitemap: `https://your-domain.com/sitemap.xml`

## What You Get

| Feature | Where |
|---------|-------|
| Beautiful journal list | `/` |
| Search journals | Top search bar |
| Journal details | `/read/article-title` |
| PDF viewer | On detail pages |
| Citations for Scholar | Auto-generated meta tags |
| Sitemaps | `/sitemap.xml` |

## Testing Locally

```bash
# Install dependencies
pnpm install

# Start dev server
pnpm dev

# Open http://localhost:3000
```

## API Endpoints

These are automatically created:

- `GET /api/journals/list?search=keyword` - Browse journals
- `GET /api/journals/by-token?token=ABC123` - Get by token
- `GET /api/journals/by-title?title=Article%20Name` - Get by title
- `GET /api/download?form_id=123` - Download PDF
- `GET /api/metadata/scholar?form_id=123` - Scholar metadata

## Checking It Works

1. **Homepage loads**: Visit `http://localhost:3000`
2. **Search works**: Type in the search bar
3. **API responds**: Visit `/api/journals/list` in your browser
4. **Scholar ready**: Check `/sitemap.xml`

## Common Issues

### "Cannot find CPANEL_BACKEND_URL"
→ Check `.env.local` exists and has the URL

### "Journals not loading"
→ Verify your cPanel endpoint URL is correct
→ Check it's accessible from the browser

### "PDFs won't open"
→ Ensure PDF URLs in database are publicly accessible
→ Check they return `application/pdf` content-type

## Your cPanel Backend

Your existing PHP endpoint needs to handle these actions:

```
GET /E-book/r?action=list&search=keyword
GET /E-book/r?action=token&token=TOKEN
GET /E-book/r?action=title&title=TITLE
GET /E-book/r?action=download&form_id=ID
GET /E-book/r?action=metadata&form_id=ID
```

Ensure each returns proper JSON or binary data (see MIGRATION_SUMMARY.md for formats).

## Vercel Deployment

1. Push code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Click "Import Project"
4. Select your repository
5. Add environment variables:
   - `CPANEL_BACKEND_URL`
   - `NEXT_PUBLIC_DOMAIN`
6. Click Deploy

Your app goes live automatically at a `.vercel.app` domain.

## Set Custom Domain

In Vercel:
1. Go to project Settings
2. Click Domains
3. Add your domain
4. Follow DNS setup instructions

## Monitor Performance

In Vercel Dashboard:
- View page load times
- Check API errors
- See traffic analytics
- Inspect function logs

## Files You Created

Core functionality:
- `app/api/` - All API endpoints
- `app/read/` - Journal detail pages
- `components/` - All UI components
- `lib/` - Backend proxy logic

Configuration:
- `.env.local` - Environment variables
- `public/robots.txt` - SEO configuration
- `app/sitemap.ts` - Dynamic sitemap
- `package.json` - Dependencies

## Next Steps

1. ✅ Set `.env.local` with your domain
2. ✅ Push to GitHub
3. ✅ Deploy to Vercel
4. ✅ Test the homepage loads
5. ✅ Register with Google Scholar
6. ✅ Share the new link!

## Documentation

Full guides available in:
- `SETUP.md` - Complete setup instructions
- `MIGRATION_SUMMARY.md` - Full project overview
- `QUICK_START.md` - This file

## Need Help?

1. Check `SETUP.md` troubleshooting section
2. Review API response formats in `MIGRATION_SUMMARY.md`
3. Inspect Vercel logs for errors
4. Test cPanel endpoint directly in browser

---

**Ready to deploy?** Follow the "Deploy to Vercel" section above in 3 steps! 🚀
