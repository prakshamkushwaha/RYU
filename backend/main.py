
import json
import os
import uuid
from pathlib import Path
from datetime import datetime

from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from database import Base, engine, get_db
from models import *
from security import (
    hash_password,
    verify_password,
    create_token,
    get_current_user
)
from llm_service import analyze_transcript, answer_transcript_question
from transcription_service import transcribe_audio


# =========================================================
# CONFIGURATION
# =========================================================

BASE_DIR = Path(__file__).resolve().parent
STORAGE_DIR = (BASE_DIR.parent / "storage").resolve()

UPLOAD_DIR = Path(
    os.getenv("UPLOAD_DIR", str(STORAGE_DIR / "uploads"))
)

if not UPLOAD_DIR.is_absolute():
    UPLOAD_DIR = (BASE_DIR / UPLOAD_DIR).resolve()

UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

MAX_UPLOAD_BYTES = (
    int(os.getenv("MAX_UPLOAD_MB", "300")) * 1024 * 1024
)

ALLOWED_EXTENSIONS = {
    ".mp3",
    ".wav",
    ".m4a",
    ".mp4",
    ".mpeg",
    ".mpga",
    ".webm",
    ".ogg",
    ".flac"
}

Base.metadata.create_all(bind=engine)


# =========================================================
# FASTAPI APPLICATION
# =========================================================

app = FastAPI(
    title="RYU",
    description="AI-powered meeting intelligence and action tracking",
    version="2.0.0"
)

origins = [
    x.strip()
    for x in os.getenv(
        "FRONTEND_ORIGIN",
        "http://localhost:5173"
    ).split(",")
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# =========================================================
# REQUEST MODELS
# =========================================================

class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=255)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str
    password: str


class TranscriptRequest(BaseModel):
    transcript: str = Field(
        min_length=10,
        max_length=100000
    )


class QuestionRequest(BaseModel):
    question: str = Field(
        min_length=3,
        max_length=1000
    )


class TaskUpdate(BaseModel):
    status: str = Field(
        pattern="^(pending|in_progress|completed)$"
    )


# =========================================================
# BASIC ROUTES
# =========================================================

@app.get("/")
async def root():
    return {
        "project": "RYU",
        "message": "RYU API is running",
        "docs": "/docs"
    }


@app.get("/api/health")
async def health():
    return {
        "status": "healthy",
        "project": "RYU",
        "version": "2.0.0"
    }


# =========================================================
# AUTHENTICATION
# =========================================================

@app.post("/api/auth/register")
def register(
    payload: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = payload.email.strip().lower()

    existing_user = db.query(User).filter(
        User.email == email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="An account with this email already exists."
        )

    user = User(
        name=payload.name.strip(),
        email=email,
        password_hash=hash_password(payload.password)
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return {
        "access_token": create_token(user.id),
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


@app.post("/api/auth/login")
def login(
    payload: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == payload.email.strip().lower()
    ).first()

    if not user or not verify_password(
        payload.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password."
        )

    return {
        "access_token": create_token(user.id),
        "token_type": "bearer",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email
        }
    }


@app.get("/api/auth/me")
def me(
    user: User = Depends(get_current_user)
):
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email
    }


# =========================================================
# FILE UPLOAD
# =========================================================

async def save_upload(file: UploadFile):
    filename = file.filename or "meeting-audio"

    ext = Path(filename).suffix.lower()

    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format."
        )

    safe_name = f"{uuid.uuid4().hex}{ext}"
    path = UPLOAD_DIR / safe_name

    size = 0

    try:
        with path.open("wb") as out:
            while True:
                chunk = await file.read(1024 * 1024)

                if not chunk:
                    break

                size += len(chunk)

                if size > MAX_UPLOAD_BYTES:
                    raise HTTPException(
                        status_code=413,
                        detail=(
                            f"File exceeds "
                            f"{MAX_UPLOAD_BYTES // (1024 * 1024)} MB limit."
                        )
                    )

                out.write(chunk)

    except Exception:
        path.unlink(missing_ok=True)
        raise

    finally:
        await file.close()

    if size == 0:
        path.unlink(missing_ok=True)

        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty."
        )

    return filename, path


# =========================================================
# RESPONSE SERIALIZATION
# =========================================================

