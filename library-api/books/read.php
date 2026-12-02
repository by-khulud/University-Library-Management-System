<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    fail('Use GET for this file.', 405, 'METHOD_NOT_ALLOWED');
}

try {
    $sql = "
        SELECT
            b.BookID AS id,
            b.Title AS title,
            b.Author AS author,
            b.ISBN AS isbn,
            b.Publisher AS publisher,
            b.YearPublished AS yearPublished,
            c.CategoryName AS category,
            COUNT(bc.CopyID) AS copies,
            MIN(
                CASE
                    WHEN bc.CopyStatus = 'Available'
                    THEN bc.CopyID
                END
            ) AS availableCopyId,
            b.CopiesAvailable AS available
        FROM BOOK b
        LEFT JOIN BOOK_COPY bc ON bc.BookID = b.BookID
        LEFT JOIN CATEGORY c ON c.CategoryID = b.CategoryID
    ";

    if (isset($_GET['id'])) {
        $id = getId($_GET['id']);
        $sql .= " WHERE b.BookID = ?";
        $sql .= " GROUP BY b.BookID ORDER BY b.BookID";

        $statement = $pdo->prepare($sql);
        $statement->execute([$id]);

        $row = $statement->fetch();

        if (!$row) {
            fail('Record not found.', 404, 'NOT_FOUND');
        }

        success($row);
    }

    $sql .= " GROUP BY b.BookID ORDER BY b.BookID";

    $statement = $pdo->query($sql);
    success($statement->fetchAll());

} catch (PDOException $error) {
    databaseError($error);
}
