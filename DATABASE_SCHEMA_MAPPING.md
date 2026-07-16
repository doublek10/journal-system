# Database Schema Mapping - Intra Africa Journal Hub [IAJH]

## Your Actual Database Structure

### Table: `smartpublish`
```sql
CREATE TABLE `smartpublish` (
  `id` int NOT NULL,
  `form_id` varchar(20) NOT NULL,
  `title` varchar(255) NOT NULL,
  `path` text NOT NULL,
  `doi` varchar(16) DEFAULT NULL,
  `public_token` varchar(32) DEFAULT NULL,
  `volume` varchar(20) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1;
```

**Sample Data:**
```
id: 6
form_id: 'indx1-1176296'
title: 'INFLUENCE OF PROFESSIONAL DEVELOPMENT ON THE IMPLEMENTATION OF E-GOVERNMENT SERVICE ACROSS HUDUMA CENTRES IN KENYA'
path: '/home/rxtdhqwu/intra-africajournalhub.org/E-book/uploads/indx1-1176296.pdf'
doi: 'mKwqgW5LLhWcYndj'
public_token: 'PxNDsyieoHV3TXW27bddb31bcf'
volume: 'VOLUME 1 ISSUE 1'
```

### Table: `down_extra` (Optional - for additional content)
```sql
CREATE TABLE `down_extra` (
  `exid` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL,
  `form_id` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contend` longtext COLLATE utf8mb4_unicode_ci
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

---

## How the Next.js + PHP Integration Works

### 1. Data Flow

```
Frontend (Next.js)
    ↓ HTTP Request
/api/journals/list?search=climate&volume=1
    ↓ (Calls cpanel proxy)
https://intra-africajournalhub.org/E-book/r?action=list&search=climate&volume=1
    ↓ (cPanel backend)
r.php connects using: require_once(...'/includes/connect.php')
    ↓ (Creates $mysqli object)
$mysqli queries smartpublish table
    ↓
PHP returns JSON:
{
  "journals": [
    {
      "form_id": "indx1-1176296",
      "title": "INFLUENCE OF...",
      "doi": "mKwqgW5LLhWcYndj",
      "public_token": "PxNDsyieoHV3TXW27bddb31bcf",
      "path": "/home/rxtdhqwu/...",
      "volume": "VOLUME 1 ISSUE 1",
      "volume_number": "1",
      "pdf_url": "/api/download?form_id=indx1-1176296"
    }
  ],
  "volumes": ["1", "2", "3"],
  "total": 15
}
    ↓
Frontend displays journals
```

---

## Database Fields Used by Each API Action

### Action: `list`
Returns all journals with search and volume filtering

**Query:**
```sql
SELECT 
  id, form_id, title, path, doi, public_token, volume
FROM smartpublish 
WHERE 1=1
  AND (title LIKE ?)
  AND (volume LIKE ?)
ORDER BY volume DESC, id DESC
```

**Fields Used:**
- `form_id` - Unique identifier for the journal
- `title` - Journal title (searchable)
- `path` - Local file path to PDF
- `doi` - Digital Object Identifier
- `public_token` - Public token for sharing
- `volume` - Volume info (e.g., "VOLUME 1 ISSUE 1")

**Output Format:**
```json
{
  "journals": [...],
  "volumes": ["1", "2", "3"],
  "total": 15
}
```

---

### Action: `token`
Look up a single journal by its public token

**Query:**
```sql
SELECT 
  id, form_id, title, path, doi, public_token, volume
FROM smartpublish 
WHERE public_token = ?
```

**Fields Used:**
- `public_token` - Used to lookup the journal
- All other fields returned as-is

**Output Format:**
```json
{
  "form_id": "indx1-1176296",
  "title": "...",
  "doi": "...",
  "public_token": "...",
  "path": "...",
  "volume": "...",
  "volume_number": "1",
  "pdf_url": "..."
}
```

---

### Action: `title`
Look up a journal by its title

**Query:**
```sql
SELECT 
  id, form_id, title, path, doi, public_token, volume
FROM smartpublish 
WHERE title LIKE ? 
LIMIT 1
```

**Fields Used:**
- `title` - Used for lookup (LIKE search)
- All other fields returned

---

### Action: `download`
Download the PDF file

**Query:**
```sql
SELECT path, title, form_id 
FROM smartpublish 
WHERE form_id = ?
```

