<?php
require '../db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    fail('Use GET for this file.', 405, 'METHOD_NOT_ALLOWED');
}

try {
    $statement = $pdo->query(
        'SELECT CategoryID AS id, CategoryName AS name
         FROM CATEGORY
         ORDER BY CategoryName'
    );

    success($statement->fetchAll());

} catch (PDOException $error) {
    databaseError($error);
}
