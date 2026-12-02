USE uni_library;
-- Fictional sample data; ISBN values are placeholders.
START TRANSACTION;
INSERT INTO BOOK (BookID, Title, Author, ISBN, Publisher, YearPublished, CopiesAvailable) VALUES
(1, 'Fundamentals of Database Systems', 'Ramez Elmasri', 'ISBN001', 'Pearson', 2016, 0),
(2, 'Introduction to Algorithms', 'Thomas Cormen', 'ISBN002', 'MIT Press', 2022, 0),
(3, 'Computer Networks', 'Andrew Tanenbaum', 'ISBN003', 'Pearson', 2021, 0),
(4, 'Artificial Intelligence', 'Stuart Russell', 'ISBN004', 'Pearson', 2020, 0),
(5, 'Operating System Concepts', 'Abraham Silberschatz', 'ISBN005', 'Wiley', 2018, 0);
INSERT INTO STUDENT (StudentID, Name, Email, Phone, EnrollmentYear) VALUES
(1001, 'Sara Ahmed', 'sara@example.com', '0500000001', 2023),
(1002, 'Noura Ali', 'noura@example.com', '0500000002', 2024),
(1003, 'Reem Khalid', 'reem@example.com', '0500000003', 2022),
(1004, 'Ahmed Mohammed', 'ahmed@example.com', '0500000004', 2023),
(1005, 'Omar Hassan', 'omar@example.com', '0500000005', 2025);
INSERT INTO STAFF (StaffID, Name, Role, Email, Phone) VALUES
(2001, 'Maha Ahmed', 'Librarian', 'maha@example.com', '0550000001'),
(2002, 'Khalid Ali', 'Professor', 'khalid@example.com', '0550000002'),
(2003, 'Huda Salem', 'Lecturer', 'huda@example.com', '0550000003'),
(2004, 'Fahad Omar', 'Administrator', 'fahad@example.com', '0550000004'),
(2005, 'Amal Hassan', 'Researcher', 'amal@example.com', '0550000005');
INSERT INTO BOOK_COPY (CopyID, BookID, CopyStatus) VALUES
(101,1,'Available'),(102,1,'Available'),(103,2,'Available'),(104,2,'Available'),(105,3,'Available'),(106,3,'Available'),(107,4,'Available'),(108,4,'Available'),(109,5,'Available'),(110,5,'Available');
INSERT INTO BORROWING (BorrowID, CopyID, StudentID, StaffID, BorrowDate, DueDate, ReturnDate, Status) VALUES
(1,101,1001,NULL,'2026-11-01','2026-11-15','2026-11-10','Returned'),
(2,101,1002,NULL,'2026-11-25','2026-12-09',NULL,'Not Returned'),
(3,103,NULL,2001,'2026-11-26','2026-12-10',NULL,'Not Returned'),
(4,105,1003,NULL,'2026-11-05','2026-11-19','2026-11-17','Returned'),
(5,107,NULL,2002,'2026-11-27','2026-12-11',NULL,'Not Returned'),
(6,108,1004,NULL,'2026-11-28','2026-12-12',NULL,'Not Returned'),
(7,109,NULL,2003,'2026-11-10','2026-11-24','2026-11-20','Returned'),
(8,110,1005,NULL,'2026-11-29','2026-12-13',NULL,'Not Returned');
COMMIT;
