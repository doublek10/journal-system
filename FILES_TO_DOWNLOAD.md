# Files to Download - IAJH Project

## Download Your Complete Project

Once you're ready, download the entire project from v0:

1. Click the **"Download ZIP"** button in the v0 interface
2. Extract the ZIP file
3. This will contain ALL the code and documentation

---

## Key Files You Need

### 1️⃣ **CRITICAL - Read First**
```
START_HERE.md                  ← Begin with this file
PASTE_TO_R_PHP.md              ← Code to paste in backend
```

### 2️⃣ **Setup Guides**
```
IMPLEMENTATION_CHECKLIST.md    ← Step-by-step setup
BACKEND_INTEGRATION_GUIDE.md   ← Backend details & troubleshooting
QUICK_START.md                 ← 5-minute developer setup
```

### 3️⃣ **Reference**
```
PROJECT_MANIFEST.md            ← Complete file inventory
README.md                      ← Project overview
CHANGES_SUMMARY.txt            ← What changed
```

### 4️⃣ **Backend Code**
```
PHP_BACKEND_CODE.php           ← Full PHP code (paste into r.php)
```

---

## Directory Structure After Download

```
iajh-next.js-project/
│
├── Documentation/
│   ├── START_HERE.md                    ✅ Read this first
│   ├── PASTE_TO_R_PHP.md                ✅ Backend code
│   ├── IMPLEMENTATION_CHECKLIST.md
│   ├── BACKEND_INTEGRATION_GUIDE.md
│   ├── QUICK_START.md
│   ├── PROJECT_MANIFEST.md
│   ├── README.md
│   ├── CHANGES_SUMMARY.txt
│   └── FILES_TO_DOWNLOAD.md (this file)
│
├── Code/
│   ├── app/
│   │   ├── api/                   ← API endpoints
│   │   ├── read/                  ← Journal detail pages
│   │   ├── page.tsx               ← Homepage (UPDATED)
│   │   ├── layout.tsx             ← Root layout (UPDATED)
│   │   └── globals.css
│   │
│   ├── components/                ← React components
│   │   ├── journal-card.tsx
│   │   ├── search-bar.tsx
│   │   ├── category-filter.tsx
│   │   ├── pdf-viewer.tsx
│   │   ├── metadata-display.tsx
│   │   ├── scholar-head.tsx
│   │   └── ui/
│   │
│   ├── lib/                       ← Utilities
│   │   ├── cpanel.ts              ← Backend communication
│   │   ├── types.ts               ← TypeScript types
│   │   └── scholar-metadata.ts
│   │
│   ├── public/                    ← Static assets
│   │   └── robots.txt
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.mjs
│   └── tailwind.config.ts
│
└── Backend/
    └── PHP_BACKEND_CODE.php       ← Paste this into r.php

```

---

## What to Do With Each File

### 📄 Documentation Files

**START_HERE.md**
- Read immediately after download
- Gives you 30-second overview
- Points you to next steps

**PASTE_TO_R_PHP.md**
- Contains exact PHP code
- Step-by-step backend setup
- Verification tests included

**IMPLEMENTATION_CHECKLIST.md**
- Complete 3-step implementation guide
- Vercel deployment instructions
- Testing checklist

**BACKEND_INTEGRATION_GUIDE.md**
- Detailed backend setup
- All API actions explained
- Troubleshooting section

---

### 💻 Code Files

**app/page.tsx** (UPDATED)
- Homepage with new title "Intra Africa Journal Hub [IAJH]"
- New volume filtering feature
- Already updated - no action needed

**app/layout.tsx** (UPDATED)
- Updated metadata
- Already updated - no action needed

