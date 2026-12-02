<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'PATCH') {
    fail('Use PATCH for this file.', 405, 'METHOD_NOT_ALLOWED');
}

// Only accept the fields used by this operation.
foreach ($data as $field => $value) {
    if (!in_array($field, ['CopyID', 'StudentID', 'StaffID', 'BorrowDate', 'DueDate', 'ReturnDate', 'Status'])) {
        fail($field . ' is unknown or read-only.');
    }
}
if (count($data) == 0) {
    fail('Send at least one field to update.');
}
$id = getId($_GET['id'] ?? null);

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT * FROM BORROWING WHERE BorrowID = ? FOR UPDATE');
    $statement->execute([$id]);
    $old = $statement->fetch();
    if (!$old) {
        fail('Borrowing not found.', 404, 'NOT_FOUND');
    }
    // Retain unchanged fields, including the old borrower and dates.
    $sentStatus = $data['Status'] ?? null;
    $data = array_merge($old, $data);
    required($data, ['CopyID', 'BorrowDate', 'DueDate']);
    $copyId = getId($data['CopyID']);
    $studentId = $data['StudentID'] ?? null;
    $staffId = $data['StaffID'] ?? null;
    $returnDate = $data['ReturnDate'] ?? null;
    $status = 'Not Returned';
    if ($returnDate !== null) {
        $status = 'Returned';
    }
    if ($sentStatus !== null && $sentStatus != $status) {
        fail('Status must match ReturnDate.');
    }
    // The CHECK constraints verify the borrower and date rules.
    // Lock both copies when changing which copy a borrowing uses.
    $copyIds = [$old['CopyID'], $copyId];
    sort($copyIds);
    foreach ($copyIds as $lockId) {
        $statement = $pdo->prepare('SELECT CopyID FROM BOOK_COPY WHERE CopyID = ? FOR UPDATE');
        $statement->execute([$lockId]);
        if (!$statement->fetch()) {
            fail('Copy not found.', 404, 'NOT_FOUND');
        }
    }
    $statement = $pdo->prepare('UPDATE BORROWING SET CopyID = ?, StudentID = ?, StaffID = ?, BorrowDate = ?, DueDate = ?, ReturnDate = ?, Status = ? WHERE BorrowID = ?');
    $statement->execute([$copyId, $studentId, $staffId, $data['BorrowDate'], $data['DueDate'], $returnDate, $status, $id]);
    // Triggers handle CopyStatus and CopiesAvailable.
    $statement = $pdo->prepare('SELECT * FROM BORROWING WHERE BorrowID = ?');
    $statement->execute([$id]);
    $row = $statement->fetch();
    $pdo->commit();
    success($row);
} catch (PDOException $error) {
    databaseError($error);
}
