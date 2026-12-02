# University Library Management System

## Project Overview
A university library management system designed to manage books, book copies, students, staff, and borrowing records.

## Technologies
- MySQL 8.4
- Docker
- Docker Compose
- PHP (planned)
- React

## Database
The database consists of five tables:
- BOOK
- BOOK_COPY
- STUDENT
- STAFF
- BORROWING

## Project Structure
- `database/` - Database schema, sample data, and SQL queries.
- `docs/` - ER diagram and relational schema.
- `docker-compose.yml` - Docker configuration.
- `.env.example` - Environment configuration template.

## Getting Started

1. Install Docker Desktop.
2. Clone or download this repository.
3. Open a terminal in the project directory.
4. Copy the environment configuration:

   ```bash
   cp .env.example .env
   ```

5. Set your local MySQL password in the `.env` file.
6. Start the database:

   ```bash
   docker compose up -d
   ```

7. Check the container status:

   ```bash
   docker compose ps
   ```

## Database Connection
- Host: 127.0.0.1
- Port: 3307
- Database: uni_library
- Username: root
- Password: Defined in your local `.env` file.

## Stop the Database

```bash
docker compose stop
```

## Notes
- The database schema and sample data are initialized automatically on the first startup with an empty database volume.
- Never upload the `.env` file to GitHub.
- PHP integration is currently pending.
