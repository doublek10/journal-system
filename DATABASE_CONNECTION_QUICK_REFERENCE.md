# Database Connection - Quick Reference

## The Key Line in r.php

At the top of your `r.php` file, the connection happens with ONE line:

```php
require_once(__DIR__ . '/includes/connect.php');
```

This line **includes and reuses your existing database connection file**.

---

## What This Line Does

```
┌────────────────────────────────────────────┐
│  Your r.php File                           │
│                                            │
│  require_once(__DIR__ . '/...connect.php') │
│         ↓                                  │
│         Points to: /E-book/includes/       │
│         Loads: connect.php                 │
│                                            │
└────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────┐
│  connect.php (Your Existing File)          │
│                                            │
│  $mysqli = new mysqli(                     │
│    'localhost',         // Host            │
│    'user_xyz',          // Username        │
│    'password_xyz',      // Password        │
│    'database_xyz'       // Database        │
│  );                                        │
│                                            │
│  Now $mysqli is available for queries     │
│                                            │
└────────────────────────────────────────────┘
        ↓
┌────────────────────────────────────────────┐
│  MySQL Server                              │
│                                            │
│  Database: rxtdhqwu_iajourna_researcherpro│
│  Table: smartpublish                       │
│  Rows: ~50 journal entries                │
│                                            │
└────────────────────────────────────────────┘
```

---

## Your Existing connect.php

Find this file in cPanel and copy the code:

**Location**: `/E-book/includes/connect.php`

**Typical Content**:

```php
<?php
// Database connection for Intra Africa Journal Hub
$mysqli = new mysqli(
    'localhost',                              // Host (always localhost on cPanel)
    'rxtdhqwu_user123',                      // MySQL username from cPanel
    'your_secure_password_here',             // MySQL password from cPanel
    'rxtdhqwu_iajourna_researcherpro'        // Database name from cPanel
);

// Check if connection failed
if ($mysqli->connect_error) {
    die('Database connection failed: ' . $mysqli->connect_error);
}

// Set character encoding
$mysqli->set_charset("utf8mb4");
?>
```

---

## How r.php Uses the Connection

**Step 1**: Include connect.php (at top of r.php)
```php
require_once(__DIR__ . '/includes/connect.php');
// Now $mysqli is available
```

**Step 2**: Use $mysqli in functions
```php
function handleListJournals() {
    global $mysqli;  // Access the global $mysqli variable
    
    $query = "SELECT * FROM smartpublish";
    $stmt = $mysqli->prepare($query);  // Use $mysqli
    $stmt->execute();
    $result = $stmt->get_result();
    
    return $result->fetch_all(MYSQLI_ASSOC);
}
```

**Step 3**: Return JSON to frontend
```php
echo json_encode([
    'journals' => $journals,
    'total' => count($journals)
]);
```

---

## Connection Verification Checklist

### 1. Check connect.php Exists

**In cPanel File Manager:**
```
✓ /E-book/
  └─ includes/
     └─ connect.php  ← Should exist here
```

If it doesn't exist, create it with your cPanel MySQL credentials.

### 2. Verify MySQL Credentials

**In cPanel:**
1. Go to **MySQL Databases**
2. Find your database: `rxtdhqwu_iajourna_researcherpro`
3. Go to **MySQL Users**
4. Find your user: `rxtdhqwu_user123` (or similar)
5. Copy the username and password

### 3. Test Connection with Simple Script

Create `/E-book/test-connection.php`:

```php
<?php
require_once(__DIR__ . '/includes/connect.php');

if ($mysqli->connect_error) {
    echo "Connection FAILED: " . $mysqli->connect_error;
} else {
    echo "Connection SUCCESSFUL";
    
    // Test query
    $query = "SELECT COUNT(*) as count FROM smartpublish";
    $result = $mysqli->query($query);
    $row = $result->fetch_assoc();
    echo "<br>Journals in database: " . $row['count'];
}
?>
```

**Access in browser:**
```
https://intra-africajournalhub.org/E-book/test-connection.php
```

**Expected output:**
```
Connection SUCCESSFUL
Journals in database: 45
```

---

## Database Query Pattern Used in r.php

All database queries in r.php follow this pattern:

### Pattern 1: SELECT All with Filters

```php
function handleListJournals() {
    global $mysqli;
    
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    
    // 1. Build query with placeholders (?)
    $query = "SELECT * FROM smartpublish WHERE 1=1";
    
    if (!empty($search)) {
        $query .= " AND (title LIKE ? OR main_author LIKE ?)";
    }
    
    // 2. Prepare statement
    $stmt = $mysqli->prepare($query);
    
    // 3. Bind parameters (convert ? to actual values)
    if (!empty($search)) {
        $searchTerm = '%' . $search . '%';
        $stmt->bind_param('ss', $searchTerm, $searchTerm);  // 'ss' = two strings
    }
    
    // 4. Execute query
    $stmt->execute();
    
    // 5. Get results
    $result = $stmt->get_result();
    $journals = [];
    while ($row = $result->fetch_assoc()) {
        $journals[] = $row;
    }
    
    // 6. Close statement
    $stmt->close();
    
    // 7. Return JSON
    echo json_encode($journals);
}
```

