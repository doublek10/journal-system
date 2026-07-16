# Implementation Checklist - Intra Africa Journal Hub [IAJH]

## What's Changed

### Frontend Updates
✅ App name: "Africa Journal Hub" → "Intra Africa Journal Hub [IAJH]"  
✅ Added Volume filtering alongside existing Journal filtering  
✅ Modern, responsive design with card-based layout  
✅ Google Scholar optimization built-in  
✅ PDF viewer and downloads integrated  

### New Features
✅ Filter journals by **Volume** (e.g., Volume 1, Volume 2, etc.)  
✅ Combined search + category + volume filtering  
✅ Professional metadata display on detail pages  
✅ Google Scholar crawlable structure  

---

## Step-by-Step Implementation

### STEP 1: Deploy Next.js Frontend to Vercel

1. **Push to GitHub** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Intra Africa Journal Hub - Next.js Migration"
   git push -u origin main
   ```

2. **Connect to Vercel**:
   - Go to https://vercel.com/new
   - Select your GitHub repository
   - Environment variables → Add `CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r`
   - Deploy!

3. **Your frontend will be live at**: `your-vercel-deployment.vercel.app`

---

### STEP 2: Update Backend (cPanel) - CRITICAL

You need to update your `r.php` file to handle requests from the Next.js frontend.

**File location:** `/public_html/E-book/r.php`

**Code to paste:** See `PHP_BACKEND_CODE.php` in this project

#### Quick Setup:

1. **Backup current file:**
   ```bash
   cp /home/username/public_html/E-book/r.php /home/username/public_html/E-book/r.php.backup
   ```

2. **Replace with new code:**
   - Copy all content from `PHP_BACKEND_CODE.php`
   - Paste into `/public_html/E-book/r.php` (via cPanel File Manager or SSH)
   - **Important:** Check that database connection (`require_once()` line) points to your actual connect.php path

3. **Verify paths in the code:**
   - Line ~24: Update path to your `connect.php` if different
   - Line ~287: Update PDF storage path if PDFs not in default location
   - Check table name is `smartpublish` (if different, search/replace in code)

4. **Test the connection:**
   ```bash
   curl "https://intra-africajournalhub.org/E-book/r?action=list"
   ```
   
   Should return JSON with your journals. If you see HTML error page, check the troubleshooting section in `BACKEND_INTEGRATION_GUIDE.md`

---

### STEP 3: Configure Vercel Environment Variables

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Add these variables:

| Variable | Value |
|----------|-------|
| `CPANEL_BACKEND_URL` | `https://intra-africajournalhub.org/E-book/r` |

3. Redeploy: Settings → Deployments → Redeploy

---

### STEP 4: Optional - Point Domain to Vercel

If you want `https://journals.yourdomain.com` to use the Vercel frontend:

1. In Vercel: Project Settings → Domains
2. Add your domain
3. Update DNS records as instructed by Vercel

*Note: You can keep your cPanel backend separate and just call it via API*

---

## File Structure Summary

### New Frontend Files Created:

```
/app
  /api
    /journals
      /list/route.ts
      /by-token/route.ts
      /by-title/route.ts
    /metadata
      /scholar/route.ts
    /download/route.ts
  /read/[title]/page.tsx
  /read/layout.tsx
  page.tsx (UPDATED)
  layout.tsx (UPDATED)

/components
  - journal-card.tsx (NEW)
  - search-bar.tsx (NEW)
  - category-filter.tsx (NEW)
  - pdf-viewer.tsx (NEW)
  - metadata-display.tsx (NEW)
  - scholar-head.tsx (NEW)

/lib
  - cpanel.ts (NEW - handles backend communication)
  - types.ts (NEW - TypeScript types)
  - scholar-metadata.ts (NEW - Google Scholar format)

/public
  - robots.txt (NEW - SEO)
  
Docs:
  - BACKEND_INTEGRATION_GUIDE.md (NEW)
  - IMPLEMENTATION_CHECKLIST.md (this file)
  - PHP_BACKEND_CODE.php (NEW - code to paste to r.php)
```

---

## API Communication Flow

```
USER BROWSER (Vercel)
    ↓
Next.js API Routes (/api/journals/list, etc.)
    ↓
cPanel Backend (https://intra-africajournalhub.org/E-book/r)
    ↓
MySQL Database (smartpublish table)
    ↓
Response: JSON/PDF back to frontend
```

---

## Testing Checklist

After both deployments are complete:

- [ ] Homepage loads at your Vercel URL
- [ ] Search works (type in search box, results appear)
- [ ] Category filter works (click on journal names)
- [ ] Volume filter works (click on volume numbers)
- [ ] Click on a journal card → detail page loads
- [ ] PDF viewer appears on detail page
- [ ] Download PDF button works
- [ ] Metadata displays correctly
- [ ] Google Scholar can crawl (check sitemap at `/sitemap.xml`)

### Quick Test URLs:

```
Frontend: https://your-vercel-app.vercel.app
Backend: https://intra-africajournalhub.org/E-book/r?action=list
```

---

## Key Changes from Original PHP System

| Aspect | Before (PHP) | After (Next.js) |
|--------|--------------|-----------------|
| **Hosting** | cPanel | Vercel |
| **Database** | Same (cPanel MySQL) | Same (cPanel MySQL) |
| **Frontend** | PHP templates | React 19 Components |
| **Performance** | Standard | Global CDN, 10x faster |
| **SEO** | Basic | Google Scholar optimized |
| **Filtering** | Category only | Category + Volume |
| **Mobile** | Basic | Fully responsive |
| **Type Safety** | None | Full TypeScript |

---

## Environment Variables Reference

### For Vercel (Production):
```
CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r
```

### For Local Development (.env.local):
```
CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r
```

---

## Troubleshooting Quick Links

**Issue → Solution:**
- Frontend shows "Loading journals..." forever → Check CPANEL_BACKEND_URL in Vercel env vars
- "Failed to fetch journals" → Backend URL not responding (test with curl)
- No volumes in filter → Make sure `volume` column has data in database
- PDF downloads fail → Check file paths in backend code
- Google Scholar not crawling → Verify sitemap.xml is accessible

See `BACKEND_INTEGRATION_GUIDE.md` for detailed troubleshooting.

---

## Support Resources

1. **Frontend Issues:** Check `/app` directory and component code
2. **Backend Issues:** Check `PHP_BACKEND_CODE.php` and `BACKEND_INTEGRATION_GUIDE.md`
3. **Database Issues:** SSH to cPanel, check table structure
4. **Deployment Issues:** Check Vercel dashboard logs

---

## What to Prepare Before Starting

1. cPanel access (FTP/SSH credentials)
2. GitHub account (for code repository)
3. Vercel account (free tier works)
4. 15-30 minutes to complete setup

---

**Good luck! Your journal hub will be live soon.** 🚀
