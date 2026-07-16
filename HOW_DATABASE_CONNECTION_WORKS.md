# How the Database Connection Works - Simple Explanation

## TL;DR (The Quick Answer)

The PHP code connects to your database using **ONE line**:

```php
require_once(__DIR__ . '/includes/connect.php');
```

This line loads your existing database connection file, which has your MySQL credentials. The code then uses that connection to query your database. **No new setup needed!**

---

## The Complete Picture

### 1. What Your Current System Has

**Your cPanel hosting:**
- File: `/E-book/includes/connect.php` (exists on your server)
- Contains: MySQL username, password, database name
- Creates: `$mysqli` object (connection to MySQL)

**Your MySQL Database:**
- Database: `rxtdhqwu_iajourna_researcherpro`
- Table: `smartpublish`
- Data: ~50 journal entries with titles, authors, PDFs, etc.

### 2. What the New r.php File Does

When someone visits: `https://intra-africajournalhub.org/E-book/r?action=list`

**Step 1**: r.php receives the request
```
URL: ?action=list
```

**Step 2**: r.php loads your connection file (Line 21)
```php
require_once(__DIR__ . '/includes/connect.php');
// Now $mysqli is available
```

**Step 3**: r.php routes to correct function
```php
case 'list':
    handleListJournals();  // Function to handle list action
```

**Step 4**: Function uses $mysqli to query database
```php
function handleListJournals() {
    global $mysqli;  // Access the connection
    
    $query = "SELECT * FROM smartpublish";
    $stmt = $mysqli->prepare($query);  // Prepare the query
    $stmt->execute();                  // Execute the query
    $result = $stmt->get_result();     // Get results from MySQL
    
    // Convert results to JSON
    echo json_encode($result->fetch_all());
}
```

**Step 5**: Return JSON to frontend
```json
{
  "journals": [
    {"form_id": 1, "title": "Climate Change", "volume": "1"},
    {"form_id": 2, "title": "Ocean Health", "volume": "1"}
  ]
}
```

**Step 6**: Frontend displays the journals

---

## The Connection Chain

```
Vercel Frontend
    ↓ (makes request)
https://intra-africajournalhub.org/E-book/r?action=list
    ↓ (received by cPanel)
/E-book/r.php
    ↓ (line 21: require_once)
/E-book/includes/connect.php
    ↓ (creates)
$mysqli = new mysqli('localhost', 'user', 'pass', 'database')
    ↓ (connected to)
MySQL Server (rxtdhqwu_iajourna_researcherpro database)
    ↓ (queries)
smartpublish table
    ↓ (returns)
Journal data
    ↓ (converted to JSON)
r.php returns JSON response
    ↓ (sent to)
Vercel Frontend
    ↓ (displays)
Journals on the page
```

---

## Your Existing connect.php (Do Not Change)

This file already exists in your cPanel. It looks like:

```php
<?php
/**
 * Database connection for IAJH
 * Located: /E-book/includes/connect.php
 */

$mysqli = new mysqli(
    'localhost',                              // MySQL host (localhost on cPanel)
    'rxtdhqwu_user123',                      // MySQL username from your cPanel
    'your_password_here',                    // MySQL password from your cPanel
    'rxtdhqwu_iajourna_researcherpro'        // Your database name
);

// Check if connection successful
if ($mysqli->connect_error) {
    die('Database connection failed: ' . $mysqli->connect_error);
}

// Set character encoding
$mysqli->set_charset("utf8mb4");
?>
```

**Key parts:**
- `localhost` - Always this on cPanel
- `rxtdhqwu_user123` - Your cPanel MySQL username
- `your_password_here` - Your cPanel MySQL password
- `rxtdhqwu_iajourna_researcherpro` - Your database name

**Don't change this file!** Just make sure it exists and has correct credentials.

---

## How r.php Uses the Connection

Every function in r.php follows this pattern:

### Step 1: Access the Connection

```php
function handleListJournals() {
    global $mysqli;  // ← Access the $mysqli from connect.php
    
    // ... rest of function
}
```

### Step 2: Build SQL Query

```php
$query = "SELECT 
    form_id, 
    title, 
    main_author, 
    volume 
FROM smartpublish 
WHERE volume = ?";
```

### Step 3: Prepare the Query

```php
$stmt = $mysqli->prepare($query);
// $stmt is a prepared statement (parameterized query)
```

### Step 4: Bind Parameters

```php
$volume = '1';
$stmt->bind_param('s', $volume);
// 's' means string, $volume is the value to insert
```

### Step 5: Execute the Query

```php
$stmt->execute();
// Query runs: SELECT ... WHERE volume = '1'
// MySQL returns matching rows
```

### Step 6: Get Results

```php
$result = $stmt->get_result();
while ($row = $result->fetch_assoc()) {
    $journals[] = $row;
}
```

### Step 7: Return as JSON

```php
echo json_encode($journals);
// Output: [{"form_id": 1, "title": "...", "volume": "1"}, ...]
```

---

## What Happens Behind the Scenes

### When Frontend Calls: `/api/journals/list`

```
1. Vercel sends HTTP request to cPanel
2. cPanel receives request at /E-book/r.php?action=list
3. r.php runs:
   - Line 21: Loads connect.php → creates $mysqli
   - Line 24: Gets action from URL → action = 'list'
   - Line 29: Calls handleListJournals()
   - Inside function:
     a. Connects to MySQL using $mysqli
     b. Sends SQL query: SELECT * FROM smartpublish
     c. MySQL returns all journals
     d. Converts results to JSON
     e. Sends back to frontend
4. Frontend receives JSON
5. Frontend displays journals on the page
```

