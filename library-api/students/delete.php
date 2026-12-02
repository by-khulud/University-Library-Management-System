<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'DELETE') {
    fail('Use DELETE for this file.', 405, 'METHOD_NOT_ALLOWED');
}

$id = getId($_GET['id'] ?? null);

try {
    $statement = $pdo->prepare('DELETE FROM STUDENT WHERE StudentID = ?');
    $statement->execute([$id]);
    if ($statement->rowCount() == 0) {
        fail('Record not found.', 404, 'NOT_FOUND');
    }
    success(['StudentID' => $id]);
} catch (PDOException $error) {
    databaseError($error);
}
