<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Use POST for this file.', 405, 'METHOD_NOT_ALLOWED');
}

foreach ($data as $field => $value) {
    if (!in_array($field, [
        'BorrowID', 'CopyID', 'StudentID', 'StaffID',
        'BorrowDate', 'DueDate', 'ReturnDate', 'Status'
    ])) {
        fail($field . ' is unknown or read-only.');
    }
}

required($data, ['CopyID', 'BorrowDate', 'DueDate']);

$studentId = $data['StudentID'] ?? null;
$staffId = $data['StaffID'] ?? null;

if (($studentId === null && $staffId === null) ||
    ($studentId !== null && $staffId !== null)) {
    fail('Select exactly one student or staff member.');
}

try {
    $pdo->beginTransaction();

    // Lock the selected copy to prevent simultaneous borrowing.
    $copyId = getId($data['CopyID']);

    $statement = $pdo->prepare(
        'SELECT CopyID, CopyStatus
         FROM BOOK_COPY
         WHERE CopyID = ?
         FOR UPDATE'
    );
    $statement->execute([$copyId]);
    $copy = $statement->fetch();

    if (!$copy) {
        fail('Copy not found.', 404, 'NOT_FOUND');
    }

    if ($copy['CopyStatus'] !== 'Available') {
        fail('This book copy is already borrowed.', 409, 'COPY_NOT_AVAILABLE');
    }

    // Generate the next borrowing ID.
    $nextBorrowId = (int) $pdo
        ->query('SELECT COALESCE(MAX(BorrowID), 0) + 1 FROM BORROWING')
        ->fetchColumn();

    $returnDate = $data['ReturnDate'] ?? null;
    $status = $returnDate !== null ? 'Returned' : 'Not Returned';

    $sentStatus = $data['Status'] ?? null;

    if ($sentStatus !== null && $sentStatus !== $status) {
        fail('Status must match ReturnDate.');
    }

    $statement = $pdo->prepare(
        'INSERT INTO BORROWING
        (BorrowID, CopyID, StudentID, StaffID,
         BorrowDate, DueDate, ReturnDate, Status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
    );

    $statement->execute([
        $nextBorrowId,
        $copyId,
        $studentId,
        $staffId,
        $data['BorrowDate'],
        $data['DueDate'],
        $returnDate,
        $status
    ]);

    // Triggers update the copy status and available book count.
    $statement = $pdo->prepare(
        'SELECT * FROM BORROWING WHERE BorrowID = ?'
    );
    $statement->execute([$nextBorrowId]);
    $row = $statement->fetch();

    $pdo->commit();

    success($row, 201);

} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    databaseError($error);
}