**app/api/** (NEW)
- 5 API endpoints for frontend
- Ready to use - no changes needed

**components/** (NEW)
- React components for UI
- Journal cards, search bar, filters
- Ready to use - no changes needed

**lib/cpanel.ts** (NEW)
- Handles communication with backend
- Makes requests to r.php
- Already configured - no action needed

---

### 🔧 Backend File

**PHP_BACKEND_CODE.php**
- **THIS IS WHAT YOU PASTE INTO r.php**
- Full replacement for existing r.php
- Instructions included in file

**Steps:**
1. Read PASTE_TO_R_PHP.md
2. Copy all code from PHP_BACKEND_CODE.php
3. SSH/FTP to cPanel
4. Paste into /public_html/E-book/r.php
5. Test with curl

---

## Installation Summary

### For Developers (Local Setup)

```bash
# 1. Extract downloaded ZIP
unzip iajh-next.js-project.zip
cd iajh-next.js-project

# 2. Install dependencies
pnpm install

# 3. Add environment variables
echo "CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r" > .env.local

# 4. Start dev server
pnpm dev

# 5. Open http://localhost:3000
```

### For Deployment (Vercel)

```bash
# 1. Push to GitHub
git add .
git commit -m "IAJH deployment"
git push

# 2. Go to vercel.com
# 3. Import from GitHub
# 4. Add environment variable: CPANEL_BACKEND_URL=...
# 5. Deploy!

# Live at: your-project.vercel.app
```

### For Backend (cPanel)

```bash
# 1. SSH to cPanel
ssh username@intra-africajournalhub.org

# 2. Backup current file
cp ~/public_html/E-book/r.php ~/public_html/E-book/r.php.backup

# 3. Edit r.php
nano ~/public_html/E-book/r.php
# Paste code from PHP_BACKEND_CODE.php

# 4. Test
curl "https://intra-africajournalhub.org/E-book/r?action=list"
```

---

## Critical Files (Don't Miss!)

✅ **MUST READ:**
- START_HERE.md
- PASTE_TO_R_PHP.md

✅ **MUST UPDATE:**
- Backend: /public_html/E-book/r.php (paste PHP code)

✅ **MUST CONFIGURE:**
- Vercel env var: CPANEL_BACKEND_URL

✅ **MUST DEPLOY:**
- Frontend code to Vercel
- Backend code to cPanel

---

## File Sizes Reference

| File | Size | Purpose |
|------|------|---------|
| Documentation | ~200 KB | Guides & setup |
| Frontend Code | ~500 KB | React & Next.js |
| Components | ~150 KB | UI components |
| Backend Code | ~15 KB | PHP handler |
| **Total** | **~865 KB** | Complete project |

---

## Quality Checklist

✅ All code compiles without errors  
✅ TypeScript type-safe  
✅ Responsive design tested  
✅ API routes functional  
✅ Backend integration ready  
✅ Documentation complete  
✅ Production ready  

---

## After Download

### Day 1:
1. Read START_HERE.md
2. Read PASTE_TO_R_PHP.md
3. Update backend
4. Deploy to Vercel

### Day 2:
1. Test all features
2. Verify filters work
3. Check PDFs download
4. Monitor logs

### Week 1:
1. Submit sitemap to Google Scholar
2. Monitor performance
3. Gather user feedback

---

## Support Resources

If you get stuck:

1. **Check the docs:**
   - START_HERE.md
   - IMPLEMENTATION_CHECKLIST.md
   - BACKEND_INTEGRATION_GUIDE.md

2. **Common issues:**
   - See BACKEND_INTEGRATION_GUIDE.md → Troubleshooting

3. **Questions about code:**
   - Check files in `/app` and `/components`
   - Comments included throughout

---

## Next: What to Do Now

1. ✅ Download the project
2. ✅ Read START_HERE.md
3. ✅ Read PASTE_TO_R_PHP.md
4. ✅ Update backend (r.php)
5. ✅ Deploy frontend (Vercel)
6. ✅ Test everything

**Total time: ~30 minutes**

---

**Ready? Download the ZIP and start with START_HERE.md!** 🚀
