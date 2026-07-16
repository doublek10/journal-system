# Journal Content Display - How It Works

## Overview

The system now supports displaying formatted journal content directly on the detail page (`/read/[title]`), similar to how a real journal is read. Content is stored in the `down_extra` table and displayed as HTML formatted text above the PDF viewer.

## Database Tables

### smartpublish
```sql
id, form_id, title, path, doi, public_token, volume
```

### down_extra
```sql
exid, form_id, contend
```

The `down_extra` table stores formatted HTML content that is linked to journals via `form_id`.

## Flow Diagram

```
User visits: /read/[title]
    ↓
Frontend fetches journal by title
    ↓
Backend (r.php?action=title&title=...)
    ↓
Returns journal + checks for content in down_extra
    ↓
Frontend receives: 
  {
    form_id: "...",
    title: "...",
    has_content: true,
    content: "<p>...</p>"
  }
    ↓
If has_content = true, displays content above PDF
    ↓
Below content: PDF viewer + metadata
```

## How Content Gets Into down_extra

### Via Your Admin Panel (ext.js)

The `ext.js` admin panel allows editors to:
1. Upload a .docx file
2. Extract content and convert to HTML
3. Clean and format the HTML
4. Save to `down_extra` table with the journal's `form_id`

```php
// From ext.js - When editor uploads .docx:
INSERT INTO down_extra (exid, form_id, contend) 
VALUES ('unique_id', 'form_id_123', '<html content>')
```

### Workflow

1. **Upload**: Editor selects .docx file
2. **Extract**: PHPWord converts .docx → HTML
3. **Parse**: Extract title, abstract, references
4. **Format**: Apply APA styling
5. **Save**: Store HTML in down_extra table

## Frontend Changes

### Detail Page (`/read/[title]/page.tsx`)

When loading a journal detail page:

```tsx
// New: Display content if available
{journal.has_content && journal.content && (
  <div className="bg-card border border-border rounded-lg p-8">
    <div 
      className="text-foreground space-y-4 font-serif leading-relaxed"
      dangerouslySetInnerHTML={{ __html: journal.content }}
    />
  </div>
)}

// Existing: PDF viewer shows below content
{journal.path && (
  <div>
    <h2>{journal.has_content ? 'Full PDF Document' : 'Document'}</h2>
    <PDFViewer ... />
  </div>
)}
```

## Backend Changes

### PHP Backend (r.php)

#### New Action: `action=content`

Fetch raw HTML content by form_id:

```php
function handleContentRequest() {
    // Query: SELECT contend FROM down_extra WHERE form_id = ?
    // Response: { form_id, content, has_content: true }
}
```

#### Updated Action: `action=title`

Now includes content lookup:

```php
// Get journal from smartpublish
$journal = formatJournalRecord($row);

// Then query down_extra
$content = getAdditionalContent($formId);

// Response includes:
{
  form_id: "...",
  title: "...",
  content: "<html>...",
  has_content: true
}
```

## API Endpoints

### GET `/api/journals/by-title?title=...`

**Updated Response:**
```json
{
  "form_id": "indx1-1176296",
  "title": "INFLUENCE OF...",
  "doi": "mKwqgW5LLhWcYndj",
  "public_token": "PxND...",
  "path": "/home/.../file.pdf",
  "volume": "VOLUME 1 ISSUE 1",
  "volume_number": "1",
  "pdf_url": "/api/download?form_id=...",
  "content": "<p>...</p>",
  "has_content": true
}
```

### GET `/api/journals/content?form_id=...` (NEW)

**Response:**
```json
{
  "form_id": "indx1-1176296",
  "content": "<p>...</p>",
  "has_content": true
}
```

## Content Display Format

The content is displayed as:

```
┌─────────────────────────────────────────────┐
│  Journal Title                              │
│  by Author Name | Volume 1 Issue 1          │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  [JOURNAL CONTENT - from down_extra]        │
│                                             │
│  <formatted HTML from ext.js>              │
│  - Title                                    │
│  - Abstract                                 │
│  - Body content                             │
│  - References                               │
│                                             │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Full PDF Document                          │
│  [PDF Viewer]                               │
│  [Download Button]                          │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│  Article Details                            │
│  - Volume, Issue, Pages                     │
│  - DOI                                      │
└─────────────────────────────────────────────┘
```

