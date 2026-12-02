<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Use POST for this file.', 405, 'METHOD_NOT_ALLOWED');
}

foreach ($data as $field => $value) {
    if (!in_array($field, [
        'title', 'author', 'isbn', 'publisher',
        'yearPublished', 'copies', 'categoryId'
    ])) {
        fail($field . ' is unknown or read-only.');
    }
}

required($data, ['title', 'author', 'copies', 'categoryId']);

$copies = filter_var($data['copies'], FILTER_VALIDATE_INT);
$categoryId = filter_var($data['categoryId'], FILTER_VALIDATE_INT);

if ($copies === false || $copies < 1 || $copies > 100) {
    fail('Copies must be between 1 and 100.');
}

if ($categoryId === false || $categoryId < 1) {
    fail('Please select a valid category.');
}

try {
    $statement = $pdo->prepare(
        'SELECT CategoryID FROM CATEGORY WHERE CategoryID = ?'
    );
    $statement->execute([$categoryId]);

    if (!$statement->fetch()) {
        fail('Category not found.', 404, 'CATEGORY_NOT_FOUND');
    }

    $pdo->beginTransaction();

    $nextBookId = (int) $pdo
        ->query('SELECT COALESCE(MAX(BookID), 0) + 1 FROM BOOK FOR UPDATE')
        ->fetchColumn();

    $nextCopyId = (int) $pdo
        ->query('SELECT COALESCE(MAX(CopyID), 0) + 1 FROM BOOK_COPY FOR UPDATE')
        ->fetchColumn();

    $statement = $pdo->prepare(
        'INSERT INTO BOOK
        (BookID, Title, Author, ISBN, Publisher, YearPublished, CopiesAvailable, CategoryID)
        VALUES (?, ?, ?, ?, ?, ?, 0, ?)'
    );

    $statement->execute([
        $nextBookId,
        $data['title'],
        $data['author'],
        $data['isbn'] ?? null,
        $data['publisher'] ?? null,
        $data['yearPublished'] ?? null,
        $categoryId
    ]);

    $statement = $pdo->prepare(
        "INSERT INTO BOOK_COPY (CopyID, BookID, CopyStatus)
        VALUES (?, ?, 'Available')"
    );

    for ($i = 0; $i < $copies; $i++) {
        $statement->execute([$nextCopyId + $i, $nextBookId]);
    }

    $statement = $pdo->prepare(
        'SELECT
            b.BookID AS id,
            b.Title AS title,
            b.Author AS author,
            b.ISBN AS isbn,
            b.Publisher AS publisher,
            b.YearPublished AS yearPublished,
            c.CategoryName AS category,
            COUNT(bc.CopyID) AS copies,
            b.CopiesAvailable AS available
        FROM BOOK b
        LEFT JOIN BOOK_COPY bc ON bc.BookID = b.BookID
        LEFT JOIN CATEGORY c ON c.CategoryID = b.CategoryID
        WHERE b.BookID = ?
        GROUP BY b.BookID'
    );

    $statement->execute([$nextBookId]);
    $book = $statement->fetch();

    $pdo->commit();

    success($book, 201);

} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    databaseError($error);
}