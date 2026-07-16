# Database Connection - Complete Explanation

## Overview

The PHP code that you'll paste into `r.php` connects to your MySQL database using the existing database connection from your cPanel. It reuses your current database setup.

---

## How the Database Connection Works

### Current Setup (What You Already Have)

In your cPanel hosting, you likely have:

1. **Database Connection File**: `/includes/connect.php`
   - Contains MySQL credentials
   - Creates `$mysqli` variable globally

2. **Database Details**:
   - Host: `localhost` (or your cPanel MySQL host)
   - Database: `rxtdhqwu_iajourna_researcherpro`
   - Table: `smartpublish`
   - User: Your cPanel MySQL user

3. **Sample connect.php**:
```php
<?php
// Typical cPanel MySQL connection
$mysqli = new mysqli(
    'localhost',                           // Host
    'rxtdhqwu_user123',                    // Username (from cPanel)
    'your_secure_password',                // Password (from cPanel)
    'rxtdhqwu_iajourna_researcherpro'     // Database name
);

if ($mysqli->connect_error) {
    die('Database connection failed: ' . $mysqli->connect_error);
}

// Set charset
$mysqli->set_charset("utf8mb4");
?>
```

---

## How the New r.php Uses the Database

### Connection Method

The PHP code **reuses your existing database connection**:

```php
// At the top of r.php (line 21)
require_once(__DIR__ . '/includes/connect.php');

// Now $mysqli is available globally in all functions
function handleListJournals() {
    global $mysqli;  // Access the global connection
    
    // Use $mysqli for database queries
    $stmt = $mysqli->prepare($query);
    $stmt->execute();
    // ... etc
}
```

### What This Means

✅ **No new database credentials needed**
- Uses the same connection your existing code uses
- No passwords to configure
- No new setup required

✅ **Works with your existing database**
- Queries the `smartpublish` table
- Uses existing columns: `form_id`, `title`, `main_author`, etc.
- No schema changes needed

✅ **Secure and efficient**
- Uses prepared statements (prevents SQL injection)
- Proper error handling
- Efficient queries with indexing

---

## Database Query Examples

### Example 1: List All Journals

```php
$query = "SELECT 
    form_id, 
    title, 
    main_author, 
    journal_name, 
    volume, 
    issue, 
    doi, 
    public_token, 
    abstract, 
    keywords, 
    path, 
    publication_date 
FROM smartpublish 
ORDER BY publication_date DESC";

$stmt = $mysqli->prepare($query);
$stmt->execute();
$result = $stmt->get_result();

// Fetch all journals
while ($row = $result->fetch_assoc()) {
    $journals[] = $row;
}

return $journals;
```

### Example 2: Search by Title

```php
$title = '%' . $search . '%';  // Add wildcards for LIKE

$query = "SELECT * FROM smartpublish 
          WHERE title LIKE ? 
          OR main_author LIKE ?";

$stmt = $mysqli->prepare($query);
$stmt->bind_param('ss', $title, $title);  // 's' = string type
$stmt->execute();
$result = $stmt->get_result();
```

### Example 3: Lookup by Volume

```php
$volume = '1';

$query = "SELECT * FROM smartpublish 
          WHERE volume = ?";

$stmt = $mysqli->prepare($query);
$stmt->bind_param('s', $volume);
$stmt->execute();
$result = $stmt->get_result();
```

---

## Database Table Structure

The code expects your `smartpublish` table to have these columns:

```
Column Name              Type      Example Value
─────────────────────────────────────────────────────────────
form_id                 INT       123
title                   VARCHAR   "Climate Change in Africa"
main_author             VARCHAR   "Dr. John Smith"
corresponding_authors   VARCHAR   "jane@university.edu"
journal_name            VARCHAR   "African Journal of Science"
volume                  VARCHAR   "1"
issue                   VARCHAR   "2"
doi                     VARCHAR   "10.1234/aj.2024.001"
public_token            VARCHAR   "abc123xyz456"
abstract                LONGTEXT  "This paper examines..."
keywords                TEXT      "climate, africa, science"
path                    VARCHAR   "/uploads/pdf/journal_123.pdf"
publication_date        DATE      2024-01-15
pages                   VARCHAR   "1-20"
```

