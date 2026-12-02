<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'DELETE') {
    fail('Use DELETE for this file.', 405, 'METHOD_NOT_ALLOWED');
}

$id = getId($_GET['id'] ?? null);

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT * FROM BOOK_COPY WHERE CopyID = ?');
    $statement->execute([$id]);
    $copy = $statement->fetch();
    if (!$copy) {
        fail('Copy not found.', 404, 'NOT_FOUND');
    }
    $oldBookId = $copy['BookID'];
    $bookIds = [$oldBookId];
    // Lock the book rows so requests cannot remove both last copies together.
    foreach ($bookIds as $bookId) {
        $statement = $pdo->prepare('SELECT BookID FROM BOOK WHERE BookID = ? FOR UPDATE');
        $statement->execute([$bookId]);
        if (!$statement->fetch()) {
            fail('Book not found.', 404, 'NOT_FOUND');
        }
    }
    $statement = $pdo->prepare('SELECT * FROM BOOK_COPY WHERE CopyID = ? FOR UPDATE');
    $statement->execute([$id]);
    $current = $statement->fetch();
    if (!$current) {
        fail('Copy not found.', 404, 'NOT_FOUND');
    }
    if ($current['BookID'] != $oldBookId) {
        fail('The copy changed. Please try again.', 409, 'RETRY_REQUIRED');
    }
    $statement = $pdo->prepare('SELECT BorrowID FROM BORROWING WHERE CopyID = ? LIMIT 1 FOR UPDATE');
    $statement->execute([$id]);
    if ($statement->fetch()) {
        fail('This copy has borrowing history.', 409, 'COPY_HAS_HISTORY');
    }
    $statement = $pdo->prepare('SELECT CopyID FROM BOOK_COPY WHERE BookID = ? FOR UPDATE');
    $statement->execute([$oldBookId]);
    if (count($statement->fetchAll()) <= 1) {
        fail('Keep at least one copy for this book.', 409, 'LAST_COPY');
    }
    $statement = $pdo->prepare('DELETE FROM BOOK_COPY WHERE CopyID = ?');
    $statement->execute([$id]);
    $pdo->commit();
    success(['CopyID' => $id]);
} catch (PDOException $error) {
    databaseError($error);
}
