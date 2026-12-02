<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'PATCH') {
    fail('Use PATCH for this file.', 405, 'METHOD_NOT_ALLOWED');
}

// Only accept the fields used by this operation.
foreach ($data as $field => $value) {
    if (!in_array($field, ['Name', 'Email', 'Phone', 'EnrollmentYear'])) {
        fail($field . ' is unknown or read-only.');
    }
}
if (count($data) == 0) {
    fail('Send at least one field to update.');
}
$id = getId($_GET['id'] ?? null);

try {
    $pdo->beginTransaction();
    $statement = $pdo->prepare('SELECT * FROM STUDENT WHERE StudentID = ? FOR UPDATE');
    $statement->execute([$id]);
    $old = $statement->fetch();
    if (!$old) {
        fail('Record not found.', 404, 'NOT_FOUND');
    }

    // Keep old values for fields that React did not send.
    $data = array_merge($old, $data);
    required($data, ['Name', 'Email', 'EnrollmentYear']);
    if (!filter_var($data['Email'], FILTER_VALIDATE_EMAIL)) {
        fail('Enter a valid email.');
    }
    $statement = $pdo->prepare('UPDATE STUDENT SET Name = ?, Email = ?, Phone = ?, EnrollmentYear = ? WHERE StudentID = ?');
    $statement->execute([$data['Name'], $data['Email'], $data['Phone'], $data['EnrollmentYear'], $id]);
    $statement = $pdo->prepare('SELECT * FROM STUDENT WHERE StudentID = ?');
    $statement->execute([$id]);
    $row = $statement->fetch();
    $pdo->commit();
    success($row);
} catch (PDOException $error) {
    databaseError($error);
}
