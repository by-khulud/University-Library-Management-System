<?php
// Shared connection and simple JSON responses.
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
ini_set('display_errors', '0');

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(204);
    exit;
}

function success($data, $status = 200) {
    http_response_code($status);
    echo json_encode(['success' => true, 'data' => $data], JSON_UNESCAPED_UNICODE);
    exit;
}

function fail($message, $status = 422, $code = 'VALIDATION_ERROR') {
    global $pdo;
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    http_response_code($status);
    echo json_encode(['success' => false, 'error' => [
        'code' => $code, 'message' => $message, 'fields' => new stdClass()
    ]]);
    exit;
}

function databaseError($error) {
    $number = $error->errorInfo[1] ?? 0;
    if ($number == 1062) {
        fail('This ID exists, or the copy already has an active borrowing.', 409, 'DUPLICATE_RECORD');
    }
    if ($number == 1451) {
        fail('This record is used by other records.', 409, 'RECORD_IN_USE');
    }
    if ($number == 1205 || $number == 1213) {
        fail('Another request changed these records. Please try again.', 409, 'RETRY_REQUIRED');
    }
    // MySQL checks references, dates, status values, and column sizes.
    if (in_array($number, [1452, 3819, 1406, 1366, 1264, 1292, 1265, 1048, 1364])) {
        fail('Check the field values, dates, and related record IDs.');
    }
    error_log($error->getMessage());
    fail('A database error occurred.', 500, 'DATABASE_ERROR');
}

function required($data, $fields) {
    foreach ($fields as $field) {
        if (!isset($data[$field]) || $data[$field] === '') {
            fail($field . ' is required.');
        }
    }
}

function getId($value) {
    $id = filter_var($value, FILTER_VALIDATE_INT, [
        'options' => ['min_range' => 1, 'max_range' => 2147483647]
    ]);
    if ($id === false) {
        fail('Enter a valid positive ID.');
    }
    return $id;
}

// These values match your existing Docker MySQL settings.
$host = 'db';
$port = 3306;
$database = 'uni_library';
$username = 'root';
$password = 'change_me';

try {
    $pdo = new PDO("mysql:host=$host;port=$port;dbname=$database;charset=utf8mb4", $username, $password);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    $pdo->setAttribute(PDO::ATTR_DEFAULT_FETCH_MODE, PDO::FETCH_ASSOC);
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false);
} catch (PDOException $error) {
    fail('Check that Docker MySQL is running and the password is correct.', 503, 'DATABASE_UNAVAILABLE');
}

// React sends JSON. GET and DELETE requests do not need a JSON body.
$data = [];
if ($_SERVER['REQUEST_METHOD'] == 'POST' || $_SERVER['REQUEST_METHOD'] == 'PATCH') {
    $input = json_decode(file_get_contents('php://input'));
    if (!is_object($input)) {
        fail('Send a valid JSON object.', 400, 'INVALID_JSON');
    }
    $data = get_object_vars($input);
    foreach ($data as $field => $value) {
        if ($field != 'Copies' && $value !== null && !is_string($value) && !is_int($value)) {
            fail('Use a text value, number, or null for ' . $field . '.');
        }
        if (is_string($value)) {
            if (strpos($value, "\0") !== false) {
                fail('Invalid character in ' . $field . '.');
            }
            $data[$field] = trim($value);
            if ($data[$field] === '') {
                $data[$field] = null;
            }
        }
    }
}