### When Frontend Calls: `/api/journals/list?search=climate`

```
1. r.php receives action=list AND search=climate
2. handleListJournals() runs:
   - $search = 'climate'
   - $query = "SELECT * FROM smartpublish 
              WHERE title LIKE ? OR main_author LIKE ?"
   - $searchTerm = '%climate%'
   - MySQL runs: SELECT ... WHERE title LIKE '%climate%'
   - MySQL returns only journals with 'climate' in title
   - JSON returned to frontend
3. Frontend shows filtered results
```

---

## Database Credentials Explained

Your cPanel has credentials like:

| Part | Example | Where to Find |
|------|---------|---------------|
| Host | localhost | Always localhost on cPanel |
| Username | rxtdhqwu_user123 | cPanel → MySQL Users |
| Password | your_password_123 | cPanel → MySQL Users (you set this) |
| Database | rxtdhqwu_iajourna_researcherpro | cPanel → MySQL Databases |

These are entered into `connect.php`:

```php
$mysqli = new mysqli(
    'localhost',                          // Host
    'rxtdhqwu_user123',                  // Username
    'your_password_123',                 // Password
    'rxtdhqwu_iajourna_researcherpro'    // Database name
);
```

---

## The Tables r.php Queries

### smartpublish Table

```
Column Name           Type       Contains
─────────────────────────────────────────────────
form_id              INT        1, 2, 3, ...
title                VARCHAR    "Climate Change in Africa"
main_author          VARCHAR    "Dr. John Smith"
corresponding_authors VARCHAR   "jane@university.edu"
journal_name         VARCHAR    "African Journal of Science"
volume               VARCHAR    "1", "2", "3"
issue                VARCHAR    "1", "2"
doi                  VARCHAR    "10.1234/aj.2024.001"
public_token         VARCHAR    "abc123xyz456"
abstract             LONGTEXT   "This paper examines..."
keywords             TEXT       "climate, africa, science"
path                 VARCHAR    "/uploads/pdf/journal_123.pdf"
publication_date     DATE       2024-01-15
pages                VARCHAR    "1-20"
```

---

## Security: Why We Use Prepared Statements

### The Problem (SQL Injection)

```php
// UNSAFE - Don't do this
$search = $_GET['search'];
$query = "SELECT * FROM smartpublish WHERE title = '" . $search . "'";

// If attacker enters: '; DROP TABLE smartpublish; --
// Query becomes: SELECT * WHERE title = ''; DROP TABLE smartpublish; --'
// MySQL executes BOTH queries! Table gets deleted!
```

### The Solution (Prepared Statements)

```php
// SAFE - What r.php does
$search = $_GET['search'];
$query = "SELECT * FROM smartpublish WHERE title = ?";

$stmt = $mysqli->prepare($query);
$stmt->bind_param('s', $search);  // Search value separate from SQL
$stmt->execute();

// Now if attacker enters: '; DROP TABLE smartpublish; --
// MySQL treats it as a STRING, not SQL code
// Query is: SELECT * WHERE title = ''; DROP TABLE smartpublish; --'
// (The dangerous part is treated as a literal string, not executed)
```

---

## Testing the Connection

### Test 1: Check Connection File Exists

**In cPanel File Manager:**
```
✓ /E-book/
  └─ includes/
     └─ connect.php  ← Should exist
```

### Test 2: Test r.php with Simple Request

**Visit in browser:**
```
https://intra-africajournalhub.org/E-book/r?action=list
```

**Expected response (JSON):**
```json
{
  "journals": [
    {"form_id": 1, "title": "Climate Change", "volume": "1"},
    {"form_id": 2, "title": "Ocean Health", "volume": "1"}
  ],
  "total": 2
}
```

**If error instead:**
```json
{
  "error": "Database connection failed",
  "message": "Access denied for user 'xyz'@'localhost'"
}
```

### Test 3: Create Test Script

**Create `/E-book/test.php`:**
```php
<?php
require_once(__DIR__ . '/includes/connect.php');

echo "Testing database connection...<br>";

if ($mysqli->connect_error) {
    echo "ERROR: " . $mysqli->connect_error;
} else {
    echo "SUCCESS: Connected to MySQL<br>";
    
    // Test query
    $result = $mysqli->query("SELECT COUNT(*) as count FROM smartpublish");
    $row = $result->fetch_assoc();
    
    echo "Journals in database: " . $row['count'] . "<br>";
}
?>
```

**Visit:** `https://intra-africajournalhub.org/E-book/test.php`

**Expected output:**
```
Testing database connection...
SUCCESS: Connected to MySQL
Journals in database: 45
```

---

## Summary

| Aspect | Details |
|--------|---------|
| **Connection Method** | Reuse existing `connect.php` file |
| **What connects** | `$mysqli` object from `connect.php` |
| **Database** | Your existing cPanel MySQL database |
| **Table** | Your existing `smartpublish` table |
| **Credentials** | Same as your cPanel MySQL setup |
| **Security** | Prepared statements prevent SQL injection |
| **No changes needed** | To database or connection file |

---

## For More Details

- **Visual Flow**: See `CONNECTION_FLOW_DIAGRAM.txt`
- **Query Details**: See `DATABASE_CONNECTION_QUICK_REFERENCE.md`
- **Full Explanation**: See `DATABASE_CONNECTION_EXPLAINED.md`
- **PHP Code**: See `PHP_BACKEND_CODE.php`
