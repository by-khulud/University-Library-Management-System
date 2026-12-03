-- University Library Management System
-- Safe, repeatable category migration for MySQL 8.
-- Creates only missing objects; does not drop or overwrite data.

SET @category_table_sql = IF(
    (SELECT COUNT(*) FROM information_schema.tables
     WHERE table_schema = DATABASE() AND table_name = 'CATEGORY') = 0,
    'CREATE TABLE CATEGORY (
        CategoryID INT AUTO_INCREMENT PRIMARY KEY,
        CategoryName VARCHAR(100) NOT NULL UNIQUE
    )',
    'SELECT ''CATEGORY table already exists'' AS migration_note'
);
PREPARE category_table_stmt FROM @category_table_sql;
EXECUTE category_table_stmt;
DEALLOCATE PREPARE category_table_stmt;

SET @category_column_sql = IF(
    (SELECT COUNT(*) FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'BOOK'
       AND column_name = 'CategoryID') = 0,
    'ALTER TABLE BOOK ADD COLUMN CategoryID INT NULL',
    'SELECT ''BOOK.CategoryID column already exists'' AS migration_note'
);
PREPARE category_column_stmt FROM @category_column_sql;
EXECUTE category_column_stmt;
DEALLOCATE PREPARE category_column_stmt;

SET @category_fk_sql = IF(
    (SELECT COUNT(*) FROM information_schema.referential_constraints
     WHERE constraint_schema = DATABASE()
       AND table_name = 'BOOK'
       AND constraint_name = 'fk_book_category') = 0,
    'ALTER TABLE BOOK
       ADD CONSTRAINT fk_book_category
       FOREIGN KEY (CategoryID)
       REFERENCES CATEGORY(CategoryID)',
    'SELECT ''fk_book_category already exists'' AS migration_note'
);
PREPARE category_fk_stmt FROM @category_fk_sql;
EXECUTE category_fk_stmt;
DEALLOCATE PREPARE category_fk_stmt;
