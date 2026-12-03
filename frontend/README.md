# RYU redesigned frontend

This frontend replaces the previous Vite + JavaScript + Material UI client with **React + Vite + TypeScript + Tailwind CSS + shadcn/ui-style components**.

## Preserved backend contract

The frontend talks to the existing FastAPI service. It does not create or migrate the SQLite database.

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard`
- `GET /api/meetings`
- `GET /api/meetings/{id}`
- `POST /api/process-meeting`
- `DELETE /api/meetings/{id}`
- `GET /api/tasks`
- `PATCH /api/tasks/{id}`
- `POST /api/meetings/{id}/ask`

JWT token key remains `ryu_token`. API base URL defaults to `http://127.0.0.1:8000`.

## Install

From this folder:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

If your API is hosted elsewhere, edit `.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Build check:

```powershell
npm run build
```

## Integrate into the existing RYU project

1. Back up the current `frontend` folder.
2. Replace its contents with this folder's contents.
3. Keep the existing `backend` and `storage` folders unchanged.
4. Run `npm install` inside `frontend`.
5. Start FastAPI in one terminal and Vite in another.

Backend:

```powershell
cd ..\backend
python -m uvicorn main:app --reload
```

Frontend:

```powershell
cd ..\frontend
npm run dev
```

## shadcn/ui structure

- `src/components/ui/` — reusable UI primitives, including `cta69.tsx`
- `src/lib/utils.ts` — `cn()` helper
- `src/index.css` — Tailwind entry stylesheet
- `components.json` — shadcn/ui project configuration

The Cta69 marquee is adapted for Vite/React Router. It uses `Link` from `react-router-dom`, not `next/link`, and Tailwind keyframes instead of Next's `style jsx`.

## Current screens

- Private login / registration
- Overview dashboard with workspace metrics and meeting activity
- Meeting library with search and date filters
- Meeting details: summary, key points, decisions, transcript, action items and per-meeting Q&A
- Action centre with task status updates
- Analytics
- AI assistant meeting selector
- Account settings
- Monthly meeting calendar with date selection
- Meeting archive with keyword search, quick date presets and custom date range
- Per-meeting PDF export and browser print

## Important boundaries

The frontend can only show data returned by the existing backend. Analytics use the dashboard and meeting/task fields currently exposed by the API. It does not invent monthly trend history, speaker diarization, cross-meeting semantic search, or password-reset functionality. PDF export is generated client-side from the meeting detail response; browser print uses the current meeting detail page. Those require additional backend endpoints and/or data models.

The backend's existing auth endpoints normalize email addresses and verify passwords. Meeting and task queries are filtered by the authenticated user's ID in `backend/main.py`.