### Pattern 2: SELECT by ID

```php
function handleTokenLookup() {
    global $mysqli;
    
    $token = isset($_GET['token']) ? trim($_GET['token']) : '';
    
    if (empty($token)) {
        http_response_code(400);
        echo json_encode(['error' => 'Token required']);
        return;
    }
    
    // 1. Query with placeholder
    $query = "SELECT * FROM smartpublish WHERE public_token = ?";
    
    // 2. Prepare and bind
    $stmt = $mysqli->prepare($query);
    $stmt->bind_param('s', $token);  // 's' = string
    
    // 3. Execute
    $stmt->execute();
    
    // 4. Get result
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Not found']);
        return;
    }
    
    $row = $result->fetch_assoc();
    $stmt->close();
    
    echo json_encode($row);
}
```

### Parameter Binding Types

When you see `bind_param('ss', $var1, $var2)`, the first argument tells MySQL the data type:

| Type | Meaning | Example |
|------|---------|---------|
| `s` | String | Title, author name |
| `i` | Integer | form_id, volume |
| `d` | Double/Float | Price, rating |
| `b` | Blob | Binary data |

**Examples:**
```php
$stmt->bind_param('s', $string);           // One string
$stmt->bind_param('ss', $str1, $str2);     // Two strings
$stmt->bind_param('is', $id, $name);       // Integer, then string
$stmt->bind_param('sis', $id, $name, $search); // Integer, string, string
```

---

## Database Queries Used in r.php

### 1. List All Journals

```php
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
ORDER BY publication_date DESC, volume DESC, issue DESC";

// No parameters needed
$stmt = $mysqli->prepare($query);
$stmt->execute();
```

### 2. Search Journals

```php
$query = "SELECT * FROM smartpublish 
WHERE title LIKE ? 
OR main_author LIKE ? 
OR abstract LIKE ? 
OR keywords LIKE ?";

// 4 string parameters (search in 4 columns)
$stmt = $mysqli->prepare($query);
$searchTerm = '%' . $search . '%';
$stmt->bind_param('ssss', $searchTerm, $searchTerm, $searchTerm, $searchTerm);
$stmt->execute();
```

### 3. Lookup by Token

```php
$query = "SELECT * FROM smartpublish 
WHERE public_token = ?";

// 1 string parameter
$stmt = $mysqli->prepare($query);
$stmt->bind_param('s', $token);
$stmt->execute();
```

### 4. Lookup by Title

```php
$query = "SELECT * FROM smartpublish 
WHERE title = ? 
OR REPLACE(LOWER(title), ' ', '-') = LOWER(?)";

// 2 string parameters
$stmt = $mysqli->prepare($query);
$stmt->bind_param('ss', $title, $title);
$stmt->execute();
```

### 5. Download PDF

```php
$query = "SELECT path FROM smartpublish 
WHERE form_id = ?";

// 1 integer parameter
$stmt = $mysqli->prepare($query);
$stmt->bind_param('i', $form_id);
$stmt->execute();
```

---

## Testing the API Endpoints

After you paste r.php, test each endpoint:

### Test 1: List All Journals
```
https://intra-africajournalhub.org/E-book/r?action=list
```
Expected: JSON array of all journals

### Test 2: Search Journals
```
https://intra-africajournalhub.org/E-book/r?action=list&search=climate
```
Expected: JSON array of journals containing "climate"

### Test 3: Lookup by Token
```
https://intra-africajournalhub.org/E-book/r?action=token&token=abc123xyz456
```
Expected: Single journal with that token

### Test 4: Lookup by Title
```
https://intra-africajournalhub.org/E-book/r?action=title&title=Climate-Change
```
Expected: Single journal with that title

### Test 5: Download PDF
```
https://intra-africajournalhub.org/E-book/r?action=download&form_id=1
```
Expected: PDF file downloads

### Test 6: Scholar Metadata
```
https://intra-africajournalhub.org/E-book/r?action=metadata&form_id=1
```
Expected: JSON with citation metadata

---

## Error Responses

If something goes wrong, r.php returns JSON error:

```json
{
    "error": "Database connection failed",
    "message": "Access denied for user 'xyz'@'localhost'"
}
```

Common errors and solutions:

| Error | Cause | Solution |
|-------|-------|----------|
| "Connection failed" | Wrong credentials | Check cPanel MySQL Users |
| "Table doesn't exist" | Wrong table name | Check phpMyAdmin |
| "Column not found" | Wrong column name | Update query to match table |
| "No data found" | Empty result | Verify data exists in phpMyAdmin |

---

## Summary

The database connection for the new API is:

1. **One line** includes the existing connection file
2. **Uses** your existing cPanel MySQL credentials
3. **Queries** your existing `smartpublish` table
4. **Returns** JSON responses to the frontend

No new database, no new credentials, no new setup—just a new PHP file that wraps your existing database with API endpoints!
