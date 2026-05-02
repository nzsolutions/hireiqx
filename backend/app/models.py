# backend/app/models.py
from sqlalchemy import Column, String, Integer, JSON, TIMESTAMP, Text, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base, generate_uuid
from datetime import datetime


class User(Base):
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    email = Column(String(255), unique=True, nullable=False)
    name = Column(String(100), nullable=True)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    templates = relationship("Template", back_populates="user", cascade="all, delete-orphan")
    filled_resumes = relationship("FilledResume", back_populates="user")
    resume_data = relationship("ResumeData", back_populates="user")


class Template(Base):
    __tablename__ = "templates"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    thumbnail = Column(Text, nullable=True)
    canvas_width = Column(Integer, default=794)
    canvas_height = Column(Integer, default=1123)
    background_color = Column(String(20), default="#ffffff")
    background_image = Column(Text, nullable=True)
    elements = Column(JSON, nullable=False, default=list)
    placeholders = Column(JSON, nullable=True, default=list)
    layout_type = Column(String(50), default="custom")
    is_public = Column(Boolean, default=False)
    view_count = Column(Integer, default=0)
    use_count = Column(Integer, default=0)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    user = relationship("User", back_populates="templates")
    filled_resumes = relationship("FilledResume", back_populates="template", cascade="all, delete-orphan")


class FilledResume(Base):
    __tablename__ = "filled_resumes"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    template_id = Column(String(36), ForeignKey("templates.id", ondelete="CASCADE"), nullable=False)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    name = Column(String(200), nullable=False)
    final_elements = Column(JSON, nullable=False)
    extracted_data = Column(JSON, nullable=True)
    thumbnail = Column(Text, nullable=True)
    download_count = Column(Integer, default=0)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    updated_at = Column(TIMESTAMP, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    template = relationship("Template", back_populates="filled_resumes")
    user = relationship("User", back_populates="filled_resumes")


class ExtractionCache(Base):
    __tablename__ = "extraction_cache"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    file_hash = Column(String(64), unique=True, nullable=False)
    extracted_data = Column(JSON, nullable=False)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)


class ResumeData(Base):
    __tablename__ = "resume_data"
    
    id = Column(String(36), primary_key=True, default=generate_uuid)
    user_id = Column(String(36), ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    source_file_name = Column(String(255), nullable=True)
    extracted_data = Column(JSON, nullable=False)
    confidence_scores = Column(JSON, nullable=True)
    created_at = Column(TIMESTAMP, default=datetime.utcnow)
    
    user = relationship("User", back_populates="resume_data")