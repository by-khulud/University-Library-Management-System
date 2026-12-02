# API Guide for the React Developer

Base URL for the default XAMPP setup is `http://localhost/library-api`.

## Request rules

- Use `GET` for read, `POST` for create, `PATCH` for update, and `DELETE` for delete.
- Create and update requests send a JSON object with `Content-Type: application/json`.
- Read one, update, and delete identify the row using `?id=...` in the URL.
- Read without `id` returns an array. Read with `id` returns one object.
- Update is partial. Send only changed fields. Primary keys are immutable.
- The database has no AUTO_INCREMENT columns. Supply the primary key on create.
- IDs are positive integers up to 2147483647. Numeric strings are accepted if valid integers.
- Years are stored in the SQL INT columns. Dates use `YYYY-MM-DD` and follow the database DATE rules.
- Optional text accepts null or an empty string, which is stored as null.
- Required values are checked in PHP. MySQL enforces column sizes, foreign keys, and CHECK constraints. Emails must have valid email syntax.
- Unknown fields and read-only fields return a validation error.
- CORS is enabled for local React requests. The shared connection file is `db.php`.

## All 20 endpoints

| Table | Create POST | Read GET | Update PATCH | Delete DELETE |
| --- | --- | --- | --- | --- |
| BOOK | `/books/create.php` | `/books/read.php` | `/books/update.php?id=600` | `/books/delete.php?id=600` |
| BOOK_COPY | `/copies/create.php` | `/copies/read.php` | `/copies/update.php?id=60001` | `/copies/delete.php?id=60001` |
| STUDENT | `/students/create.php` | `/students/read.php` | `/students/update.php?id=3001` | `/students/delete.php?id=3001` |
| STAFF | `/staff/create.php` | `/staff/read.php` | `/staff/update.php?id=4001` | `/staff/delete.php?id=4001` |
| BORROWING | `/borrowings/create.php` | `/borrowings/read.php` | `/borrowings/update.php?id=9001` | `/borrowings/delete.php?id=9001` |

Replace example IDs with real row IDs. To read one record, use the same `?id=...` convention on a read endpoint.

## Response format

Successful read, update, and delete return HTTP 200. Create returns HTTP 201.

```json
{
  "success": true,
  "data": {"BookID": 1, "Title": "Fundamentals of Database Systems", "Author": "Ramez Elmasri", "ISBN": "ISBN001", "Publisher": "Pearson", "YearPublished": 2016, "CopiesAvailable": 1}
}
```

For a list, `data` is an array. Create and update return the saved row with its normal table columns. Delete returns the deleted primary key, for example `{"success":true,"data":{"StudentID":3001}}`.

