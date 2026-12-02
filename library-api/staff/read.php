<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] != 'GET') {
    fail('Use GET for this file.', 405, 'METHOD_NOT_ALLOWED');
}

try {
    if (isset($_GET['id'])) {
        $id = getId($_GET['id']);
        $statement = $pdo->prepare('SELECT * FROM STAFF WHERE StaffID = ?');
        $statement->execute([$id]);
    } else {
        $statement = $pdo->query('SELECT * FROM STAFF ORDER BY StaffID');
    }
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
