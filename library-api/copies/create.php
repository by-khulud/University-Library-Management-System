<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'POST') {
    fail('Use POST for this file.', 405, 'METHOD_NOT_ALLOWED');
}

// Only accept the fields used by this operation.
foreach ($data as $field => $value) {
    if (!in_array($field, ['CopyID', 'BookID'])) {
        fail($field . ' is unknown or read-only.');
    }
}

required($data, ['CopyID', 'BookID']);
$id = getId($data['CopyID']);
$bookId = getId($data['BookID']);

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT BookID FROM BOOK WHERE BookID = ? FOR UPDATE');
    $statement->execute([$bookId]);
    if (!$statement->fetch()) {
        fail('Book not found.', 404, 'NOT_FOUND');
    }
    $statement = $pdo->prepare("INSERT INTO BOOK_COPY (CopyID, BookID, CopyStatus) VALUES (?, ?, 'Available')");
    $statement->execute([$id, $bookId]);
    $pdo->commit();
    success(['CopyID' => $id, 'BookID' => $bookId, 'CopyStatus' => 'Available'], 201);
} catch (PDOException $error) {
    databaseError($error);
}
