from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Float
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

# --- CORE TENANT (The School) ---
class School(Base):
    __tablename__ = "schools"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    address = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)

# --- USERS ---
class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    school_id = Column(Integer, ForeignKey("schools.id"), nullable=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    role = Column(String) # admin, tutor, parent, student, learner
    first_name = Column(String)
    last_name = Column(String)
    link_code = Column(String, unique=True, nullable=True)
    is_active = Column(Boolean, default=True)
    status = Column(String, default="active")
    
    # Academic Level: Primary, Secondary, TVET, University
    academic_level = Column(String, nullable=True) 
    
    # Tutor specific fields
    subjects = Column(String, nullable=True)
    hourly_rate = Column(Integer, nullable=True)
    sace_verified = Column(Boolean, default=False)
    saps_cleared = Column(Boolean, default=False)
    
    # Learner specific fields
    grade_level = Column(String, nullable=True) # e.g., Grade 4, N4, 1st Year
    
    school = relationship("School")

# --- PARENT-CHILD LINK ---
class ParentChildLink(Base):
    __tablename__ = "parent_child_links"
    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, ForeignKey("users.id"))
    learner_id = Column(Integer, ForeignKey("users.id"))
    parent = relationship("User", foreign_keys=[parent_id])
    learner = relationship("User", foreign_keys=[learner_id])

class TutorApplication(Base):
    __tablename__ = "tutor_applications"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String)
    highest_qualification = Column(String)
    subjects_to_teach = Column(String)
    hourly_rate = Column(Integer, default=150)
    cv_url = Column(String)
    sace_verified = Column(Boolean, default=False)
    saps_cleared = Column(Boolean, default=False)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)

class CourseModule(Base):
    __tablename__ = "course_modules"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
    curriculum_board = Column(String) # CAPS, IEB, NATED, University Syllabus
    academic_level = Column(String) # Primary, Secondary, TVET, University
    grade_level = Column(String) # e.g., Grade 12, N4, 2nd Year
    enrollment_count = Column(Integer, default=0)
    syllabus_covered = Column(Integer, default=0)
    is_published = Column(Boolean, default=False)

class LearnerAssessment(Base):
    __tablename__ = "learner_assessments"
    id = Column(Integer, primary_key=True, index=True)
    learner_email = Column(String)
    subject = Column(String)
    term = Column(String)
    mark_percentage = Column(Integer)
    level = Column(String)
    date_recorded = Column(DateTime, default=datetime.utcnow)

class Invoice(Base):
    __tablename__ = "invoices"
    id = Column(Integer, primary_key=True, index=True)
    invoice_number = Column(String, unique=True)
    family_name = Column(String)
    amount = Column(Float)
    status = Column(String, default="Due") # Due, Paid, Overdue
    due_date = Column(DateTime)
    description = Column(String)

class LessonSession(Base):
    __tablename__ = "lesson_sessions"
    id = Column(Integer, primary_key=True, index=True)
    tutor_email = Column(String)
    student_email = Column(String)
    subject = Column(String)
    academic_level = Column(String) # To group sessions
    date_time = Column(DateTime)
    status = Column(String, default="Upcoming") # Live, Upcoming, Completed
    meeting_link = Column(String, nullable=True)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String)
    amount = Column(Float)
    type = Column(String) # tuition, resource_sale, tutor_payout
    status = Column(String, default="cleared") 
    created_at = Column(DateTime, default=datetime.utcnow)

class Resource(Base):
    __tablename__ = "resources"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String)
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
    email = Column(String)
    subject = Column(String)
    message = Column(String)
    status = Column(String, default="Open") # Open, Replied
    created_at = Column(DateTime, default=datetime.utcnow)

class SystemSetting(Base):
    __tablename__ = "system_settings"
    id = Column(Integer, primary_key=True, index=True)
    active_term = Column(String, default="Term 4 • 2026")
    base_subject_fee = Column(Integer, default=950)
    currency = Column(String, default="ZAR")
    require_sace = Column(Boolean, default=True)
    automated_reminders = Column(Boolean, default=True)
    include_vat = Column(Boolean, default=True)