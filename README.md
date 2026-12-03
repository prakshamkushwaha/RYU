# RYU — Meeting Intelligence

RYU is a meeting intelligence application for recording uploads, speech transcription, meeting summaries, decisions, action items, meeting history, calendar views, transcript Q&A and PDF/print exports.

## Stack

- Frontend: React 18, Vite, TypeScript, Tailwind CSS, shadcn-style UI components, React Router
- Backend: FastAPI, SQLAlchemy 2, JWT authentication
- Database: PostgreSQL (recommended/default), with an optional SQLite migration utility
- Speech-to-text: Faster-Whisper
- LLM analysis: Ollama (default model `llama3:latest`)

## Important data note

This package does not include your local `.env`, Python virtual environment, `node_modules`, SQLite database, or uploaded recordings. Those are machine-specific/private data. The migration script reads your existing `storage/ryu.db` and copies its users, meetings and tasks into an empty PostgreSQL database. It does not delete or modify the SQLite source. Uploaded recording files remain in `storage/uploads`; keep that folder and back it up separately.

## 1. PostgreSQL setup (Windows)

Install PostgreSQL 15+ and ensure the PostgreSQL service is running. In pgAdmin Query Tool or `psql`, create a dedicated database and user (replace the example password):

```sql
CREATE USER ryu_user WITH PASSWORD 'use-a-strong-password';
CREATE DATABASE ryu_db OWNER ryu_user;
```

If you already have a PostgreSQL database/user, use those instead.

## 2. Backend setup

Open PowerShell:

```powershell
cd RYU_COMPLETE\backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `backend/.env` and set `DATABASE_URL` to your PostgreSQL credentials:

```env
DATABASE_URL=postgresql+psycopg://ryu_user:YOUR_PASSWORD@localhost:5432/ryu_db
JWT_SECRET=replace-with-a-long-random-secret
```

URL-encode special characters in the database password (for example `@` becomes `%40`). Keep `.env` private and never commit it.

The API creates the current SQLAlchemy tables at startup. For production deployments, introduce versioned Alembic migrations before changing schemas.

## 3. Migrate existing SQLite data (optional)

Do this only if you want to preserve the accounts, meetings and tasks from your existing SQLite database.

1. Back up `storage/ryu.db` and `storage/uploads`.
2. Ensure the PostgreSQL target database is empty.
3. Ensure `backend/.env` contains the PostgreSQL `DATABASE_URL`.
4. Run:

```powershell
cd RYU_COMPLETE\backend
python migrate_sqlite_to_postgres.py
```

The source SQLite database is expected at `RYU_COMPLETE\storage\ryu.db`. To use a different source file, set `MIGRATION_SOURCE_SQLITE_URL` in `backend/.env`, for example:

```env
MIGRATION_SOURCE_SQLITE_URL=sqlite:///C:/backups/ryu.db
```

The migration copies users, meetings and tasks with their IDs and relationships. It intentionally refuses to copy into a non-empty target table to reduce accidental duplicates/overwrites. It does not copy audio files; retain the matching files in `storage/uploads`.

## 4. Configure Ollama and start the backend

Install/start Ollama and pull the configured model:

```powershell
ollama pull llama3:latest
ollama list
```

In another backend terminal:

```powershell
cd RYU_COMPLETE\backend
.\.venv\Scripts\Activate.ps1
python -m uvicorn main:app --reload
```

Check:
- API health: http://127.0.0.1:8000/api/health
- Swagger docs: http://127.0.0.1:8000/docs

## 5. Frontend setup

Open a second PowerShell terminal:

```powershell
cd RYU_COMPLETE\frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open http://localhost:5173.

The active frontend is TypeScript (`src/main.tsx` → `src/App.tsx`). The obsolete JavaScript entry points and duplicate Vite config were removed from this cleaned package to avoid Vite resolving the wrong app. The backend API and route contracts remain unchanged.

## 6. First end-to-end test

1. Check `/api/health`.
2. Register a new account or sign in with a migrated account.
3. Upload a short audio recording with clear speech.
4. Verify the meeting appears in the meeting list and calendar.
5. Open the meeting detail, review summary/transcript/decisions/tasks, and test PDF or print export.
6. Update an action item and verify its status persists after refresh.

## API overview

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Current user |
| POST | `/api/process-meeting` | Upload, transcribe, analyse and save |
| GET | `/api/dashboard` | Dashboard metrics |
| GET | `/api/meetings` | Current user's meetings |
| GET | `/api/meetings/{id}` | Meeting detail |
| DELETE | `/api/meetings/{id}` | Delete meeting |
| GET | `/api/tasks` | Current user's action items |
| PATCH | `/api/tasks/{id}` | Update task status |
| POST | `/api/meetings/{id}/ask` | Ask a transcript-grounded question |

## Security and operational notes

- Use a strong unique `JWT_SECRET`; never deploy with the example value.
- Keep `backend/.env` out of Git.
- Restrict PostgreSQL network access and use TLS for remote database connections.
- Use HTTPS, rate limits, request-size controls, backups, retention policies and object storage for production.
- Meeting processing currently runs inside the HTTP request; long recordings can exceed request timeouts. A background job queue is a future improvement.
- The migration utility is a one-time data-copy script, not a continuous sync mechanism.
