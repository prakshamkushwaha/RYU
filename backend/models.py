from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String(255), unique=True, index=True, nullable=False)
    name = Column(String(120), nullable=False)
    password_hash = Column(String(512), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)
    meetings = relationship('Meeting', back_populates='user', cascade='all, delete-orphan')

class Meeting(Base):
    __tablename__ = 'meetings'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False, index=True)
    title = Column(String(255), nullable=False)
    filename = Column(String(255), nullable=False)
    file_path = Column(String(1000), nullable=False)
    status = Column(String(40), default='completed')
    language = Column(String(40), nullable=True)
    duration = Column(Float, default=0)
    transcript = Column(Text, default='')
    segments_json = Column(Text, default='[]')
    content_type = Column(String(60), nullable=True)
    content_type_explanation = Column(Text, nullable=True)
    classification_confidence = Column(String(20), nullable=True)
    detected_language = Column(String(100), nullable=True)
    summary = Column(Text, default='')
    key_points_json = Column(Text, default='[]')
    decisions_json = Column(Text, default='[]')
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    user = relationship('User', back_populates='meetings')
    tasks = relationship('Task', back_populates='meeting', cascade='all, delete-orphan')

class Task(Base):
    __tablename__ = 'tasks'
    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey('meetings.id'), nullable=False, index=True)
    task = Column(Text, nullable=False)
    owner = Column(String(160), nullable=True)
    deadline = Column(String(120), nullable=True)
    priority = Column(String(30), default='unknown')
    status = Column(String(30), default='pending')
    evidence = Column(Text, default='')
    created_at = Column(DateTime, default=datetime.utcnow)
    meeting = relationship('Meeting', back_populates='tasks')
