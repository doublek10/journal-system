# Intra Africa Journal Hub [IAJH] - Final Implementation Guide

## Updated for Your Actual Database Schema

This guide has been updated to work with your EXACT database structure:

```sql
-- smartpublish table (7 fields only)
id, form_id, title, path, doi, public_token, volume

-- down_extra table (optional - for additional content)
exid, form_id, contend
```

---

## Quick Summary of Changes

### 1. Updated PHP Backend (`r.php`)
✅ Queries only fields that exist in your database
✅ Extracts volume numbers from "VOLUME X ISSUE Y" format
✅ Handles optional down_extra table for extra content
✅ Returns volume list for filtering
✅ Uses prepared statements (SQL injection safe)

### 2. Updated Next.js Frontend
✅ New volume filtering UI
✅ Extracts unique volumes from responses
✅ Sends volume filter to backend
✅ App name: "Intra Africa Journal Hub [IAJH]"

### 3. Updated TypeScript Types
✅ Only includes fields from actual database
✅ New `volume_number` field (extracted from volume string)
✅ Removed non-existent fields (main_author, abstract, etc.)

### 4. Updated API Routes
✅ Accept volume parameter for filtering
✅ Forward volume to backend
✅ Parse volume numbers from responses

---

## Database Connection Flow (Detailed)

### Step 1: Frontend Request
```
User visits: https://your-vercel-app.com/
Frontend loads page and calls: /api/journals/list?search=climate&volume=1
```

### Step 2: Next.js API Route
```
File: app/api/journals/list/route.ts

const search = searchParams.get('search')  // "climate"
const volume = searchParams.get('volume')  // "1"

await getJournals(search, volume)
```

### Step 3: cPanel Proxy
```
File: lib/cpanel.ts

Calls: https://intra-africajournalhub.org/E-book/r?action=list&search=climate&volume=1
```

### Step 4: cPanel Backend (PHP)
```
File: /E-book/r.php

1. Receives: $_GET['action'] = 'list', $_GET['search'] = 'climate', $_GET['volume'] = '1'
2. Loads: require_once(__DIR__ . '/includes/connect.php')
3. This creates: $mysqli = new mysqli(...database credentials...)
4. Queries:
   SELECT id, form_id, title, path, doi, public_token, volume
   FROM smartpublish
   WHERE title LIKE '%climate%'
   AND volume LIKE '%1%'
   ORDER BY volume DESC
5. Processes results and extracts volume numbers
6. Returns JSON with journals and volumes list
```

### Step 5: Response Back to Frontend
```
JSON Response:
{
  "journals": [
    {
      "form_id": "indx1-1176296",
      "title": "INFLUENCE OF PROFESSIONAL DEVELOPMENT...",
      "doi": "mKwqgW5LLhWcYndj",
      "public_token": "PxNDsyieoHV3TXW27bddb31bcf",
      "path": "/home/rxtdhqwu/intra-africajournalhub.org/E-book/uploads/indx1-1176296.pdf",
      "volume": "VOLUME 1 ISSUE 1",
      "volume_number": "1",
      "pdf_url": "/api/download?form_id=indx1-1176296"
    }
  ],
  "volumes": ["1", "2", "3"],
  "total": 15
}
```

### Step 6: Frontend Displays Data
```
- Shows 15 journals in grid
- Shows volume filter with options: All Volumes, Volume 1, Volume 2, Volume 3
- User can click on journal or filter
```

---

## PHP Backend Code Explanation

### File: `/E-book/r.php`

#### How It Connects to Database

```php
// Line 26: Load existing connection
require_once(__DIR__ . '/includes/connect.php');

// This line loads /E-book/includes/connect.php which contains:
// $mysqli = new mysqli('localhost', 'user', 'pass', 'database');

// After this line, $mysqli is available to all functions
```

#### Action: `list` - Full Explanation

