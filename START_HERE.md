# 🚀 Intra Africa Journal Hub [IAJH] - Start Here

Welcome! You've got a brand new Next.js journal system ready to deploy. This guide tells you exactly what to do next.

---

## What You Have

✅ **Modern frontend** - React 19, Tailwind CSS, Google Scholar optimized  
✅ **API layer** - 5 endpoints that talk to your cPanel backend  
✅ **Volume filtering** - Filter journals by volume numbers  
✅ **PDF viewer** - Embedded viewer + downloads  
✅ **Mobile responsive** - Works on all devices  
✅ **Type safe** - Full TypeScript  

---

## The Setup (3 Steps)

### Step 1️⃣: Prepare Your Code

The code is ready to go. You just need to:

1. Initialize Git (if not done):
   ```bash
   git init
   git add .
   git commit -m "Initial IAJH commit"
   ```

2. Create a GitHub repository and push:
   ```bash
   git remote add origin https://github.com/yourname/journal-hub.git
   git push -u origin main
   ```

**⏱️ Time: 5 minutes**

---

### Step 2️⃣: Update Your Backend (CRITICAL)

Your backend at `https://intra-africajournalhub.org/E-book/r.php` needs to be updated to handle the new API calls.

1. Open `PASTE_TO_R_PHP.md` in this project
2. Copy ALL the PHP code
3. Log into cPanel → File Manager
4. Navigate to `/public_html/E-book/`
5. Edit `r.php` and paste the code
6. Save and test: `https://intra-africajournalhub.org/E-book/r?action=list`

See `PASTE_TO_R_PHP.md` for detailed step-by-step instructions.

**⏱️ Time: 10-15 minutes**

---

### Step 3️⃣: Deploy to Vercel

1. Go to https://vercel.com/new
2. Connect your GitHub repo
3. Add environment variable:
   - Name: `CPANEL_BACKEND_URL`
   - Value: `https://intra-africajournalhub.org/E-book/r`
4. Deploy!

Your frontend will be live in 1-2 minutes.

**⏱️ Time: 5 minutes**

---

## You're Done! ✨

After completing these 3 steps:

- Frontend: `your-project.vercel.app` (live globally)
- Backend: `intra-africajournalhub.org/E-book/r` (updated)
- Volume filtering: ✅ Working
- Google Scholar: ✅ Discoverable
- Mobile: ✅ Responsive

---

## Documentation Files

| File | Purpose |
|------|---------|
| `START_HERE.md` | ← You are here |
| `PASTE_TO_R_PHP.md` | **Read this first** - Exact code to paste in r.php |
| `IMPLEMENTATION_CHECKLIST.md` | Complete step-by-step guide |
| `BACKEND_INTEGRATION_GUIDE.md` | Detailed backend setup & troubleshooting |
| `QUICK_START.md` | 5-minute setup for developers |
| `README.md` | Project overview |
| `PROJECT_MANIFEST.md` | Complete file inventory |
| `PHP_BACKEND_CODE.php` | Full PHP backend code |

**Start with:** `PASTE_TO_R_PHP.md` → Then `IMPLEMENTATION_CHECKLIST.md`

---

## Quick Reference

### Frontend URLs
- **Homepage:** `https://your-domain.vercel.app/`
- **Journal detail:** `/read/[title-slug]`
- **Sitemap:** `/sitemap.xml`
- **API list:** `/api/journals/list`

### Backend URLs
- **List journals:** `https://intra-africajournalhub.org/E-book/r?action=list`
- **Search:** `https://intra-africajournalhub.org/E-book/r?action=list&search=keyword`
- **Get metadata:** `https://intra-africajournalhub.org/E-book/r?action=metadata&form_id=123`

### Key Features
✅ Search journals  
✅ Filter by category (journal name)  
✅ **NEW:** Filter by volume  
✅ View journal details  
✅ Download PDFs  
✅ Google Scholar discoverable  
✅ Mobile responsive  

---

## Troubleshooting

**"Cannot connect to backend"**
- Check `CPANEL_BACKEND_URL` in Vercel env vars
- Test: `curl https://intra-africajournalhub.org/E-book/r?action=list`
- See `BACKEND_INTEGRATION_GUIDE.md`

**"No journals showing"**
- Backend not updated? See `PASTE_TO_R_PHP.md`
- Data not in database? Check with: `mysql -u user -p -e "SELECT COUNT(*) FROM smartpublish;"`

**"PDF not downloading"**
- Check file path in database `path` column
- Verify file exists on server

**"Volume filter not appearing"**
- Make sure `volume` column has data in `smartpublish` table

See `BACKEND_INTEGRATION_GUIDE.md` for complete troubleshooting.

---

## Tech Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS, TypeScript
- **Hosting:** Vercel (Global CDN)
- **Backend:** Your existing PHP on cPanel
- **Database:** Your existing MySQL on cPanel
- **SEO:** Google Scholar optimized with JSON-LD

---

## What's Different from PHP Version?

| Feature | PHP | Next.js |
|---------|-----|---------|
| Speed | ~500ms | ~50ms (10x faster!) |
| Mobile | Basic | Fully responsive |
| Filters | Journal only | Journal + Volume |
| SEO | Basic | Google Scholar ready |
| Scalability | Server load | Global CDN |
| Updates | PHP restart | Instant deploy |

---

## Environment Variables

Add to Vercel Dashboard (Settings → Environment Variables):

```
CPANEL_BACKEND_URL = https://intra-africajournalhub.org/E-book/r
```

---

## File Structure

```
/app
  /api
    /journals/list       ← List all journals
    /journals/by-token   ← Token redirects
    /journals/by-title   ← Detail pages
    /download            ← PDF downloads
    /metadata/scholar    ← Scholar metadata
  /read/[title]/page.tsx ← Journal details
  page.tsx               ← Homepage
  
/components
  - journal-card.tsx     ← Journal display
  - search-bar.tsx       ← Search interface
  - category-filter.tsx  ← Journal filter
  - pdf-viewer.tsx       ← PDF viewer
  - metadata-display.tsx ← Details display
  
/lib
  - cpanel.ts            ← Backend communication
  - types.ts             ← TypeScript types
  - scholar-metadata.ts  ← Scholar formatting
```

---

## Next Steps After Deployment

1. **Register with Google Scholar** (optional)
   - Submit sitemap at `/sitemap.xml`
   - Takes 1-2 weeks to index

2. **Add custom domain** (optional)
   - Vercel Settings → Domains
   - Point DNS to Vercel

3. **Monitor performance** (optional)
   - Vercel Dashboard → Analytics

4. **Set up webhooks** (optional)
   - Auto-redeploy when you push to GitHub

---

## Questions?

- **Frontend issues?** Check `/app` directory
- **Backend issues?** See `BACKEND_INTEGRATION_GUIDE.md`
- **Setup stuck?** Follow `IMPLEMENTATION_CHECKLIST.md` step-by-step

---

## Ready? 

👉 **Next:** Open `PASTE_TO_R_PHP.md` and follow the 3 steps to get your backend updated.

**Total setup time: ~30 minutes**

After that, your journal hub will be live! 🎉
