<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    fail('Use POST for this file.', 405, 'METHOD_NOT_ALLOWED');
}

foreach ($data as $field => $value) {
    if (!in_array($field, ['Name', 'Email', 'Phone'])) {
        fail($field . ' is unknown or read-only.');
    }
}

required($data, ['Name', 'Email']);

if (!filter_var($data['Email'], FILTER_VALIDATE_EMAIL)) {
    fail('Enter a valid email.');
}

try {
    $pdo->beginTransaction();

    $id = (int) $pdo->query(
        'SELECT COALESCE(MAX(StudentID), 0) + 1 FROM STUDENT'
    )->fetchColumn();

    $statement = $pdo->prepare(
        'INSERT INTO STUDENT
        (StudentID, Name, Email, Phone, EnrollmentYear)
        VALUES (?, ?, ?, ?, ?)'
    );

    $statement->execute([
        $id,
        $data['Name'],
        $data['Email'],
        $data['Phone'] ?? null,
        (int) date('Y')
    ]);

    $statement = $pdo->prepare(
        'SELECT * FROM STUDENT WHERE StudentID = ?'
    );
    $statement->execute([$id]);

    $row = $statement->fetch();

    $pdo->commit();

    success($row, 201);

} catch (PDOException $error) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    databaseError($error);
}

