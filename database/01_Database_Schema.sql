-- University Library Management System
-- Run on a fresh database; do not rerun over existing tables.
CREATE DATABASE IF NOT EXISTS uni_library;
USE uni_library;
CREATE TABLE BOOK (
 BookID INT PRIMARY KEY, Title VARCHAR(200) NOT NULL,
 Author VARCHAR(150) NOT NULL, ISBN VARCHAR(30), Publisher VARCHAR(150),
 YearPublished INT, CopiesAvailable INT NOT NULL
);
CREATE TABLE STUDENT (
 StudentID INT PRIMARY KEY, Name VARCHAR(100) NOT NULL,
 Email VARCHAR(100) NOT NULL, Phone VARCHAR(20), EnrollmentYear INT NOT NULL
);
CREATE TABLE STAFF (
 StaffID INT PRIMARY KEY, Name VARCHAR(100) NOT NULL,
 Role VARCHAR(50) NOT NULL, Email VARCHAR(100) NOT NULL, Phone VARCHAR(20)
);
CREATE TABLE BOOK_COPY (
 CopyID INT PRIMARY KEY, BookID INT NOT NULL, CopyStatus VARCHAR(20) NOT NULL,
 FOREIGN KEY (BookID) REFERENCES BOOK(BookID)
);
CREATE TABLE BORROWING (
 BorrowID INT PRIMARY KEY, CopyID INT NOT NULL, StudentID INT NULL, StaffID INT NULL,
 BorrowDate DATE NOT NULL, DueDate DATE NOT NULL, ReturnDate DATE NULL,
 Status VARCHAR(20) NOT NULL,
 FOREIGN KEY (CopyID) REFERENCES BOOK_COPY(CopyID),
 FOREIGN KEY (StudentID) REFERENCES STUDENT(StudentID),
 FOREIGN KEY (StaffID) REFERENCES STAFF(StaffID)
);
-- Integrity constraints
ALTER TABLE BORROWING ADD CONSTRAINT chk_borrower CHECK ((StudentID IS NOT NULL AND StaffID IS NULL) OR (StudentID IS NULL AND StaffID IS NOT NULL));
ALTER TABLE BORROWING ADD CONSTRAINT chk_dates CHECK (DueDate >= BorrowDate AND (ReturnDate IS NULL OR ReturnDate >= BorrowDate));
ALTER TABLE BOOK ADD CONSTRAINT chk_copies CHECK (CopiesAvailable >= 0);
ALTER TABLE BORROWING ADD CONSTRAINT chk_borrow_status CHECK (Status IN ('Returned', 'Not Returned'));
ALTER TABLE BOOK_COPY ADD CONSTRAINT chk_copy_status CHECK (CopyStatus IN ('Available', 'Borrowed'));
ALTER TABLE BORROWING ADD CONSTRAINT chk_return_status CHECK ((Status = 'Returned' AND ReturnDate IS NOT NULL) OR (Status = 'Not Returned' AND ReturnDate IS NULL));
CREATE UNIQUE INDEX uq_active_borrowing ON BORROWING ((CASE WHEN ReturnDate IS NULL THEN CopyID ELSE NULL END));
-- Synchronize available copy counts.
CREATE TRIGGER trg_copy_insert AFTER INSERT ON BOOK_COPY FOR EACH ROW
UPDATE BOOK SET CopiesAvailable = CopiesAvailable + IF(NEW.CopyStatus = 'Available', 1, 0) WHERE BookID = NEW.BookID;
CREATE TRIGGER trg_copy_update AFTER UPDATE ON BOOK_COPY FOR EACH ROW
UPDATE BOOK SET CopiesAvailable = CopiesAvailable - IF(BookID = OLD.BookID AND OLD.CopyStatus = 'Available', 1, 0) + IF(BookID = NEW.BookID AND NEW.CopyStatus = 'Available', 1, 0) WHERE BookID IN (OLD.BookID, NEW.BookID);
CREATE TRIGGER trg_copy_delete AFTER DELETE ON BOOK_COPY FOR EACH ROW
UPDATE BOOK SET CopiesAvailable = CopiesAvailable - IF(OLD.CopyStatus = 'Available', 1, 0) WHERE BookID = OLD.BookID;
-- Synchronize copy status with borrowing records.
CREATE TRIGGER trg_borrow_insert AFTER INSERT ON BORROWING FOR EACH ROW
UPDATE BOOK_COPY SET CopyStatus = 'Borrowed' WHERE CopyID = NEW.CopyID AND NEW.ReturnDate IS NULL;
CREATE TRIGGER trg_borrow_update AFTER UPDATE ON BORROWING FOR EACH ROW
UPDATE BOOK_COPY SET CopyStatus = CASE WHEN EXISTS (SELECT 1 FROM BORROWING WHERE BORROWING.CopyID = BOOK_COPY.CopyID AND ReturnDate IS NULL) THEN 'Borrowed' ELSE 'Available' END WHERE CopyID IN (OLD.CopyID, NEW.CopyID);
CREATE TRIGGER trg_borrow_delete AFTER DELETE ON BORROWING FOR EACH ROW
UPDATE BOOK_COPY SET CopyStatus = 'Available' WHERE CopyID = OLD.CopyID AND OLD.ReturnDate IS NULL;
-- Application assumptions: create books and their initial copies in one transaction.
-- Prevent deletion or reassignment of the last copy of a book in application logic.
-- Initialize CopiesAvailable to zero and new copies to Available.
-- Do not independently edit CopiesAvailable or CopyStatus in the application.
