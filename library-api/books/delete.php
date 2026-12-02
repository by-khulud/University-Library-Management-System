<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'DELETE') {
    fail('Use DELETE for this file.', 405, 'METHOD_NOT_ALLOWED');
}


$id = getId($_GET['id'] ?? null);

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT BookID FROM BOOK WHERE BookID = ? FOR UPDATE');
    $statement->execute([$id]);
    if (!$statement->fetch()) {
        fail('Book not found.', 404, 'NOT_FOUND');
    }

    // Lock the copies before checking their borrowing history.
    $statement = $pdo->prepare('SELECT CopyID FROM BOOK_COPY WHERE BookID = ? ORDER BY CopyID FOR UPDATE');
    $statement->execute([$id]);
    $copies = $statement->fetchAll();
    foreach ($copies as $copy) {
        $statement = $pdo->prepare('SELECT BorrowID FROM BORROWING WHERE CopyID = ? LIMIT 1 FOR UPDATE');
        $statement->execute([$copy['CopyID']]);
        if ($statement->fetch()) {
            fail('This book has borrowing history.', 409, 'COPY_HAS_HISTORY');
        }
    }

    // Delete the copies first because they refer to the book.
    $statement = $pdo->prepare('DELETE FROM BOOK_COPY WHERE BookID = ?');
    $statement->execute([$id]);
    $statement = $pdo->prepare('DELETE FROM BOOK WHERE BookID = ?');
    $statement->execute([$id]);
    $pdo->commit();
    success(['BookID' => $id]);
} catch (PDOException $error) {
    databaseError($error);
}
