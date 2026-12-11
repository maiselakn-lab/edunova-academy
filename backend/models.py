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
    role = Column(String)
    first_name = Column(String)
    last_name = Column(String)
    link_code = Column(String, unique=True, nullable=True)
    is_active = Column(Boolean, default=True)
    status = Column(String, default="active") # active, pending, suspended
    school = relationship("School")

# --- PARENT-CHILD LINK ---
class ParentChildLink(Base):
    __tablename__ = "parent_child_links"
    id = Column(Integer, primary_key=True, index=True)
    parent_id = Column(Integer, ForeignKey("users.id"))
    learner_id = Column(Integer, ForeignKey("users.id"))
    parent = relationship("User", foreign_keys=[parent_id])
    learner = relationship("User", foreign_keys=[learner_id])

# --- TUTOR APPLICATIONS ---
class TutorApplication(Base):
    __tablename__ = "tutor_applications"
    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String)
    email = Column(String, unique=True, index=True)
    phone = Column(String)
    highest_qualification = Column(String)
    subjects_to_teach = Column(String)
    cv_url = Column(String)
    status = Column(String, default="pending") # pending, approved, rejected
    created_at = Column(DateTime, default=datetime.utcnow)

# --- LESSON SESSIONS ---
class LessonSession(Base):
    __tablename__ = "lesson_sessions"
    id = Column(Integer, primary_key=True, index=True)
    tutor_email = Column(String)
    student_email = Column(String)
    subject = Column(String)
    date_time = Column(DateTime)
    duration_minutes = Column(Integer, default=60)
    status = Column(String, default="scheduled") # scheduled, completed, cancelled
    meeting_link = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

# --- FINANCE & TRANSACTIONS ---
class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(Integer, primary_key=True, index=True)
    user_email = Column(String)
    amount = Column(Float)
    type = Column(String) # tuition, resource_sale, tutor_payout
    status = Column(String, default="pending") # pending, cleared, failed
    reference = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

# --- LESSON REPORTS ---
class LessonReport(Base):
    __tablename__ = "lesson_reports"
    id = Column(Integer, primary_key=True, index=True)
    tutor_id = Column(Integer, ForeignKey("users.id"))
    student_name = Column(String)
    subject = Column(String)
    topic_covered = Column(String)
    student_performance = Column(String)
    homework_assigned = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    tutor = relationship("User")

# --- PAYOUTS ---
class Payout(Base):
    __tablename__ = "payouts"
    id = Column(Integer, primary_key=True, index=True)
    tutor_id = Column(Integer, ForeignKey("users.id"))
    amount = Column(Integer)
    status = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    tutor = relationship("User")

# --- COMMUNITY POSTS ---
class CommunityPost(Base):
    __tablename__ = "community_posts"
    id = Column(Integer, primary_key=True, index=True)
    author_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String, index=True)
    content = Column(String)
    category = Column(String)
    post_type = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    author = relationship("User")

# --- JOB APPLICATIONS ---
class JobApplication(Base):
    __tablename__ = "job_applications"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String)
    role = Column(String)
    details = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

# --- NEWS ARTICLES ---
class NewsArticle(Base):
    __tablename__ = "news_articles"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(String)
    category = Column(String)
    image_url = Column(String)
    author = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

# --- COURSES & ENROLMENTS ---
class Course(Base):
    __tablename__ = "courses"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String)
    faculty = Column(String)
    price = Column(Integer)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Enrolment(Base):
    __tablename__ = "enrolments"
    id = Column(Integer, primary_key=True, index=True)
    student_id = Column(Integer, ForeignKey("users.id"))
    course_id = Column(Integer, ForeignKey("courses.id"))
    status = Column(String, default="active")
    enrolled_at = Column(DateTime, default=datetime.utcnow)
    student = relationship("User")
    course = relationship("Course")

# --- RESOURCES ---
class Resource(Base):
    __tablename__ = "resources"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    description = Column(String, nullable=True)
    subject = Column(String, index=True)
    grade = Column(String, index=True)
    category = Column(String)
    file_url = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

# --- TUTORING & SCHOOL ENQUIRIES ---
class TutoringEnquiry(Base):
    __tablename__ = "tutoring_enquiries"
    id = Column(Integer, primary_key=True, index=True)
    parent_name = Column(String)
    email = Column(String)
    phone = Column(String)
    num_learners = Column(Integer)
    curriculum = Column(String)
    lesson_type = Column(String)
    details = Column(String)
    status = Column(String, default="pending")
    created_at = Column(DateTime, default=datetime.utcnow)

class SchoolEnquiry(Base):
    __tablename__ = "school_enquiries"
    id = Column(Integer, primary_key=True, index=True)
    school_name = Column(String)
    contact_name = Column(String)
    email = Column(String)
    phone = Column(String)
    grades = Column(String)
    learner_count = Column(String)
    curriculum = Column(String)
    requirements = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)