def task_dict(t: Task):
    return {
        "id": t.id,
        "meeting_id": t.meeting_id,
        "task": t.task,
        "owner": t.owner,
        "deadline": t.deadline,
        "priority": t.priority,
        "status": t.status,
        "evidence": t.evidence
    }


def meeting_dict(m: Meeting):
    return {
        "id": m.id,
        "title": m.title,
        "filename": m.filename,
        "status": m.status,

        "language": m.language,
        "duration": m.duration,

        # Content classification
        "content_type": m.content_type,
        "content_type_explanation": m.content_type_explanation,
        "classification_confidence": m.classification_confidence,
        "detected_language": m.detected_language,

        # Transcript and AI analysis
        "transcript": m.transcript,
        "segments": json.loads(m.segments_json or "[]"),
        "summary": m.summary,
        "key_points": json.loads(m.key_points_json or "[]"),
        "decisions": json.loads(m.decisions_json or "[]"),

        # Action items
        "tasks": [
            task_dict(t)
            for t in m.tasks
        ],

        "created_at": (
            m.created_at.isoformat()
            if m.created_at
            else None
        )
    }


# =========================================================
# TRANSCRIPTION ONLY
# =========================================================

@app.post("/api/transcribe")
async def transcribe_endpoint(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user)
):
    filename, path = await save_upload(file)

    try:
        result = await run_in_threadpool(
            transcribe_audio,
            str(path)
        )

        return {
            "project": "RYU",
            "filename": filename,
            "transcription": result
        }

    finally:
        path.unlink(missing_ok=True)


# =========================================================
# ANALYZE TRANSCRIPT
# =========================================================

@app.post("/api/analyze-transcript")
async def analyze_endpoint(
    payload: TranscriptRequest,
    user: User = Depends(get_current_user)
):
    analysis = await analyze_transcript(
        payload.transcript
    )

    return {
        "project": "RYU",
        "analysis": analysis
    }


# =========================================================
# PROCESS MEETING
# TRANSCRIBE + CLASSIFY + ANALYZE + SAVE
# =========================================================

