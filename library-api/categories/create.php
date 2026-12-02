<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Use POST for this file.', 405, 'METHOD_NOT_ALLOWED');
}

required($data, ['name']);

$name = trim($data['name']);

if ($name === '') {
    fail('Category name is required.');
}

try {
    $statement = $pdo->prepare(
        'INSERT INTO CATEGORY (CategoryName) VALUES (?)'
    );

    $statement->execute([$name]);

    success([
        'id' => (int) $pdo->lastInsertId(),
        'name' => $name
    ], 201);

} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        fail('This category already exists.', 409, 'DUPLICATE_CATEGORY');
    }

    databaseError($error);
}
