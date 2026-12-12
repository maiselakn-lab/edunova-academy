from datetime import datetime
from sqlalchemy import (
    Column, Integer, String, Boolean, ForeignKey, DateTime, Float, Text, Index
)
from sqlalchemy.orm import relationship
from database import Base


class School(Base):
    __tablename__ = "schools"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    address = Column(String, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, index=True, nullable=False, default="learner")
    first_name = Column(String, nullable=False)
    last_name = Column(String, nullable=False)
    link_code = Column(String, unique=True, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    status = Column(String, default="active", nullable=False)
    
    # Academic Level & Context
    academic_level = Column(String, nullable=True) 
    
    # Learner & Student Specific Profile Fields
    student_number = Column(String, unique=True, nullable=True)
    grade_level = Column(String, nullable=True)
    id_number = Column(String, nullable=True)
    address = Column(String, nullable=True)
    school = Column(String, nullable=True)
    location = Column(String, nullable=True)
    curriculum = Column(String, default="CAPS")
    home_language = Column(String, default="isiZulu")
    fal_language = Column(String, default="English")
    selected_subjects = Column(Text, nullable=True)
    weak_modules = Column(Text, nullable=True)
    
    # Tertiary / Student Specific Fields
    faculty = Column(String, nullable=True)
    qualification = Column(String, nullable=True)
    nqf_level = Column(String, nullable=True)

    # Tutor specific fields
    subjects = Column(String, nullable=True)
    hourly_rate = Column(Integer, nullable=True)
    sace_verified = Column(Boolean, default=False, nullable=False)
    saps_cleared = Column(Boolean, default=False, nullable=False)
    
    school_rel = relationship("School")

class ParentChildLink(Base):
    __tablename__ = "parent_child_links"
    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    learner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    parent = relationship("User", foreign_keys=[parent_id])
    learner = relationship("User", foreign_keys=[learner_id])

class TutorApplication(Base):
    __tablename__ = "tutor_applications"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    phone = Column(String)
    highest_qualification = Column(String)
    subjects_to_teach = Column(String)
    hourly_rate = Column(Integer, default=150)
    cv_url = Column(String)
    sace_verified = Column(Boolean, default=False)
    saps_cleared = Column(Boolean, default=False)
    status = Column(String, default="pending", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class CourseModule(Base):
    __tablename__ = "course_modules"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    curriculum_board = Column(String)
    academic_level = Column(String)
    grade_level = Column(String)
    enrollment_count = Column(Integer, default=0)
    syllabus_covered = Column(Integer, default=0)
    is_published = Column(Boolean, default=False)

class LearnerAssessment(Base):
    __tablename__ = "learner_assessments"
    id = Column(Integer, primary_key=True, index=True)
    learner_email = Column(String, index=True)
    subject = Column(String)
    term = Column(String)
    mark_percentage = Column(Integer)
    level = Column(String)
    date_recorded = Column(DateTime, default=datetime.utcnow)

class Invoice(Base):
    __tablename__ = "invoices"
    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String, unique=True, index=True)
    family_name = Column(String)
    amount = Column(Float, nullable=False)
    status = Column(String, default="Due", index=True)
    due_date = Column(DateTime)
    description = Column(String)

class LessonSession(Base):
    __tablename__ = "lesson_sessions"
    id = Column(Integer, primary_key=True, index=True)
    tutor_email = Column(String, index=True)
    student_email = Column(String, index=True)
    subject = Column(String)
    academic_level = Column(String)
    date_time = Column(DateTime, index=True)
    status = Column(String, default="Upcoming", index=True)
    meeting_link = Column(String, nullable=True)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String, index=True)
    amount = Column(Float, nullable=False)
    type = Column(String)
    status = Column(String, default="cleared", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Resource(Base):
    __tablename__ = "resources"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    subject = Column(String)
    academic_level = Column(String)
    grade = Column(String)
    file_url = Column(String)
    file_type = Column(String, default="PDF")
    created_at = Column(DateTime, default=datetime.utcnow)

class TutoringEnquiry(Base):
    __tablename__ = "tutoring_enquiries"
    id = Column(Integer, primary_key=True, index=True)
    parent_name = Column(String)
    email = Column(String, index=True)
    subject = Column(String)
    message = Column(Text)
    status = Column(String, default="Open", index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class SystemSetting(Base):
    __tablename__ = "system_settings"
    id = Column(Integer, primary_key=True, index=True)
    active_term = Column(String, default="Term 1 • 2027")
    base_subject_fee = Column(Integer, default=950)
    currency = Column(String, default="ZAR")
    require_sace = Column(Boolean, default=True)
    automated_reminders = Column(Boolean, default=True)
    include_vat = Column(Boolean, default=True)
    commission_split = Column(Integer, default=80)
    popia_consent_required = Column(Boolean, default=True)
    maintenance_mode = Column(Boolean, default=False)
    allow_registrations = Column(Boolean, default=True)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id = Column(Integer, primary_key=True, index=True)
    actor_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    actor_email = Column(String, index=True)
    action = Column(String, nullable=False)
    entity_type = Column(String, nullable=True)
    entity_id = Column(String, nullable=True)
    details = Column(Text, nullable=True)
    ip_address = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, index=True)
    actor = relationship("User")

class AcadAIConfig(Base):
    __tablename__ = "acadai_configs"
    id = Column(Integer, primary_key=True, index=True)
    system_prompt = Column(Text, nullable=False, default="You are Think EduNova AcadAI, a helpful educational assistant.")
    updated_by = Column(String)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

Index("ix_audit_actor_created", AuditLog.actor_user_id, AuditLog.created_at)