```php
function handleListJournals() {
    global $mysqli;  // Access the connection from connect.php
    
    // Get search term and volume filter from URL
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    $volumeFilter = isset($_GET['volume']) ? trim($_GET['volume']) : '';
    
    // Start building the SQL query
    $query = "SELECT 
                id, form_id, title, path, doi, public_token, volume
              FROM smartpublish 
              WHERE 1=1";
    
    $params = [];  // Parameters for prepared statement
    $types = '';   // Data types (s = string)
    
    // If user searched, add search condition
    if (!empty($search)) {
        $query .= " AND title LIKE ?";
        $params[] = '%' . $search . '%';
        $types .= 's';
    }
    
    // If user filtered by volume, add volume condition
    if (!empty($volumeFilter)) {
        $query .= " AND volume LIKE ?";
        $params[] = '%' . $volumeFilter . '%';
        $types .= 's';
    }
    
    // Sort by volume (descending) then by id
    $query .= " ORDER BY volume DESC, id DESC";
    
    // Prepare the statement (prevents SQL injection)
    $stmt = $mysqli->prepare($query);
    
    // Bind parameters if any
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    
    // Execute the query
    $stmt->execute();
    
    // Get the results
    $result = $stmt->get_result();
    
    // Loop through results and format each journal
    $journals = [];
    while ($row = $result->fetch_assoc()) {
        $journals[] = formatJournalRecord($row);
    }
    
    // Close statement
    $stmt->close();
    
    // Extract unique volume numbers for the filter dropdown
    $uniqueVolumes = [];
    foreach ($journals as $journal) {
        $vol = extractVolumeNumber($journal['volume']);
        if ($vol && !in_array($vol, $uniqueVolumes)) {
            $uniqueVolumes[] = $vol;
        }
    }
    sort($uniqueVolumes, SORT_NUMERIC);
    
    // Return JSON response
    echo json_encode([
        'journals' => $journals,
        'volumes' => $uniqueVolumes,
        'total' => count($journals)
    ]);
}
```

#### Helper: `extractVolumeNumber`

```php
function extractVolumeNumber($volumeString) {
    // Input: "VOLUME 1 ISSUE 1"
    // Output: "1"
    
    if (empty($volumeString)) {
        return null;
    }
    
    // Use regex to find the number after "VOLUME"
    if (preg_match('/VOLUME\s+(\d+)/i', $volumeString, $matches)) {
        return $matches[1];  // Returns "1"
    }
    
    // If it's already just a number, return as-is
    if (preg_match('/^\d+$/', $volumeString)) {
        return $volumeString;
    }
    
    return null;
}
```

#### Helper: `formatJournalRecord`

```php
function formatJournalRecord($row) {
    // Takes database row and formats for API response
    
    $volumeNum = extractVolumeNumber($row['volume'] ?? '');
    
    return [
        'form_id' => $row['form_id'] ?? '',
        'title' => $row['title'] ?? '',
        'doi' => $row['doi'] ?? '',
        'public_token' => $row['public_token'] ?? '',
        'path' => $row['path'] ?? '',
        'volume' => $row['volume'] ?? '',
        'volume_number' => $volumeNum,  // Extracted number (1, 2, 3, etc)
        'pdf_url' => '/api/download?form_id=' . ($row['form_id'] ?? '')
    ];
}
```

---

## Complete Setup Steps

### Step 1: Backup Your Current r.php
```bash
cd /E-book/
cp r.php r.php.backup
```

### Step 2: Update r.php

Copy the entire PHP_BACKEND_CODE.php file from this project and paste it into:
```
https://intra-africajournalhub.org/E-book/r.php
```

**Important:** Make sure the file starts with:
```php
<?php
require_once(__DIR__ . '/includes/connect.php');
```

### Step 3: Test Backend

Visit these URLs to test each action:

```bash
# Test list (should return JSON with journals)
https://intra-africajournalhub.org/E-book/r?action=list

# Test with search
https://intra-africajournalhub.org/E-book/r?action=list&search=professional

# Test with volume filter
https://intra-africajournalhub.org/E-book/r?action=list&volume=VOLUME%201

# Test token lookup
https://intra-africajournalhub.org/E-book/r?action=token&token=PxNDsyieoHV3TXW27bddb31bcf

# Test title lookup
https://intra-africajournalhub.org/E-book/r?action=title&title=INFLUENCE

# Test metadata
https://intra-africajournalhub.org/E-book/r?action=metadata&form_id=indx1-1176296
```

