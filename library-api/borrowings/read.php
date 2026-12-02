<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'GET') {
    fail('Use GET for this file.', 405, 'METHOD_NOT_ALLOWED');
}

try {
    $sql = "SELECT BR.*, B.BookID, B.Title AS BookTitle,
                   COALESCE(S.Name, ST.Name) AS BorrowerName,
                   CASE WHEN BR.StudentID IS NOT NULL THEN 'Student' ELSE 'Staff' END AS BorrowerType
            FROM BORROWING BR
            JOIN BOOK_COPY C ON BR.CopyID = C.CopyID
            JOIN BOOK B ON C.BookID = B.BookID
            LEFT JOIN STUDENT S ON BR.StudentID = S.StudentID
            LEFT JOIN STAFF ST ON BR.StaffID = ST.StaffID";
    $conditions = [];
    $values = [];
    if (isset($_GET['id'])) {
        $conditions[] = 'BR.BorrowID = ?';
        $values[] = getId($_GET['id']);
    } else {
        // These four optional filters help React show a person's or book's history.
        foreach (['CopyID', 'StudentID', 'StaffID'] as $field) {
            if (isset($_GET[$field])) {
                $conditions[] = 'BR.' . $field . ' = ?';
                $values[] = getId($_GET[$field]);
            }
        }
        if (isset($_GET['BookID'])) {
            $conditions[] = 'B.BookID = ?';
            $values[] = getId($_GET['BookID']);
        }
    }
    if (count($conditions) > 0) {
        $sql .= ' WHERE ' . implode(' AND ', $conditions);
    }
    $sql .= ' ORDER BY BR.BorrowID';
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
