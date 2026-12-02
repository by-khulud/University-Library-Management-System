<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'PATCH') {
    fail('Use PATCH for this file.', 405, 'METHOD_NOT_ALLOWED');
}

$allowedFields = [
    'Title',
    'Author',
    'ISBN',
    'CategoryID',
    'TotalCopies'
];

foreach ($data as $field => $value) {
    if (!in_array($field, $allowedFields, true)) {
        fail($field . ' is unknown or read-only.');
    }
}

if (count($data) === 0) {
    fail('Send at least one field to update.');
}

$id = getId($_GET['id'] ?? null);

try {
    $pdo->beginTransaction();

    $statement = $pdo->prepare(
        'SELECT * FROM BOOK WHERE BookID = ? FOR UPDATE'
    );
    $statement->execute([$id]);
    $old = $statement->fetch();

    if (!$old) {
        fail('Record not found.', 404, 'NOT_FOUND');
    }

    $statement = $pdo->prepare(
        'SELECT COUNT(*) FROM BOOK_COPY
         WHERE BookID = ? AND CopyStatus = ?'
    );
    $statement->execute([$id, 'Borrowed']);
    $borrowedCopies = (int) $statement->fetchColumn();

    $statement = $pdo->prepare(
        'SELECT COUNT(*) FROM BOOK_COPY WHERE BookID = ?'
    );
    $statement->execute([$id]);
    $currentCopies = (int) $statement->fetchColumn();

    $title = $data['Title'] ?? $old['Title'];
    $author = $data['Author'] ?? $old['Author'];
    $isbn = $data['ISBN'] ?? $old['ISBN'];
    $categoryId = $data['CategoryID'] ?? $old['CategoryID'];
    $totalCopies = $data['TotalCopies'] ?? $currentCopies;

    required([
        'Title' => $title,
        'Author' => $author
    ], ['Title', 'Author']);

    if (!is_numeric($totalCopies) ||
        filter_var($totalCopies, FILTER_VALIDATE_INT) === false ||
        $totalCopies < 1 ||
        $totalCopies > 100) {
        fail('Total copies must be between 1 and 100.');
    }

    $totalCopies = (int) $totalCopies;

    if ($totalCopies < $borrowedCopies) {
        fail('Total copies cannot be less than borrowed copies.');
    }

    $categoryId = filter_var($categoryId, FILTER_VALIDATE_INT);

    if ($categoryId === false || $categoryId < 1) {
        fail('Please select a valid category.');
    }

    $statement = $pdo->prepare(
        'SELECT CategoryID FROM CATEGORY WHERE CategoryID = ?'
    );
    $statement->execute([$categoryId]);

    if (!$statement->fetch()) {
        fail('Category not found.', 404, 'CATEGORY_NOT_FOUND');
    }

    $statement = $pdo->prepare(
        'UPDATE BOOK
         SET Title = ?, Author = ?, ISBN = ?, CategoryID = ?
         WHERE BookID = ?'
    );

    $statement->execute([
        $title,
        $author,
        $isbn,
        $categoryId,
        $id
    ]);

    if ($totalCopies > $currentCopies) {
        $nextCopyId = (int) $pdo->query(
            'SELECT COALESCE(MAX(CopyID), 0) + 1 FROM BOOK_COPY'
        )->fetchColumn();

        $statement = $pdo->prepare(
            "INSERT INTO BOOK_COPY (CopyID, BookID, CopyStatus)
             VALUES (?, ?, 'Available')"
        );

        for ($i = 0; $i < $totalCopies - $currentCopies; $i++) {
            $statement->execute([$nextCopyId + $i, $id]);
        }

    } elseif ($totalCopies < $currentCopies) {
        $removeCount = $currentCopies - $totalCopies;

        $statement = $pdo->prepare(
            "SELECT CopyID FROM BOOK_COPY
             WHERE BookID = ? AND CopyStatus = 'Available'
             ORDER BY CopyID DESC
             LIMIT $removeCount
             FOR UPDATE"
        );
        $statement->execute([$id]);
        $copiesToRemove = $statement->fetchAll(PDO::FETCH_COLUMN);

        if (count($copiesToRemove) !== $removeCount) {
            fail('Not enough available copies to reduce total.');
        }

        $deleteStatement = $pdo->prepare(
            'DELETE FROM BOOK_COPY WHERE CopyID = ?'
        );

        foreach ($copiesToRemove as $copyId) {
            $deleteStatement->execute([$copyId]);
        }
    }

    $statement = $pdo->prepare(
        'SELECT
            b.BookID AS id,
            b.Title AS title,
            b.Author AS author,
            b.ISBN AS isbn,
            b.Publisher AS publisher,
            c.CategoryName AS category,
            COUNT(bc.CopyID) AS copies,
            b.CopiesAvailable AS available
         FROM BOOK b
         LEFT JOIN BOOK_COPY bc ON bc.BookID = b.BookID
         LEFT JOIN CATEGORY c ON c.CategoryID = b.CategoryID
         WHERE b.BookID = ?
         GROUP BY b.BookID'
    );

    $statement->execute([$id]);
    $book = $statement->fetch();

    $pdo->commit();

    success($book);

} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    databaseError($error);
}
