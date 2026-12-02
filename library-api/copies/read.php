<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'GET') {
    fail('Use GET for this file.', 405, 'METHOD_NOT_ALLOWED');
}

try {
    $sql = 'SELECT C.*, B.Title AS BookTitle FROM BOOK_COPY C JOIN BOOK B ON C.BookID = B.BookID';
    $values = [];
    if (isset($_GET['id'])) {
        $sql .= ' WHERE C.CopyID = ?';
        $values[] = getId($_GET['id']);
    } elseif (isset($_GET['BookID'])) {
        $sql .= ' WHERE C.BookID = ?';
        $values[] = getId($_GET['BookID']);
    }
    $sql .= ' ORDER BY C.CopyID';
    $statement = $pdo->prepare($sql);
    $statement->execute($values);
    if (isset($_GET['id'])) {
        $row = $statement->fetch();
        if (!$row) {
            fail('Record not found.', 404, 'NOT_FOUND');
        }
        success($row);
    }
    success($statement->fetchAll());
} catch (PDOException $error) {
    databaseError($error);
}