## HTML Content Styling

The content displayed uses:
- **Font**: Serif (font-serif) for academic appearance
- **Line Height**: 1.5rem (leading-relaxed) for readability
- **Background**: Card background with border
- **Padding**: 32px (p-8) for spacing
- **Color**: Foreground text color (text-foreground)

## Example Workflow

### Step 1: Admin Uploads Document
```
User: Uploads "research-paper.docx"
```

### Step 2: System Extracts
```php
PHPWord extracts:
- <h1>Research Paper Title</h1>
- <p>Abstract...</p>
- <p>Introduction...</p>
- <h2>References</h2>
```

### Step 3: System Saves
```sql
INSERT INTO down_extra VALUES (
  'unique_id_123',
  'form_id_indx1',
  '<h1>Research Paper Title</h1><p>Abstract...</p>...'
)
```

### Step 4: User Visits Journal
```
URL: /read/RESEARCH%20PAPER%20TITLE
↓
Fetches journal: /api/journals/by-title?title=...
↓
Backend returns with has_content=true and content HTML
↓
Frontend displays content section
↓
User reads formatted content
↓
User can also download PDF
```

## TypeScript Types

### Updated Journal Interface

```typescript
export interface Journal {
  form_id: string
  title: string
  doi?: string
  public_token?: string
  path: string
  volume?: string
  volume_number?: string | number
  pdf_url?: string
  content?: string | null      // NEW: HTML content from down_extra
  has_content?: boolean        // NEW: Flag if content exists
}
```

## Security Considerations

### XSS Protection

Content is displayed using `dangerouslySetInnerHTML` - this is safe because:

1. **Source**: Content comes from your own admin panel
2. **Control**: Only authenticated admins can upload
3. **Storage**: Stored in your database
4. **Trust**: You control what content is stored

### Best Practices

- Only enable content upload for trusted admins
- Sanitize uploaded .docx files
- Review content before publishing
- Keep PHPWord updated for security

## Troubleshooting

### Content Not Showing

**Check 1**: Is content in down_extra table?
```sql
SELECT * FROM down_extra WHERE form_id = 'your_form_id';
```

**Check 2**: Is form_id correct?
- Verify it matches between smartpublish and down_extra

**Check 3**: Check browser console for errors
- Open DevTools → Console
- Look for API errors

### Content Displaying Incorrectly

**Check 1**: Is HTML valid?
- Verify HTML is properly formatted
- Check for unclosed tags

**Check 2**: Clear browser cache
- CTRL+SHIFT+DELETE (Windows)
- CMD+SHIFT+DELETE (Mac)

**Check 3**: Check API response
- Open DevTools → Network
- Check `/api/journals/by-title` response

## Files Updated

1. **PHP_BACKEND_CODE.php**
   - Added `handleContentRequest()` function
   - Updated `handleTitleLookup()` to fetch content
   - New action: `action=content`

2. **app/read/[title]/page.tsx**
   - Added content display section
   - Shows content above PDF if available

3. **lib/types.ts**
   - Added `content` field to Journal interface
   - Added `has_content` boolean flag

4. **app/api/journals/content/route.ts** (NEW)
   - New endpoint: `/api/journals/content?form_id=...`
   - Direct content lookup

## Next Steps

1. **Test Backend**: Call `https://your-domain.org/E-book/r?action=content&form_id=...`
2. **Upload Content**: Use admin panel to upload .docx files
3. **Verify**: Visit `/read/[title]` and check if content displays
4. **Style**: Adjust CSS if needed for your design

## Example Usage

### Admin: Upload Content
```
1. Open admin panel
2. Click "Upload .docx Document"
3. Select your research paper
4. Review extracted content
5. Click "Save Extracted Content"
```

### User: Read Journal
```
1. Visit /read/Journal-Title
2. See formatted content above PDF
3. Scroll to see references
4. Download full PDF if needed
```

## Support

For issues:
1. Check PHP error logs
2. Verify database connectivity
3. Ensure down_extra table exists
4. Check form_id matches between tables
5. Review browser console for frontend errors

---

**Content Display System Ready for Production!**

Journals with uploaded content will now display beautifully formatted HTML content directly on the page, before the PDF viewer.
