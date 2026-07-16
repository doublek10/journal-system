# Backend Integration Guide - IAJH

## Overview

Your Next.js application on Vercel communicates with your existing cPanel backend via API calls. This guide explains how to set up the backend to properly handle requests from the Next.js frontend.

## Backend File Location

**File:** `/E-book/r.php` (or `/E-book/r` depending on your server configuration)

**URL:** `https://intra-africajournalhub.org/E-book/r`

## Implementation Steps

### Step 1: Backup Your Current File

Before making changes, backup your existing `r.php` file:

```bash
cp /public_html/E-book/r.php /public_html/E-book/r.php.backup
```

### Step 2: Update Your r.php File

Replace or update your `/E-book/r.php` file with the code provided in `PHP_BACKEND_CODE.php`. 

**Key sections to include:**

1. **Database Connection** - Ensure your `mysqli` connection is available
2. **CORS Headers** - Allow requests from your Vercel domain
3. **Action Handlers** - Five action types the frontend will call
4. **Data Formatting** - Consistent JSON response structure

### Step 3: Verify Database Connection

Make sure your file can access the database connection. Update these lines in the provided code:

```php
// Find this line (around line 24):
// require_once(__DIR__ . '/includes/connect.php');

// Update the path to match your setup - could be:
require_once(__DIR__ . '/includes/connect.php');  // If using the provided connect.php
// OR
require_once($_SERVER['DOCUMENT_ROOT'] . '/includes/connect.php');
// OR use your existing database connection method
```

### Step 4: Update Table Names (If Different)

If your database table names are different from `smartpublish`, update all `SELECT` queries:

```php
// Find: FROM smartpublish
// Replace with your actual table name

// Example if using different table:
FROM my_journal_table
```

### Step 5: Verify PDF Path Configuration

The PDF download function needs to know where PDFs are stored. Update this line:

```php
// Around line 287:
$baseDir = realpath(__DIR__ . '/../../');

// If PDFs are stored elsewhere, adjust the path:
$baseDir = realpath('/path/to/your/pdfs/');
// OR
$baseDir = $_SERVER['DOCUMENT_ROOT'] . '/pdfs/';
```

### Step 6: Test the Connection

Once deployed, test each endpoint from your terminal:

```bash
# Test list endpoint
curl "https://intra-africajournalhub.org/E-book/r?action=list"

# Test search
curl "https://intra-africajournalhub.org/E-book/r?action=list&search=blockchain"

# Test token lookup
curl "https://intra-africajournalhub.org/E-book/r?action=token&token=YOUR_TOKEN"

# Test metadata
curl "https://intra-africajournalhub.org/E-book/r?action=metadata&form_id=123"
```

Expected response: Valid JSON with journal data.

## API Actions Reference

### 1. **list** - Get All Journals

**Request:**
```
GET /E-book/r?action=list&search=optional_search_term
```

**Response:**
```json
{
  "journals": [
    {
      "form_id": "123",
      "title": "AI in Healthcare",
      "main_author": "Dr. John Doe",
      "journal_name": "Medical Journal",
      "volume": "5",
      "issue": "2",
      "doi": "10.1234/example",
      "abstract": "...",
      "publication_date": "2024-01-15",
      "pages": "45-67",
      "pdf_url": "/api/download?form_id=123"
    }
  ],
  "grouped": {
    "Medical Journal": [...],
    "Tech Review": [...]
  },
  "total": 42
}
```

### 2. **token** - Lookup by Public Token

**Request:**
```
GET /E-book/r?action=token&token=abc123xyz
```

**Response:**
Single journal object (same format as list)

### 3. **title** - Lookup by Title

**Request:**
```
GET /E-book/r?action=title&title=AI in Healthcare
```

**Response:**
Single journal object

### 4. **download** - Get PDF File

**Request:**
```
GET /E-book/r?action=download&form_id=123
```

**Response:**
Binary PDF file (Content-Type: application/pdf)

### 5. **metadata** - Get Scholar Metadata

**Request:**
```
GET /E-book/r?action=metadata&form_id=123
```

**Response:**
```json
{
  "title": "AI in Healthcare",
  "authors": ["Dr. John Doe", "Dr. Jane Smith"],
  "abstract": "...",
  "publication_date": "2024-01-15",
  "journal": "Medical Journal",
  "volume": "5",
  "issue": "2",
  "pages": "45-67",
  "doi": "10.1234/example"
}
```

## Frontend Configuration

The Next.js frontend expects these environment variables:

**In Vercel Project Settings** → **Environment Variables**:

```
CPANEL_BACKEND_URL=https://intra-africajournalhub.org/E-book/r
```

This is already set in the project's `.env.local` but needs to be configured in Vercel Dashboard for production.

## Troubleshooting

### Issue: CORS Errors

**Solution:** Ensure these headers are in your r.php:

```php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
```

### Issue: "Failed to fetch journals"

Check:
1. Is `r.php` accessible from the web? Test: `https://intra-africajournalhub.org/E-book/r?action=list`
2. Is database connection working?
3. Are table names correct?
4. Check PHP error logs in cPanel

### Issue: PDFs not downloading

Check:
1. Is the `path` field in database pointing to correct location?
2. Does the PDF file exist on the server?
3. Are file permissions correct? (Should be readable)

### Issue: Empty results

Check:
1. Are journals in the database? Test directly: 
   ```sql
   SELECT COUNT(*) FROM smartpublish;
   ```
2. Are required fields populated (title, form_id, etc.)?

## Database Schema Reference

Your `smartpublish` table should have these columns:

```sql
- form_id (PRIMARY KEY)
- title
- main_author
- corresponding_authors
- journal_name
- volume
- issue
- doi
- public_token
- abstract
- keywords
- path (full path to PDF file)
- publication_date
- pages
```

If you have different column names, update the SQL queries in the PHP code.

## Security Considerations

1. **CORS:** The provided code allows all origins (`*`). For production, consider restricting to your Vercel domain:
   ```php
   header('Access-Control-Allow-Origin: *.vercel.app');
   ```

2. **Input Validation:** All user inputs are parameterized to prevent SQL injection

3. **File Path Security:** PDF downloads verify file location before serving to prevent directory traversal

4. **Rate Limiting:** Consider adding rate limiting if needed (requires additional setup)

## Performance Optimization

The Next.js frontend caches API responses:
- List endpoint: Cached for 5 minutes
- Detail endpoints: Cached for 5 minutes

This reduces load on your backend. No database caching needed.

## Contact & Support

If you encounter issues:
1. Check the TROUBLESHOOTING section above
2. Verify all paths and database configurations
3. Test endpoints with curl/Postman
4. Check PHP error logs in cPanel
