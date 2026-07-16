# Code to Paste into r.php on cPanel

## ⚠️ IMPORTANT: Complete Instructions

This document contains the **EXACT CODE** you need to paste into your `r.php` file.

### File Location
```
https://intra-africajournalhub.org/E-book/r.php
```

Or via cPanel:
```
/home/[username]/public_html/E-book/r.php
```

---

## How to Update Your r.php

### Option 1: Via cPanel File Manager (Easiest)

1. Log into cPanel
2. Go to **File Manager**
3. Navigate to `/public_html/E-book/`
4. Right-click on `r.php` → **Edit**
5. Select ALL existing content (Ctrl+A)
6. Delete it
7. Paste the code from the section below (complete PHP code)
8. Click **Save**
9. Test: Visit `https://intra-africajournalhub.org/E-book/r?action=list`

### Option 2: Via SSH (For Advanced Users)

```bash
# SSH into your server
ssh username@intra-africajournalhub.org

# Backup current file
cp ~/public_html/E-book/r.php ~/public_html/E-book/r.php.backup

# Edit file
nano ~/public_html/E-book/r.php
# Paste code below, save (Ctrl+X, Y, Enter)

# Test
curl "https://intra-africajournalhub.org/E-book/r?action=list"
```

---

## Before You Paste

**Check these 3 things first:**

### 1. Database Connection Path
Find this line in the code:
```php
// Line 24-25:
// require_once(__DIR__ . '/includes/connect.php');
```

**Uncomment and verify it matches your setup:**
- If you use `/includes/connect.php` → Uncomment it
- If different location → Update the path
- If using different connection method → Keep your existing connection code

### 2. Table Name
Default table name: `smartpublish`

**If different, find and replace:**
- Search: `FROM smartpublish`
- Replace with your actual table name

### 3. PDF Storage Path
Find this line around line 287:
```php
$baseDir = realpath(__DIR__ . '/../../');
```

**Update if PDFs stored elsewhere:**
```php
// If PDFs in /public_html/pdfs/:
$baseDir = realpath('/home/' . get_current_user() . '/public_html/pdfs/');

// Or:
$baseDir = $_SERVER['DOCUMENT_ROOT'] . '/pdfs/';
```

---

## Complete PHP Code to Paste

