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

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Include your database connection
require_once(__DIR__ . '/includes/connect.php');

// Check connection exists
if (!$mysqli) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit();
}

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
        
        case 'content':
            handleContentRequest();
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
 * Query params: search (optional), volume (optional)
 * 
 * Database: smartpublish (id, form_id, title, path, doi, public_token, volume)
 */
function handleListJournals() {
    global $mysqli;
    
    $search = isset($_GET['search']) ? trim($_GET['search']) : '';
    $volumeFilter = isset($_GET['volume']) ? trim($_GET['volume']) : '';
    
    // Build query - only select fields that exist in your database
    $query = "SELECT 
                id,
                form_id, 
                title, 
                path, 
                doi, 
                public_token, 
                volume
              FROM smartpublish 
              WHERE 1=1";
    
    $params = [];
    $types = '';
    
    // Search by title
    if (!empty($search)) {
        $query .= " AND title LIKE ?";
        $searchTerm = '%' . $search . '%';
        $params[] = $searchTerm;
        $types .= 's';
    }
    
    // Filter by volume
    if (!empty($volumeFilter)) {
        $query .= " AND volume LIKE ?";
        $params[] = '%' . $volumeFilter . '%';
        $types .= 's';
    }
    
    $query .= " ORDER BY volume DESC, id DESC";
    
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
    
    // Extract unique volumes for filtering
    $uniqueVolumes = [];
    foreach ($journals as $journal) {
        $vol = extractVolumeNumber($journal['volume']);
        if ($vol && !in_array($vol, $uniqueVolumes)) {
            $uniqueVolumes[] = $vol;
        }
    }
    sort($uniqueVolumes, SORT_NUMERIC);
    
    echo json_encode([
        'journals' => $journals,
        'volumes' => $uniqueVolumes,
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
                id,
                form_id, 
                title, 
                path, 
                doi, 
                public_token, 
                volume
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
 * Also fetches content from down_extra table if available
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
                id,
                form_id, 
                title, 
                path, 
                doi, 
                public_token, 
                volume
              FROM smartpublish 
              WHERE title LIKE ? 
              LIMIT 1";
    
    $stmt = $mysqli->prepare($query);
    $searchTitle = '%' . $title . '%';
    $stmt->bind_param('s', $searchTitle);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Journal not found']);
        $stmt->close();
        return;
    }
    
    $row = $result->fetch_assoc();
    $formId = $row['form_id'];
    $stmt->close();
    
    // Format the journal record
    $journal = formatJournalRecord($row);
    
    // Fetch additional content from down_extra table
    $contentQuery = "SELECT contend FROM down_extra WHERE form_id = ? LIMIT 1";
    $contentStmt = $mysqli->prepare($contentQuery);
    $contentStmt->bind_param('s', $formId);
    $contentStmt->execute();
    $contentResult = $contentStmt->get_result();
    
    if ($contentResult->num_rows > 0) {
        $contentRow = $contentResult->fetch_assoc();
        $journal['content'] = $contentRow['contend'];
        $journal['has_content'] = true;
    } else {
        $journal['content'] = null;
        $journal['has_content'] = false;
    }
    $contentStmt->close();
    
    echo json_encode($journal);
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
    
    // Get PDF path from database - only query existing columns
    $query = "SELECT path, title, form_id FROM smartpublish WHERE form_id = ?";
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
    
    // Verify file exists
    if (!file_exists($pdfPath)) {
        http_response_code(404);
        header('Content-Type: application/json');
        echo json_encode(['error' => 'File not found on server: ' . $pdfPath]);
        return;
    }
    
    // Serve the PDF
    header('Content-Type: application/pdf');
    header('Content-Disposition: attachment; filename="' . sanitizeFilename($title) . '.pdf"');
    header('Content-Length: ' . filesize($pdfPath));
    header('Cache-Control: no-cache, no-store, must-revalidate');
    readfile($pdfPath);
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
                doi, 
                volume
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
    
    // Check if there's additional content in down_extra table
    $additionalContent = getAdditionalContent($formId);
    
    // Format metadata for Scholar
    $metadata = [
        'title' => $row['title'],
        'doi' => $row['doi'],
        'volume' => $row['volume'],
        'form_id' => $row['form_id'],
        'content' => $additionalContent
    ];
    
    echo json_encode($metadata);
}

/**
 * Action: content
 * Fetch HTML content from down_extra table by form_id
 * Query params: form_id (required)
 */
function handleContentRequest() {
    global $mysqli;
    
    $formId = isset($_GET['form_id']) ? trim($_GET['form_id']) : '';
    
    if (empty($formId)) {
        http_response_code(400);
        echo json_encode(['error' => 'form_id required']);
        return;
    }
    
    $query = "SELECT contend FROM down_extra WHERE form_id = ? LIMIT 1";
    $stmt = $mysqli->prepare($query);
    $stmt->bind_param('s', $formId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows === 0) {
        http_response_code(404);
        echo json_encode(['error' => 'Content not found']);
        $stmt->close();
        return;
    }
    
    $row = $result->fetch_assoc();
    $stmt->close();
    
    echo json_encode([
        'form_id' => $formId,
        'content' => $row['contend'],
        'has_content' => true
    ]);
}

/**
 * Helper function to format journal records
 * Ensures consistent data structure for all API responses
 */
function formatJournalRecord($row) {
    $volumeNum = extractVolumeNumber($row['volume'] ?? '');
    
    return [
        'form_id' => $row['form_id'] ?? '',
        'title' => $row['title'] ?? '',
        'doi' => $row['doi'] ?? '',
        'public_token' => $row['public_token'] ?? '',
        'path' => $row['path'] ?? '',
        'volume' => $row['volume'] ?? '',
        'volume_number' => $volumeNum,
        'pdf_url' => '/api/download?form_id=' . ($row['form_id'] ?? '')
    ];
}

/**
 * Helper function to extract volume number from "VOLUME X ISSUE Y" format
 * Returns just the number: "1" from "VOLUME 1 ISSUE 1"
 */
function extractVolumeNumber($volumeString) {
    if (empty($volumeString)) {
        return null;
    }
    
    // Extract number after "VOLUME"
    if (preg_match('/VOLUME\s+(\d+)/i', $volumeString, $matches)) {
        return $matches[1];
    }
    
    // If it's just a number, return it
    if (preg_match('/^\d+$/', $volumeString)) {
        return $volumeString;
    }
    
    return null;
}

/**
 * Helper function to get additional content from down_extra table
 * This table stores additional content linked by form_id
 */
function getAdditionalContent($formId) {
    global $mysqli;
    
    $query = "SELECT contend FROM down_extra WHERE form_id = ? LIMIT 1";
    $stmt = $mysqli->prepare($query);
    
    if (!$stmt) {
        return null;
    }
    
    $stmt->bind_param('s', $formId);
    $stmt->execute();
    $result = $stmt->get_result();
    
    if ($result->num_rows > 0) {
        $row = $result->fetch_assoc();
        $stmt->close();
        return $row['contend'];
    }
    
    $stmt->close();
    return null;
}

/**
 * Helper function to sanitize filenames
 * Removes special characters from PDF filenames
 */
function sanitizeFilename($filename) {
    // Remove special characters, keep spaces and hyphens
    $filename = preg_replace('/[^a-zA-Z0-9\s\-_]/', '', $filename);
    // Replace multiple spaces with single space
    $filename = preg_replace('/\s+/', ' ', $filename);
    // Replace spaces with underscores
    $filename = str_replace(' ', '_', $filename);
    // Limit length to 100 characters
    return substr($filename, 0, 100);
}

?>