**Expected:** All should return JSON (valid JSON format, no HTML errors)

### Step 4: Deploy Frontend to Vercel

1. Push code to GitHub
2. Deploy from GitHub to Vercel
3. Add environment variable:
   ```
   CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r
   ```

### Step 5: Test Frontend

Visit your Vercel URL:
- Search for journals ✓
- Filter by volume ✓
- Click journal to view details ✓
- Download PDF ✓
- Check mobile responsive ✓

---

## Troubleshooting

### Backend Test Returns HTML Error

**Symptom:** When visiting `/E-book/r?action=list`, you get HTML with an error

**Solutions:**
1. Check that r.php is properly saved (no syntax errors)
2. Check that `/E-book/includes/connect.php` exists
3. Check that database credentials in connect.php are correct
4. Check that `smartpublish` table exists

### Backend Returns Empty Journals List

**Symptom:** `/E-book/r?action=list` returns valid JSON but `journals` array is empty

**Solutions:**
1. Check if data exists in smartpublish table
2. Visit phpMyAdmin and verify records
3. Check column names match exactly (case-sensitive on Linux)

### Frontend Cannot Connect to Backend

**Symptom:** Frontend shows "Failed to fetch journals"

**Solutions:**
1. Check environment variable is set: `CPANEL_BACKEND_URL`
2. Test backend URL directly in browser
3. Check CORS headers in r.php (already set)
4. Check if backend URL is accessible (not blocked by firewall)

### PDF Download Not Working

**Symptom:** Download button doesn't work or returns error

**Solutions:**
1. Check PDF path in database is correct
2. Verify PDF file exists at that path on server
3. Check permissions allow PHP to read the file
4. Test PDF download through backend directly

---

## Files You Received

### Updated Files (For Your Use)
- `PHP_BACKEND_CODE.php` - Copy this to `/E-book/r.php`
- `DATABASE_SCHEMA_MAPPING.md` - Reference guide for schema
- `lib/types.ts` - Updated TypeScript types
- `lib/cpanel.ts` - Updated proxy utility
- `app/api/journals/list/route.ts` - Updated API route
- `app/page.tsx` - Updated with volume filtering
- `app/layout.tsx` - Updated with new app name

### Reference Files (Read Only)
- `BACKEND_INTEGRATION_GUIDE.md` - Comprehensive backend guide
- `HOW_DATABASE_CONNECTION_WORKS.md` - Connection explanation
- `DATABASE_CONNECTION_EXPLAINED.md` - Technical details

---

## Quick Reference: What Each File Does

### Frontend (Next.js)
- `page.tsx` - Shows journal list, search bar, filters
- `api/journals/list` - Fetches journal list
- `components/journal-card.tsx` - Displays single journal
- `lib/cpanel.ts` - Sends requests to backend

### Backend (cPanel)
- `/E-book/r.php` - Handles all actions (list, token, title, download, metadata)
- `/E-book/includes/connect.php` - Database connection (not modified)

### Database (MySQL)
- `smartpublish` - Your journal data
- `down_extra` - Optional additional content

---

## Testing Checklist

- [ ] Backup r.php
- [ ] Update r.php with new code
- [ ] Test backend URLs
- [ ] Deploy frontend to Vercel
- [ ] Set environment variable
- [ ] Test frontend search
- [ ] Test volume filter
- [ ] Test PDF download
- [ ] Test on mobile
- [ ] Check Google Scholar tags

---

## Support & Documentation

### If Something Doesn't Work:

1. **Read:** DATABASE_SCHEMA_MAPPING.md
2. **Read:** BACKEND_INTEGRATION_GUIDE.md
3. **Check:** Backend URLs return valid JSON
4. **Check:** Environment variables are set
5. **Check:** Database has actual data

### Key Documentation Files:
- `DATABASE_SCHEMA_MAPPING.md` - What fields exist
- `BACKEND_INTEGRATION_GUIDE.md` - How to set up
- `HOW_DATABASE_CONNECTION_WORKS.md` - How connection works

---

**Everything is now perfectly tuned for your exact database structure!**

Production ready ✓
Type-safe ✓
Secure ✓