```php
<?php
/**
 * Intra Africa Journal Hub - Backend API Handler
 * File: /E-book/r.php (or /E-book/r)
 * 
 * This file receives requests from the Next.js frontend hosted on Vercel
 * and returns journal data, PDFs, and metadata in JSON format.
 * 
 * Communication Protocol:
 * - Method: GET/POST
 * - Format: Query parameters via URL
 * - Response: JSON (except for PDF downloads which return binary)
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

// Include your database connection and functions
// IMPORTANT: Update this path to match your setup!
require_once(__DIR__ . '/includes/connect.php');

// Get action parameter
$action = isset($_GET['action']) ? $_GET['action'] : '';

try {
    switch ($action) {
        case 'list':
            handleListJournals();
            break;
        
        case 'token':
            handleTokenLookup();
            break;
        
        case 'title':
            handleTitleLookup();
            break;
        
        case 'download':
            handlePdfDownload();
            break;
        
        case 'metadata':
            handleMetadataRequest();
            break;
        
        default:
            http_response_code(400);
            echo json_encode([
                'error' => 'Invalid action',
                'message' => 'Unknown action: ' . $action
            ]);
    }
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Server error',
        'message' => $e->getMessage()
    ]);
}

/**
 * Action: list
 * Returns all journals with optional search filtering
 * Query params: search (optional)
 */
function handleListJournals() {
    global $mysqli;
    
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    
    // Build query - adjust table/column names to match your database
    $query = "SELECT 
                form_id, 
                title, 
                main_author, 
                corresponding_authors, 
                journal_name, 
                volume, 
                issue, 
                doi, 
                public_token, 
                abstract, 
                keywords, 
                path, 
                publication_date, 
                pages 
              FROM smartpublish 
              WHERE 1=1";
    
    $params = [];
    $types = '';
    
    if (!empty($search)) {
        $query .= " AND (
            title LIKE ? 
            OR main_author LIKE ? 
            OR abstract LIKE ? 
            OR keywords LIKE ?
        )";
        $searchTerm = '%' . $search . '%';
        $params = array_fill(0, 4, $searchTerm);
        $types = 'ssss';
    }
    
    $query .= " ORDER BY publication_date DESC, volume DESC, issue DESC";
    
    // Execute query
    $stmt = $mysqli->prepare($query);
    
    if (!empty($params)) {
        $stmt->bind_param($types, ...$params);
    }
    
    $stmt->execute();
    $result = $stmt->get_result();
    
    $journals = [];
    while ($row = $result->fetch_assoc()) {
        $journals[] = formatJournalRecord($row);
    }
    
    $stmt->close();
    
    // Group by journal if requested (optional feature)
    $grouped = [];
    foreach ($journals as $journal) {
        $journalName = $journal['journal_name'] ?? 'Other';
        if (!isset($grouped[$journalName])) {
            $grouped[$journalName] = [];
        }
        $grouped[$journalName][] = $journal;
    }
    
    echo json_encode([
        'journals' => $journals,
        'grouped' => $grouped,
        'total' => count($journals)
    ]);
}

/**
 * Action: token
 * Look up journal by public token (used for redirects)
 * Query params: token (required)
 */
function handleTokenLookup() {
    global $mysqli;
    
    $token = isset($_GET['token']) ? trim($_GET['token']) : '';
    
    if (empty($token)) {
        http_response_code(400);
        echo json_encode(['error' => 'Token required']);
        return;
    }
    
    $query = "SELECT 
                form_id, 
                title, 
                main_author, 
                corresponding_authors, 
                journal_name, 
                volume, 
                issue, 
                doi, 
                public_token, 
                abstract, 
                keywords, 
                path, 
                publication_date, 
                pages 
              FROM smartpublish 
              WHERE public_token = ?";
    
    $stmt = $mysqli->prepare($query);
    $stmt->bind_param('s', $token);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Journal not found']);
        $stmt->close();
        return;
    }
    
    $row = $result->fetch_assoc();
    $stmt->close();
    
    echo json_encode(formatJournalRecord($row));
}

/**
 * Action: title
 * Look up journal by title (used for detail pages)
 * Query params: title (required)
 */
function handleTitleLookup() {
    global $mysqli;
    
    $title = isset($_GET['title']) ? trim($_GET['title']) : '';
    
    if (empty($title)) {
        http_response_code(400);
        echo json_encode(['error' => 'Title required']);
        return;
    }
    
    $query = "SELECT 
                form_id, 
                title, 
                main_author, 
                corresponding_authors, 
                journal_name, 
                volume, 
                issue, 
                doi, 
                public_token, 
                abstract, 
                keywords, 
                path, 
                publication_date, 
                pages 
              FROM smartpublish 
              WHERE title = ? OR REPLACE(LOWER(title), ' ', '-') = LOWER(?)";
    
    $stmt = $mysqli->prepare($query);
    $stmt->bind_param('ss', $title, $title);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Journal not found']);
        $stmt->close();
        return;
    }
    
    $row = $result->fetch_assoc();
    $stmt->close();
    
    echo json_encode(formatJournalRecord($row));
}

/**
 * Action: download
 * Return PDF file for download
 * Query params: form_id (required)
 */
function handlePdfDownload() {
    global $mysqli;
    
    $formId = isset($_GET['form_id']) ? trim($_GET['form_id']) : '';
    
    if (empty($formId)) {
        http_response_code(400);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'form_id required']);
        return;
    }
    
    // Get PDF path from database
    $query = "SELECT path, title FROM smartpublish WHERE form_id = ?";
    $stmt = $mysqli->prepare($query);
    $stmt->bind_param('s', $formId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'PDF not found']);
        $stmt->close();
        return;
    }
    
    $row = $result->fetch_assoc();
    $stmt->close();
    
    $pdfPath = $row['path'];
    $title = $row['title'];
    
    // Verify file exists and is within allowed directory
    $fullPath = realpath($pdfPath);
    $baseDir = realpath(__DIR__ . '/../../');
    
    if (!$fullPath || strpos($fullPath, $baseDir) !== 0 || !file_exists($fullPath)) {
        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'File not found']);
        return;
    }
    
    // Serve the PDF
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="' . basename($title) . '.pdf"');
    header('Content-Length: ' . filesize($fullPath));
    readfile($fullPath);
}

/**
 * Action: metadata
 * Return Google Scholar compatible metadata
 * Query params: form_id (required)
 */
function handleMetadataRequest() {
    global $mysqli;
    
    $formId = isset($_GET['form_id']) ? trim($_GET['form_id']) : '';
    
    if (empty($formId)) {
        http_response_code(400);
        echo json_encode(['error' => 'form_id required']);
        return;
    }
    
    $query = "SELECT 
                form_id, 
                title, 
                main_author, 
                corresponding_authors, 
                journal_name, 
                volume, 
                issue, 
                doi, 
                abstract, 
                publication_date, 
                pages 
              FROM smartpublish 
              WHERE form_id = ?";
    
    $stmt = $mysqli->prepare($query);
    $stmt->bind_param('s', $formId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Metadata not found']);
        $stmt->close();
        return;
    }
    
    $row = $result->fetch_assoc();
    $stmt->close();
    
    // Parse authors
    $authors = [];
    if (!empty($row['main_author'])) {
        $authors[] = $row['main_author'];
    }
    if (!empty($row['corresponding_authors'])) {
        $authorsStr = $row['corresponding_authors'];
        $authorList = array_map('trim', explode(',', $authorsStr));
        $authors = array_merge($authors, $authorList);
    }
    
    // Format metadata for Scholar
    $metadata = [
        'title' => $row['title'],
        'authors' => array_unique($authors),
        'abstract' => $row['abstract'],
        'publication_date' => $row['publication_date'],
        'journal' => $row['journal_name'],
        'volume' => $row['volume'],
        'issue' => $row['issue'],
        'pages' => $row['pages'],
        'doi' => $row['doi']
    ];
    
    echo json_encode($metadata);
}

/**
 * Helper function to format journal records
 * Ensures consistent data structure
 */
function formatJournalRecord($row) {
    return [
        'form_id' => $row['form_id'] ?? '',
        'title' => $row['title'] ?? '',
        'main_author' => $row['main_author'] ?? '',
        'corresponding_authors' => $row['corresponding_authors'] ?? '',
        'journal_name' => $row['journal_name'] ?? '',
        'volume' => $row['volume'] ?? '',
        'issue' => $row['issue'] ?? '',
        'doi' => $row['doi'] ?? '',
        'public_token' => $row['public_token'] ?? '',
        'abstract' => $row['abstract'] ?? '',
        'keywords' => $row['keywords'] ?? '',
        'path' => $row['path'] ?? '',
        'publication_date' => $row['publication_date'] ?? '',
        'pages' => $row['pages'] ?? '',
        'pdf_url' => '/api/download?form_id=' . ($row['form_id'] ?? '')
    ];
}

?>
```

---

## After Pasting - Verification Steps

### Test 1: List All Journals
```
https://intra-africajournalhub.org/E-book/r?action=list
```
Expected: JSON array with your journals

### Test 2: Search
```
https://intra-africajournalhub.org/E-book/r?action=list&search=blockchain
```
Expected: Filtered results

### Test 3: Get Metadata
```
https://intra-africajournalhub.org/E-book/r?action=metadata&form_id=123
```
(Replace 123 with actual form_id from your database)
Expected: Journal metadata

---

## Common Issues & Fixes

| Error | Solution |
|-------|----------|
| `Fatal error: Call to undefined variable '$mysqli'` | Database connection not working. Update `require_once()` path |
| `Column 'volume' doesn't exist` | Rename column in database or update queries |
| HTML error page instead of JSON | Check PHP error logs, ensure no syntax errors |
| Empty results | Verify `smartpublish` table has data |
| PDF download fails | Check file path in database `path` column |

---

## Success Indicators

✅ You'll know it's working when:
1. `action=list` returns JSON with journals
2. Frontend shows "Showing X journals"
3. Search returns filtered results
4. Volume filter appears and works
5. PDFs download successfully

---

**That's it! You're done with the backend setup.** 🎉