**Fields Used:**
- `form_id` - URL parameter to identify which PDF
- `path` - Full file path on server
- `title` - Used for the download filename

**Response:**
- Binary PDF file data
- Content-Type: application/pdf

---

### Action: `metadata`
Get metadata for Google Scholar

**Query:**
```sql
SELECT 
  form_id, title, doi, volume
FROM smartpublish 
WHERE form_id = ?
```

**Plus optional:**
```sql
SELECT contend 
FROM down_extra 
WHERE form_id = ?
```

**Output Format:**
```json
{
  "title": "...",
  "doi": "...",
  "volume": "...",
  "form_id": "...",
  "content": "..." (from down_extra, if available)
}
```

---

## Volume Extraction

Your `volume` field contains values like: `"VOLUME 1 ISSUE 1"`

The PHP backend extracts the volume number using regex:
```php
preg_match('/VOLUME\s+(\d+)/i', 'VOLUME 1 ISSUE 1', $matches);
// Returns: "1"
```

This is stored as `volume_number` in the response for easier filtering.

---

## Frontend Usage

### List Journals
```typescript
// Fetch all journals
const response = await fetch('/api/journals/list');
const { journals, volumes } = await response.json();

// Search
const searchResponse = await fetch('/api/journals/list?search=climate');

// Filter by volume
const volumeResponse = await fetch('/api/journals/list?volume=1');

// Both search and volume
const both = await fetch('/api/journals/list?search=climate&volume=1');
```

### Get Journal Details
```typescript
// By token
const tokenResponse = await fetch('/api/journals/by-token?token=PxNDsyieoHV3TXW27bddb31bcf');

// By title
const titleResponse = await fetch('/api/journals/by-title?title=INFLUENCE%20OF...');
```

### Download PDF
```typescript
// Direct backend URL
window.open(`https://intra-africajournalhub.org/E-book/r?action=download&form_id=indx1-1176296`);

// Or through Next.js proxy
window.open('/api/download?form_id=indx1-1176296');
```

### Get Metadata
```typescript
const metaResponse = await fetch('/api/metadata/scholar?form_id=indx1-1176296');
const { title, doi, volume } = await metaResponse.json();
```

---

## Error Handling

All errors from the backend are passed through as JSON:

```json
{
  "error": "Journal not found",
  "message": "Cannot find journal with form_id: xyz"
}
```

HTTP Status Codes:
- `200` - Success
- `400` - Bad request (missing required parameters)
- `404` - Not found (journal doesn't exist)
- `500` - Server error

---

## Key Points

1. **Only 7 fields** in smartpublish table are used
2. **Volume format**: "VOLUME X ISSUE Y" → extracted as number
3. **PDF path**: Full server path, must be readable by PHP
4. **public_token**: Unique identifier for sharing links
5. **form_id**: Internal identifier, used in URLs and lookups
6. **Optional**: down_extra table for additional content

---

## Connection Details

### How PHP Connects to Database

**File:** `/E-book/includes/connect.php`

```php
$mysqli = new mysqli(
    'localhost',                              // Host
    'rxtdhqwu_user123',                      // Username
    'your_password',                         // Password
    'rxtdhqwu_iajourna_researcherpro'        // Database
);
```

The new r.php simply loads this existing file:
```php
require_once(__DIR__ . '/includes/connect.php');
```

Then uses `$mysqli` for all queries:
```php
$stmt = $mysqli->prepare("SELECT ... FROM smartpublish WHERE ...");
$stmt->bind_param('s', $parameter);
$stmt->execute();
$result = $stmt->get_result();
```

---

## Testing the Backend

Test each action with curl:

```bash
# List journals
curl "https://intra-africajournalhub.org/E-book/r?action=list"

# List with search
curl "https://intra-africajournalhub.org/E-book/r?action=list&search=climate"

# By token
curl "https://intra-africajournalhub.org/E-book/r?action=token&token=PxNDsyieoHV3TXW27bddb31bcf"

# By title
curl "https://intra-africajournalhub.org/E-book/r?action=title&title=INFLUENCE"

# Get metadata
curl "https://intra-africajournalhub.org/E-book/r?action=metadata&form_id=indx1-1176296"

# Download PDF (returns binary)
curl -O "https://intra-africajournalhub.org/E-book/r?action=download&form_id=indx1-1176296"
```

All should return JSON (except download which returns PDF file).
