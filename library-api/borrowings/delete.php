<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'DELETE') {
    fail('Use DELETE for this file.', 405, 'METHOD_NOT_ALLOWED');
}


$id = getId($_GET['id'] ?? null);

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT * FROM BORROWING WHERE BorrowID = ? FOR UPDATE');
    $statement->execute([$id]);
    $borrowing = $statement->fetch();
    if (!$borrowing) {
        fail('Borrowing not found.', 404, 'NOT_FOUND');
    }
    $statement = $pdo->prepare('SELECT CopyID FROM BOOK_COPY WHERE CopyID = ? FOR UPDATE');
    $statement->execute([$borrowing['CopyID']]);
    $statement->fetch();
    $statement = $pdo->prepare('DELETE FROM BORROWING WHERE BorrowID = ?');
    $statement->execute([$id]);
    // The trigger releases the copy if this borrowing was active.
    $pdo->commit();
    success(['BorrowID' => $id]);
} catch (PDOException $error) {
    databaseError($error);
}