Errors use this shape. Axios can read it from `error.response.data`.

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Title is required.",
    "fields": {"Title": "Title is required."}
  }
}
```

| HTTP status | Meaning |
| --- | --- |
| 400 | Invalid JSON or a body that is not an object. |
| 404 | The requested record does not exist. |
| 405 | Incorrect HTTP method. The `Allow` header shows the accepted method. |
| 409 | Duplicate ID, unavailable copy, related records, last-copy protection, or a concurrent change requiring a retry. |
| 422 | Invalid fields, dates, borrower, status, or foreign key reference. |
| 500 | Unexpected server error. |
| 503 | Database connection failed. |

## Books

Create requires BookID, Title, Author, and at least one copy. ISBN, Publisher, and YearPublished are optional.

`POST /books/create.php`

```json
{
  "BookID": 600,
  "Title": "Learning SQL",
  "Author": "Example Author",
  "ISBN": "ISBN600",
  "Publisher": "Example Publisher",
  "YearPublished": 2026,
  "Copies": [{"CopyID": 60001}, {"CopyID": 60002}]
}
```

The book and all initial copies are created in one transaction. If one CopyID is already used, the entire operation rolls back. Each initial copy object contains only CopyID. New copies start Available. CopiesAvailable starts at zero internally and is increased by the database triggers.

`PATCH /books/update.php?id=600`

```json
{"Title": "Learning SQL Updated", "Publisher": null}
```

Editable fields are Title, Author, ISBN, Publisher, and YearPublished. Manage copies through the copies endpoints. CopiesAvailable is read-only.

Deleting a book also deletes its copies in one transaction, provided none of those copies has borrowing history. A book with borrowing history returns 409.

## Students

Create requires StudentID, Name, Email, and EnrollmentYear. Phone is optional.

`POST /students/create.php`

```json
{"StudentID":3001,"Name":"Razan Example","Email":"razan@example.com","Phone":"0501234567","EnrollmentYear":2026}
```

`PATCH /students/update.php?id=3001`

```json
{"Phone":"0507654321"}
```

Editable fields are Name, Email, Phone, and EnrollmentYear. A student referenced by borrowing records cannot be deleted.

## Staff

Create requires StaffID, Name, Role, and Email. Phone is optional.

`POST /staff/create.php`

```json
{"StaffID":4001,"Name":"Maha Example","Role":"Librarian","Email":"maha.new@example.com","Phone":"0551234567"}
```

`PATCH /staff/update.php?id=4001`

```json
{"Role":"Lecturer"}
```

Editable fields are Name, Role, Email, and Phone. A staff member referenced by borrowing records cannot be deleted.

## Book copies

Create requires CopyID and BookID.

`POST /copies/create.php`

```json
{"CopyID":60003,"BookID":600}
```

The API sets CopyStatus to Available. The database trigger updates CopiesAvailable. Read responses also contain BookTitle.

`GET /copies/read.php?BookID=600` returns the book's copies. React can use CopyStatus to display or filter available copies.

`PATCH /copies/update.php?id=60003`

```json
{"BookID":601}
```

BookID is the only editable copy field. A reassignment requires an existing destination book, no borrowing history for the copy, and another copy remaining under the old book. The same last-copy and history rules apply to individual copy deletion. Keeping the same BookID is a valid no-op update.

CopyStatus is read-only. To change availability, create a borrowing or return a borrowed copy through BORROWING. Refresh the books and copies lists after changes because the triggers update those tables.

## Borrowings

Create requires BorrowID, CopyID, BorrowDate, DueDate, and exactly one borrower ID. ReturnDate is optional and defaults to null. Status is calculated from ReturnDate. If Status is supplied, it must match that date.

`POST /borrowings/create.php`

```json
{
  "BorrowID":9001,
  "CopyID":60001,
  "StudentID":3001,
  "StaffID":null,
  "BorrowDate":"2026-12-01",
  "DueDate":"2026-12-15"
}
```

For a staff borrowing, send StaffID and set StudentID to null. DueDate must be on or after BorrowDate. ReturnDate must be null or on or after BorrowDate.

An active borrowing needs an available copy. Two concurrent requests cannot borrow the same copy successfully. The API uses transactions and row locks, and the schema's unique index enforces one active borrowing per copy. When a lock conflict occurs, the API returns 409 so React can refresh and retry.

`PATCH /borrowings/update.php?id=9001` returns the copy when the body is

```json
{"ReturnDate":"2026-12-03"}
```

Status becomes Returned. The database triggers update the copy and available count automatically. Use the actual return date from the form. The example date is illustrative.

Other editable fields are CopyID, StudentID, StaffID, BorrowDate, and DueDate. When changing borrower type, explicitly clear the previous type

```json
{"StudentID":null,"StaffID":4001}
```

To reopen a returned borrowing, set ReturnDate to null. The unique database index prevents a second active borrowing for the same copy. Deleting an active borrowing also releases its copy through the existing trigger and removes that borrowing history record.

Read responses include the normal BORROWING columns plus BookID, BookTitle, BorrowerName, and BorrowerType. These extra read fields are display-only and must be omitted from create and update bodies.

Optional read filters are CopyID, StudentID, StaffID, and BookID. For example

```text
/borrowings/read.php?StudentID=1001
/borrowings/read.php?BookID=1
```

Filters may be combined and use AND. Read by `id` returns that record and ignores list filters. For other search or status filters, React can filter the returned list locally.

## Axios examples

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost/library-api',
  headers: { 'Content-Type': 'application/json' }
});

// Read all books. response.data.data is the array for the React state.
const response = await api.get('/books/read.php');
const books = response.data.data;

// Create a borrowing.
await api.post('/borrowings/create.php', {
  BorrowID: 9001,
  CopyID: 60001,
  StudentID: 3001,
  StaffID: null,
  BorrowDate: '2026-12-01',
  DueDate: '2026-12-15'
});

// Record a return, then reload borrowings, copies, and books.
await api.patch('/borrowings/update.php?id=9001', {
  ReturnDate: '2026-12-03'
});

// Delete a chosen test record.
await api.delete('/borrowings/delete.php?id=9001');
```

The example assumes the referenced test book, copy, and student were created first. Use current record IDs and dates in the actual UI. When handling errors, show `error.response?.data?.error?.message` and field messages beside the corresponding form inputs.