@app.post("/api/process-meeting")
async def process_meeting(
    file: UploadFile = File(...),
    title: str = Form(default=""),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    filename, path = await save_upload(file)

    try:
        # STEP 1: Transcribe audio/video
        transcription = await run_in_threadpool(
            transcribe_audio,
            str(path)
        )

        transcript = transcription["full_text"].strip()

        if not transcript:
            raise HTTPException(
                status_code=422,
                detail=(
                    "No speech was detected. "
                    "Try a recording with clear spoken audio."
                )
            )

        # STEP 2: Classify content and analyze transcript
        analysis = await analyze_transcript(transcript)

        # STEP 3: Create meeting record
        meeting = Meeting(
            user_id=user.id,

            title=(
                title.strip()
                or Path(filename).stem
            ),

            filename=filename,
            file_path=str(path),
            status="completed",

            language=transcription.get("language"),
            duration=transcription.get("duration", 0),

            transcript=transcript,

            segments_json=json.dumps(
                transcription.get("segments", [])
            ),

            summary=analysis.get("summary", ""),

            key_points_json=json.dumps(
                analysis.get("key_points", [])
            ),

            decisions_json=json.dumps(
                analysis.get("decisions", [])
            ),

            # STEP 4: Save content classification
            content_type=analysis.get("content_type"),

            content_type_explanation=analysis.get(
                "content_type_explanation",
                ""
            ),

            classification_confidence=analysis.get(
                "classification_confidence",
                "unknown"
            ),

            detected_language=analysis.get(
                "detected_language",
                transcription.get("language")
            )
        )

        db.add(meeting)
        db.flush()

        # STEP 5: Save extracted action items
        for item in analysis.get("action_items", []):

            if isinstance(item, dict) and item.get("task"):

                task = Task(
                    meeting_id=meeting.id,
                    task=str(item["task"]),
                    owner=item.get("owner"),
                    deadline=item.get("deadline"),
                    priority=item.get("priority", "unknown"),
                    evidence=item.get("evidence", "")
                )

                db.add(task)

        # STEP 6: Commit database changes
        db.commit()
        db.refresh(meeting)

        return {
            "project": "RYU",
            "status": "completed",
            "meeting": meeting_dict(meeting)
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as exc:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail=f"Meeting processing failed: {str(exc)}"
        ) from exc

    finally:
        # Keep uploaded file in storage for playback/download.
        await file.close()


# =========================================================
# LIST ALL MEETINGS
# =========================================================

@app.get("/api/meetings")
def list_meetings(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    rows = (
        db.query(Meeting)
        .filter(Meeting.user_id == user.id)
        .order_by(Meeting.created_at.desc())
        .all()
    )

    return {
        "meetings": [
            {
                "id": m.id,
                "title": m.title,
                "filename": m.filename,
                "status": m.status,
                "language": m.language,
                "duration": m.duration,

                "content_type": m.content_type,
                "content_type_explanation": m.content_type_explanation,
                "classification_confidence": m.classification_confidence,
                "detected_language": m.detected_language,

                "summary": m.summary,

                "created_at": (
                    m.created_at.isoformat()
                    if m.created_at
                    else None
                ),

                "task_count": len(m.tasks)
            }
            for m in rows
        ]
    }


# =========================================================
# GET SINGLE MEETING
# =========================================================

@app.get("/api/meetings/{meeting_id}")
def get_meeting(
    meeting_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    meeting = (
        db.query(Meeting)
        .filter(
            Meeting.id == meeting_id,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found."
        )

    return {
        "meeting": meeting_dict(meeting)
    }


# =========================================================
# DELETE MEETING
# =========================================================

@app.delete("/api/meetings/{meeting_id}")
def delete_meeting(
    meeting_id: int,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    meeting = (
        db.query(Meeting)
        .filter(
            Meeting.id == meeting_id,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found."
        )

    file_path = meeting.file_path

    db.delete(meeting)
    db.commit()

    try:
        Path(file_path).unlink(missing_ok=True)
    except OSError:
        pass

    return {
        "deleted": True,
        "meeting_id": meeting_id
    }


# =========================================================
# LIST TASKS
# =========================================================

@app.get("/api/tasks")
def list_tasks(
    status: str = "",
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    query = (
        db.query(Task)
        .join(Meeting)
        .filter(Meeting.user_id == user.id)
    )

    if status in {
        "pending",
        "in_progress",
        "completed"
    }:
        query = query.filter(
            Task.status == status
        )

    tasks = query.order_by(
        Task.created_at.desc()
    ).all()

    return {
        "tasks": [
            dict(
                task_dict(task),
                meeting_title=task.meeting.title
            )
            for task in tasks
        ]
    }


# =========================================================
# UPDATE TASK STATUS
# =========================================================

@app.patch("/api/tasks/{task_id}")
def update_task(
    task_id: int,
    payload: TaskUpdate,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    task = (
        db.query(Task)
        .join(Meeting)
        .filter(
            Task.id == task_id,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found."
        )

    task.status = payload.status

    db.commit()
    db.refresh(task)

    return {
        "task": task_dict(task)
    }


# =========================================================
# ASK QUESTIONS ABOUT A MEETING
# =========================================================

@app.post("/api/meetings/{meeting_id}/ask")
async def ask_meeting(
    meeting_id: int,
    payload: QuestionRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    meeting = (
        db.query(Meeting)
        .filter(
            Meeting.id == meeting_id,
            Meeting.user_id == user.id
        )
        .first()
    )

    if not meeting:
        raise HTTPException(
            status_code=404,
            detail="Meeting not found."
        )

    return await answer_transcript_question(
        meeting.transcript,
        payload.question
    )


# =========================================================
# DASHBOARD
# =========================================================

@app.get("/api/dashboard")
def dashboard(
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    meetings = (
        db.query(Meeting)
        .filter(Meeting.user_id == user.id)
        .all()
    )

    tasks = (
        db.query(Task)
        .join(Meeting)
        .filter(Meeting.user_id == user.id)
        .all()
    )

    recent_meetings = sorted(
        meetings,
        key=lambda x: x.created_at or datetime.min,
        reverse=True
    )[:5]

    return {
        "total_meetings": len(meetings),

        "total_tasks": len(tasks),

        "pending_tasks": sum(
            task.status == "pending"
            for task in tasks
        ),

        "completed_tasks": sum(
            task.status == "completed"
            for task in tasks
        ),

        "recent_meetings": [
            {
                "id": meeting.id,
                "title": meeting.title,
                "summary": meeting.summary,
                "content_type": meeting.content_type,

                "created_at": (
                    meeting.created_at.isoformat()
                    if meeting.created_at
                    else None
                ),

                "duration": meeting.duration
            }
            for meeting in recent_meetings
        ]
    }
