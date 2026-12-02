USE uni_library;
-- 1. Display all books.
SELECT * FROM BOOK;
-- 2. Display available books.
SELECT BookID, Title, CopiesAvailable FROM BOOK WHERE CopiesAvailable > 0;
-- 3. Sort students by enrollment year.
SELECT StudentID, Name, EnrollmentYear FROM STUDENT ORDER BY EnrollmentYear ASC;
-- 4. Display active borrowings.
SELECT BorrowID, CopyID, BorrowDate, DueDate FROM BORROWING WHERE Status = 'Not Returned';
-- 5. Student borrowing details.
SELECT S.Name AS StudentName, B.Title AS BookTitle, BR.BorrowDate, BR.DueDate, BR.Status
FROM BORROWING BR JOIN STUDENT S ON BR.StudentID = S.StudentID
JOIN BOOK_COPY BC ON BR.CopyID = BC.CopyID JOIN BOOK B ON BC.BookID = B.BookID;
-- 6. Staff borrowing details.
SELECT ST.Name AS StaffName, B.Title AS BookTitle, BR.BorrowDate, BR.DueDate, BR.Status
FROM BORROWING BR JOIN STAFF ST ON BR.StaffID = ST.StaffID
JOIN BOOK_COPY BC ON BR.CopyID = BC.CopyID JOIN BOOK B ON BC.BookID = B.BookID;
-- 7. Count borrowings per book.
SELECT B.BookID, B.Title, COUNT(BR.BorrowID) AS TotalBorrowings
FROM BOOK B LEFT JOIN BOOK_COPY BC ON B.BookID = BC.BookID
LEFT JOIN BORROWING BR ON BC.CopyID = BR.CopyID GROUP BY B.BookID, B.Title ORDER BY B.BookID;
-- 8. Total available copies.
SELECT SUM(CopiesAvailable) AS TotalAvailableCopies FROM BOOK;
-- 9. Count borrowings by status.
SELECT Status, COUNT(*) AS TotalBorrowings FROM BORROWING GROUP BY Status;
-- Run queries 10-12 in order on the original sample data.
-- 10. Register a new borrowing.
INSERT INTO BORROWING (BorrowID, CopyID, StudentID, StaffID, BorrowDate, DueDate, ReturnDate, Status)
VALUES (9,102,1001,NULL,'2026-12-01','2026-12-15',NULL,'Not Returned');
-- 11. Return the borrowed copy (illustrative date).
UPDATE BORROWING SET ReturnDate = '2026-12-03', Status = 'Returned' WHERE BorrowID = 9;
-- 12. Delete the temporary demonstration record.
DELETE FROM BORROWING WHERE BorrowID = 9;