---

## The Full Connection Flow

```
1. Frontend (Vercel) Makes Request
   ↓
   https://intra-africajournalhub.org/E-book/r?action=list
   
2. cPanel Web Server Receives Request
   ↓
   Runs /E-book/r.php (your PHP file)
   
3. r.php Includes Connection File
   ↓
   require_once(__DIR__ . '/includes/connect.php');
   
4. Connection File Initializes $mysqli
   ↓
   $mysqli = new mysqli('localhost', 'user', 'pass', 'database');
   
5. r.php Uses $mysqli for Database Queries
   ↓
   $stmt = $mysqli->prepare($query);
   $stmt->execute();
   
6. Queries Return Data from `smartpublish` Table
   ↓
   [
     { form_id: 1, title: "...", volume: "1", ... },
     { form_id: 2, title: "...", volume: "2", ... }
   ]
   
7. r.php Returns JSON Response
   ↓
   Frontend receives JSON and displays journals
```

---

## Error Handling

The code includes error handling for database connection issues:

```php
// If connection fails
if ($mysqli->connect_error) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Database connection failed',
        'message' => $mysqli->connect_error
    ]);
    exit;
}

// If query fails
if ($stmt === false) {
    http_response_code(500);
    echo json_encode([
        'error' => 'Query failed',
        'message' => $mysqli->error
    ]);
    exit;
}

// If data not found
if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode(['error' => 'No data found']);
    exit;
}
```

---

## Security Features

### 1. **Prepared Statements** (SQL Injection Protection)

```php
// UNSAFE - Don't do this
$query = "SELECT * FROM smartpublish WHERE title = '" . $title . "'";

// SAFE - What the code does
$query = "SELECT * FROM smartpublish WHERE title = ?";
$stmt = $mysqli->prepare($query);
$stmt->bind_param('s', $title);
$stmt->execute();
```

### 2. **Data Validation**

```php
// Check if parameter exists
if (empty($token)) {
    http_response_code(400);
    echo json_encode(['error' => 'Token required']);
    return;
}

// Trim whitespace
$search = isset($_GET['search']) ? trim($_GET['search']) : '';
```

### 3. **Charset Configuration**

```php
// Prevent encoding issues
$mysqli->set_charset("utf8mb4");
```

---

## Required cPanel Setup

Before you paste the code, verify these in your cPanel:

### 1. Check Your Database Credentials

**In cPanel → MySQL Databases:**
- Note your database name: `rxtdhqwu_iajourna_researcherpro`
- Note your MySQL username

**In cPanel → MySQL Users:**
- Verify the user has proper privileges on the database

### 2. Verify Database Path

**In cPanel → File Manager:**
- Navigate to `/E-book/` directory
- Ensure `/includes/connect.php` exists and contains connection code

### 3. Check Table Exists

**Via phpMyAdmin (cPanel):**
1. Open phpMyAdmin
2. Select your database
3. Look for `smartpublish` table
4. Verify it has the required columns

---

## Step-by-Step: How to Connect

### Step 1: Locate Your Current Connection File

```
cPanel File Manager → /E-book/includes/connect.php
```

Copy the contents. It should look like:

```php
<?php
$mysqli = new mysqli('localhost', 'user_xyz', 'password_xyz', 'database_xyz');

if ($mysqli->connect_error) {
    die('Connection failed: ' . $mysqli->connect_error);
}

$mysqli->set_charset("utf8");
?>
```

### Step 2: Paste Code into r.php

Create or update `/E-book/r.php` with the provided PHP code.

The key line at the top:

```php
require_once(__DIR__ . '/includes/connect.php');
```

This line **includes your existing database connection file**.

### Step 3: Test the Connection

Open in browser:

```
https://intra-africajournalhub.org/E-book/r?action=list
```

You should see JSON response:

```json
{
  "journals": [
    {
      "form_id": 1,
      "title": "Climate Change...",
      "volume": "1",
      ...
    }
  ],
  "total": 5
}
```

If you see an error, check:

1. ✓ `/includes/connect.php` exists
2. ✓ Database credentials are correct
3. ✓ `smartpublish` table exists
4. ✓ Table has data

---

## Troubleshooting Database Connection Issues

### Problem: "Database connection failed"

**Solution:**
1. Check credentials in `/includes/connect.php`
2. Verify MySQL service is running in cPanel
3. Check user privileges in cPanel → MySQL Users

### Problem: "Table smartpublish doesn't exist"

**Solution:**
1. Verify table name in phpMyAdmin
2. Check if data was imported correctly
3. Update column names in PHP code to match your table

### Problem: "Column form_id not found"

**Solution:**
1. Open phpMyAdmin
2. Check actual column names in `smartpublish` table
3. Update PHP code to use correct column names

Example if your columns are different:

```php
// If your column is 'id' instead of 'form_id'
$query = "SELECT 
    id as form_id,           // Rename for compatibility
    title, 
    author,                  // Your actual column name
    journal_name,
    volume
FROM smartpublish";
```

### Problem: "Connection refused" or "Cannot connect to localhost"

**Solution:**
1. Verify MySQL server is running in cPanel
2. Check if localhost is correct (sometimes it's 127.0.0.1)
3. Contact your hosting provider to enable MySQL

---

## Database Connection Architecture Diagram

```
┌─────────────────────────────────────────────────────┐
│                   Vercel Frontend                    │
│          (Next.js React Application)                 │
└────────────────────┬────────────────────────────────┘
                     │ HTTPS Request
                     │ /E-book/r?action=list
                     ↓
┌─────────────────────────────────────────────────────┐
│         cPanel Web Server (Your Hosting)             │
│                                                      │
│  ┌───────────────────────────────────────────────┐  │
│  │ /E-book/r.php (API Handler)                   │  │
│  │                                               │  │
│  │ 1. Receives action=list request              │  │
│  │ 2. Calls require('includes/connect.php')     │  │
│  │ 3. Uses $mysqli connection object            │  │
│  │ 4. Queries smartpublish table                │  │
│  │ 5. Returns JSON response                     │  │
│  └──────┬──────────────────────────────────────┘  │
│         │                                          │
│         ↓                                          │
│  ┌───────────────────────────────────────────────┐  │
│  │ /includes/connect.php (Connection)            │  │
│  │                                               │  │
│  │ $mysqli = new mysqli(                        │  │
│  │   'localhost',                               │  │
│  │   'username',                                │  │
│  │   'password',                                │  │
│  │   'database_name'                            │  │
│  │ )                                            │  │
│  └──────┬──────────────────────────────────────┘  │
│         │                                          │
│         ↓                                          │
│  ┌───────────────────────────────────────────────┐  │
│  │ MySQL Server (cPanel MySQL)                   │  │
│  │                                               │  │
│  │ Database: rxtdhqwu_iajourna_researcherpro    │  │
│  │ Table: smartpublish                          │  │
│  │ Rows: Your journal data                      │  │
│  └───────────────────────────────────────────────┘  │
│                                                      │
└──────────┬───────────────────────────────────────────┘
           │ JSON Response
           │ [{"id":1, "title":"...", "volume":"1"}]
           ↓
┌──────────────────────────────────────────────────────┐
│              Vercel Frontend                         │
│          Displays journals in UI                     │
└──────────────────────────────────────────────────────┘
```

---

## Summary

1. **Database Connection**: Uses existing `/includes/connect.php`
2. **No new credentials**: Reuses your current cPanel MySQL setup
3. **Table**: Queries existing `smartpublish` table
4. **Security**: Uses prepared statements to prevent SQL injection
5. **Error Handling**: Includes comprehensive error handling
6. **Easy Setup**: Just require the existing connect file and query away

The new PHP code is a lightweight API wrapper around your existing database. It doesn't change anything about how your database works—it just exposes your data via JSON endpoints that the Next.js frontend can call.
