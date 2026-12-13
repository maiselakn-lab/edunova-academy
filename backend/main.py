import os
import secrets
import random 
from datetime import datetime, timedelta
from typing import Optional

from fastapi import FastAPI, Depends, HTTPException, status, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.orm import Session
from sqlalchemy import func, desc

import models
from database import engine, SessionLocal

# --- HARDCODED CONFIGURATION (NO ENV VARS REQUIRED) ---
APP_ENV = "production"
SECRET_KEY = "edunova-prod-secret-2026-Xk9mP4vQ8rT2wY6nB3jL5sA7cD1fG0hZ"
ALGORITHM = "HS256"
ACCESS_TOKEN_MINUTES = 60 * 24 * 7
FRONTEND_ORIGINS = ["https://edunova-academy-rho.vercel.app", "http://localhost:3000"]

models.Base.metadata.create_all(bind=engine)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/login")

app = FastAPI(title="Think EduNova Academy — Super Admin & Portal API", version="2.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=FRONTEND_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def audit(db: Session, actor, action: str, entity_type: str = None,
          entity_id: str = None, details: str = None, request: Request = None):
    entry = models.AuditLog(
        actor_user_id=actor.id,
        actor_email=actor.email,
        action=action,
        entity_type=entity_type,
        entity_id=str(entity_id) if entity_id is not None else None,
        details=details,
        ip_address=request.client.host if request and request.client else None,
    )
    db.add(entry)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    err = HTTPException(status_code=401, detail="Invalid or expired authentication session",
                        headers={"WWW-Authenticate": "Bearer"})
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        token_role = payload.get("role")
        if not email:
            raise err
    except JWTError:
        raise err
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not user.is_active or user.status != "active":
        raise err
    if token_role != user.role:
        raise err
    return user

def require_roles(*roles):
    def dependency(user: models.User = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="You do not have permission to perform this action.")
        return user
    return dependency

# ---------- Schemas ----------

class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    role: Optional[str] = None

class UserCreate(BaseModel):
    first_name: str
    last_name: str
    email: EmailStr
    password: str
    role: str
    school_id: Optional[int] = None
    school: Optional[str] = None          # For learners
    institution: Optional[str] = None     # For students
    specialization: Optional[str] = None  # For tutors

class UserStatusUpdate(BaseModel):
    is_active: bool
    reason: str = Field(min_length=3, max_length=500)

class LinkFamilyRequest(BaseModel):
    parent_email: EmailStr
    learner_email: EmailStr

class CourseCreate(BaseModel):
    title: str
    board: str
    level: str
    grade: str

class SessionCreate(BaseModel):
    title: str
    tutor_id: EmailStr
    student_email: Optional[EmailStr] = None
    date: str
    time: str
    meeting_link: Optional[str] = None

class ResourceCreate(BaseModel):
    title: str
    type: str = "PDF"
    file_url: str
    subject: Optional[str] = None
    academic_level: Optional[str] = None
    grade: Optional[str] = None

class InvoiceCreate(BaseModel):
    family: str
    amount: float = Field(gt=0)
    desc: str

class TutorVerification(BaseModel):
    sace_verified: bool
    saps_cleared: bool

class EnquiryUpdate(BaseModel):
    status: str

class PromptUpdate(BaseModel):
    system_prompt: str = Field(min_length=10, max_length=20000)

class SettingsUpdate(BaseModel):
    active_term: str
    commission_split: int = Field(ge=0, le=100)
    popia_consent_required: bool
    maintenance_mode: bool
    allow_registrations: bool

class LearnerProfileUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    id_number: Optional[str] = None
    address: Optional[str] = None
    school: Optional[str] = None
    location: Optional[str] = None
    curriculum: Optional[str] = None
    grade: Optional[str] = None
    home_language: Optional[str] = None
    fal_language: Optional[str] = None
    selected_subjects: Optional[str] = None
    weak_modules: Optional[str] = None
    faculty: Optional[str] = None
    qualification: Optional[str] = None
    nqf_level: Optional[str] = None

# ---------- Health & Auth ----------
# ---------- Health & Auth ----------
@app.get("/api/health")
def health():
    return {"status": "ok", "service": "edunova-api", "environment": APP_ENV}

@app.post("/api/login")
def login(payload: LoginRequest, request: Request, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(func.lower(models.User.email) == payload.email.lower()).first()
    if not user or not pwd_context.verify(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if not user.is_active or user.status != "active":
        raise HTTPException(status_code=403, detail="This account is inactive.")
    if payload.role and payload.role != user.role:
        raise HTTPException(status_code=403, detail="Wrong portal for this role.")

    expires = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_MINUTES)
    token = jwt.encode({"sub": user.email, "role": user.role, "exp": expires}, SECRET_KEY, algorithm=ALGORITHM)
    audit(db, user, "login", "user", user.id, "Successful login", request)
    db.commit()
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user.id, "email": user.email,
            "first_name": user.first_name, "last_name": user.last_name,
            "role": user.role,
        },
    }

@app.post("/api/signup")
def signup(user: UserCreate, db: Session = Depends(get_db)):
    # 1. Check if email already exists
    db_user = db.query(models.User).filter(func.lower(models.User.email) == user.email.lower()).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")

    # 2. Hash the password
    hashed_pw = pwd_context.hash(user.password)

    # 3. Generate link code and student number
    link_code = None
    student_number = None
    
    if user.role == "learner":
        link_code = f"LNK-{random.randint(1000, 9999)}"
        while db.query(models.User).filter(models.User.link_code == link_code).first():
            link_code = f"LNK-{random.randint(1000, 9999)}"
            
    if user.role in ["learner", "student"]:
        student_number = f"EDN-{datetime.utcnow().year}-{secrets.token_hex(3).upper()}"
        while db.query(models.User).filter(models.User.student_number == student_number).first():
            student_number = f"EDN-{datetime.utcnow().year}-{secrets.token_hex(3).upper()}"

    # 4. Create the user with the new fields
    new_user = models.User(
        first_name=user.first_name,
        last_name=user.last_name,
        email=user.email.lower(),
        hashed_password=hashed_pw,
        role=user.role,
        school_id=user.school_id,
        school=user.school,             # For learners
        institution=user.institution,   # For students
        subjects=user.specialization,   # For tutors
        link_code=link_code,
        student_number=student_number
    )
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    return {
        "message": "User created successfully",
        "user": new_user.email,
        "link_code": link_code,
        "student_number": student_number
    }

@app.get("/api/me")
def me(user: models.User = Depends(get_current_user)):
    return {"id": user.id, "email": user.email, "first_name": user.first_name,
            "last_name": user.last_name, "role": user.role}
# ---------- Helpers ----------
def settings_dict(s):
    return {
        "active_term": s.active_term, "base_subject_fee": s.base_subject_fee,
        "currency": s.currency, "require_sace": s.require_sace,
        "automated_reminders": s.automated_reminders, "include_vat": s.include_vat,
        "commission_split": getattr(s, "commission_split", 80),
        "popia_consent_required": getattr(s, "popia_consent_required", True),
        "maintenance_mode": getattr(s, "maintenance_mode", False),
        "allow_registrations": getattr(s, "allow_registrations", True),
    }

def audit_dict(a):
    return {"id": a.id, "timestamp": a.created_at.isoformat() + "Z" if a.created_at else None,
            "actor": a.actor_email, "action": a.action, "entity_type": a.entity_type,
            "entity_id": a.entity_id, "details": a.details, "ip_address": a.ip_address}

def user_dict(u):
    return {"id": u.id, "email": u.email, "first_name": u.first_name, "last_name": u.last_name,
            "role": u.role, "is_active": u.is_active, "status": u.status,
            "academic_level": u.academic_level, "grade_level": u.grade_level,
            "qualification": getattr(u, "qualification", None),
            "nqf_level": getattr(u, "nqf_level", None),
            "subjects": u.subjects, "hourly_rate": u.hourly_rate,
            "sace_verified": u.sace_verified, "saps_cleared": u.saps_cleared}

# ---------- Learner Dashboard & Profile ----------
@app.get("/api/learner/dashboard")
def get_learner_dashboard(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role not in ["learner", "student"]:
        raise HTTPException(status_code=403, detail="Learner access only")
    
    if not getattr(user, "student_number", None):
        user.student_number = f"EDN-{datetime.utcnow().year}-{secrets.token_hex(3).upper()}"
        db.commit()
        db.refresh(user)

    upcoming = db.query(models.LessonSession).filter(
        models.LessonSession.student_email == user.email,
        models.LessonSession.date_time >= datetime.utcnow()
    ).order_by(models.LessonSession.date_time.asc()).first()

    return {
        "learner_name": f"{user.first_name} {user.last_name}",
        "grade": user.grade_level or "N/A",
        "attendance_streak": 0,
        "reward_points": 0,
        "link_code": user.student_number or getattr(user, "link_code", None),
        "homework_due": [],
        "today_class": {
            "subject": upcoming.subject if upcoming else "No Class",
            "time": upcoming.date_time.strftime("%H:%M") if upcoming else "N/A",
            "tutor": upcoming.tutor_email if upcoming else "N/A"
        }
    }

@app.get("/api/learner/profile")
def get_learner_profile(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role not in ["learner", "student"]:
        raise HTTPException(status_code=403, detail="Learner access only")
    if not getattr(user, "student_number", None):
        user.student_number = f"EDN-{datetime.utcnow().year}-{secrets.token_hex(3).upper()}"
        db.commit()
        db.refresh(user)
    return {
        "id": user.id, "email": user.email, "first_name": user.first_name,
        "last_name": user.last_name, "student_number": user.student_number,
        "id_number": getattr(user, "id_number", None),
        "address": getattr(user, "address", None),
        "school": getattr(user, "school", None),
        "location": getattr(user, "location", None),
        "curriculum": getattr(user, "curriculum", "CAPS"),
        "grade": user.grade_level,
        "home_language": getattr(user, "home_language", "isiZulu"),
        "fal_language": getattr(user, "fal_language", "English"),
        "selected_subjects": getattr(user, "selected_subjects", ""),
        "weak_modules": getattr(user, "weak_modules", ""),
        "faculty": getattr(user, "faculty", None),
        "qualification": getattr(user, "qualification", None),
        "nqf_level": getattr(user, "nqf_level", None),
    }

@app.patch("/api/learner/profile")
def update_learner_profile(payload: LearnerProfileUpdate, user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role not in ["learner", "student"]:
        raise HTTPException(status_code=403, detail="Learner access only")
    for field in [
        "first_name", "last_name", "id_number", "address", "school",
        "location", "curriculum", "home_language", "fal_language",
        "selected_subjects", "weak_modules", "faculty", "qualification", "nqf_level"
    ]:
        val = getattr(payload, field)
        if val is not None and hasattr(user, field):
            setattr(user, field, val)
    if payload.grade is not None:
        user.grade_level = payload.grade
    if not getattr(user, "student_number", None):
        user.student_number = f"EDN-{datetime.utcnow().year}-{secrets.token_hex(3).upper()}"
    db.commit()
    return {"message": "Profile saved", "student_number": user.student_number}
# ---------- Parent Dashboard ----------
@app.get("/api/parent/dashboard")
def get_parent_dashboard(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role != "parent":
        raise HTTPException(status_code=403, detail="Parent access only")

    links = db.query(models.ParentChildLink).filter(models.ParentChildLink.parent_id == user.id).all()
    children = []
    total_balance = 0

    for link in links:
        learner = link.learner
        if learner:
            children.append({
                "id": learner.id,
                "name": learner.first_name,
                "surname": learner.last_name,
                "email": learner.email,
                "grade": learner.grade_level or "N/A",
                "school": learner.school or "N/A",
                "average": "N/A",
                "attendance": "N/A",
            })

    return {
        "parent_name": f"{user.first_name} {user.last_name}",
        "children": children,
        "outstanding_balance": f"R {total_balance:,.2f}",
    }

# ---------- Tutor Dashboard ----------
@app.get("/api/tutor/dashboard")
def get_tutor_dashboard(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role != "tutor":
        raise HTTPException(status_code=403, detail="Tutor access only")

    my_reports = db.query(models.LessonReport).filter(models.LessonReport.tutor_id == user.id).all()
    total_lessons = len(my_reports)
    total_earnings = total_lessons * 150

    upcoming = db.query(models.LessonSession).filter(
        models.LessonSession.tutor_email == user.email,
        models.LessonSession.date_time >= datetime.utcnow()
    ).order_by(models.LessonSession.date_time.asc()).limit(5).all()

    return {
        "tutor_name": f"{user.first_name} {user.last_name}",
        "pending_earnings": f"R {total_earnings:,.2f}",
        "completed_lessons": total_lessons,
        "active_students": 0,
        "rating": "N/A",
        "upcoming_lessons": [
            {
                "id": s.id,
                "student_name": s.student_email or "N/A",
                "subject": s.subject,
                "time": s.date_time.strftime("%H:%M") if s.date_time else "N/A",
                "status": "ready",
            } for s in upcoming
        ],
        "recent_reports": [
            {
                "id": r.id,
                "student_name": r.student_name,
                "subject": r.subject,
                "topic_covered": r.topic_covered,
                "student_performance": r.student_performance,
                "created_at": r.created_at.strftime("%Y-%m-%d") if r.created_at else "N/A",
            } for r in my_reports[:10]
        ],
    }

@app.get("/api/tutor/students")
def get_tutor_students(user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role != "tutor":
        raise HTTPException(status_code=403, detail="Tutor access only")
    return []

# ---------- Super Admin Overview ----------

@app.get("/api/super-admin/overview")
def super_admin_overview(user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    total_users = db.query(models.User).count()
    active_users = db.query(models.User).filter(models.User.is_active.is_(True), models.User.status == "active").count()
    parents = db.query(models.User).filter(models.User.role == "parent").count()
    learners = db.query(models.User).filter(models.User.role.in_(["learner", "student"])).count()
    tutors = db.query(models.User).filter(models.User.role == "tutor").count()
    admins = db.query(models.User).filter(models.User.role.in_(["admin", "super_admin"])).count()
    paid = db.query(func.coalesce(func.sum(models.Invoice.amount), 0)).filter(models.Invoice.status == "Paid").scalar()
    due = db.query(func.coalesce(func.sum(models.Invoice.amount), 0)).filter(models.Invoice.status != "Paid").scalar()
    open_enquiries = db.query(models.TutoringEnquiry).filter(models.TutoringEnquiry.status == "Open").count()
    pending_applications = db.query(models.TutorApplication).filter(models.TutorApplication.status == "pending").count()
    courses = db.query(models.CourseModule).count()
    sessions = db.query(models.LessonSession).count()
    upcoming_sessions = db.query(models.LessonSession).filter(models.LessonSession.status == "Upcoming").count()
    assessments = db.query(models.LearnerAssessment).count()
    recent = db.query(models.AuditLog).order_by(desc(models.AuditLog.created_at)).limit(12).all()
    
    settings = db.query(models.SystemSetting).first()
    if settings is None:
        settings = models.SystemSetting()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    
    return {
        "kpis": {
            "total_users": total_users, "active_users": active_users,
            "parents": parents, "learners": learners, "tutors": tutors,
            "administrators": admins,
            "collected_revenue": float(paid or 0),
            "outstanding_revenue": float(due or 0),
            "open_enquiries": open_enquiries,
            "pending_tutor_applications": pending_applications,
            "courses": courses, "sessions": sessions,
            "upcoming_sessions": upcoming_sessions, "assessments": assessments,
        },
        "settings": settings_dict(settings),
        "recent_activity": [audit_dict(x) for x in recent],
        "environment": APP_ENV,
        "generated_at": datetime.utcnow().isoformat() + "Z",
    }

# ---------- Users ----------

@app.get("/api/super-admin/users")
def list_users(q: Optional[str] = None, role: Optional[str] = None, page: int = 1,
               page_size: int = 25, user: models.User = Depends(require_roles("super_admin", "admin")),
               db: Session = Depends(get_db)):
    page = max(1, page)
    page_size = min(max(1, page_size), 100)
    query = db.query(models.User)
    if q:
        term = f"%{q.strip()}%"
        query = query.filter((models.User.email.ilike(term)) | (models.User.first_name.ilike(term)) | (models.User.last_name.ilike(term)))
    if role:
        query = query.filter(models.User.role == role)
    total = query.count()
    rows = query.order_by(models.User.id.desc()).offset((page - 1) * page_size).limit(page_size).all()
    return {"items": [user_dict(x) for x in rows], "total": total, "page": page, "page_size": page_size}

@app.post("/api/super-admin/users")
def create_user(payload: UserCreate, request: Request,
                user: models.User = Depends(require_roles("super_admin")), db: Session = Depends(get_db)):
    allowed = {"admin", "academic_manager", "finance_manager", "tutor_manager", "support_agent", "tutor", "parent", "learner", "student"}
    if payload.role not in allowed:
        raise HTTPException(status_code=400, detail="Unsupported role.")
    email = payload.email.lower()
    if db.query(models.User).filter(func.lower(models.User.email) == email).first():
        raise HTTPException(status_code=409, detail="Email already exists.")
        
    user_kwargs = {
        "email": email,
        "first_name": payload.first_name.strip(),
        "last_name": payload.last_name.strip(),
        "role": payload.role,
        "hashed_password": pwd_context.hash(payload.password),
        "grade_level": payload.grade,
        "academic_level": payload.faculty,
        "student_number": f"EDN-{datetime.utcnow().year}-{secrets.token_hex(3).upper()}" if payload.role in ("learner", "student") else None
    }
    if hasattr(models.User, "qualification"):
        user_kwargs["qualification"] = payload.qualification
    if hasattr(models.User, "nqf_level"):
        user_kwargs["nqf_level"] = payload.nqf_level
        
    new_user = models.User(**user_kwargs)
    db.add(new_user)
    db.flush()
    audit(db, user, "user_created", "user", new_user.id, f"Created {payload.role}", request)
    db.commit()
    return {"message": "User created", "user": user_dict(new_user)}

@app.patch("/api/super-admin/users/{user_id}/status")
def update_user_status(user_id: int, payload: UserStatusUpdate, request: Request,
                       user: models.User = Depends(require_roles("super_admin")), db: Session = Depends(get_db)):
    target = db.query(models.User).filter(models.User.id == user_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.id == user.id:
        raise HTTPException(status_code=400, detail="You cannot deactivate your own account.")
    target.is_active = payload.is_active
    target.status = "active" if payload.is_active else "suspended"
    audit(db, user, "user_status_changed", "user", target.id, payload.reason, request)
    db.commit()
    return {"message": "Status updated", "user": user_dict(target)}

@app.post("/api/super-admin/link-family")
def link_family(payload: LinkFamilyRequest, request: Request,
                user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    parent = db.query(models.User).filter(func.lower(models.User.email) == payload.parent_email.lower(), models.User.role == "parent").first()
    learner = db.query(models.User).filter(func.lower(models.User.email) == payload.learner_email.lower(), models.User.role.in_(["learner", "student"])).first()
    if not parent or not learner:
        raise HTTPException(status_code=404, detail="Parent or learner not found.")
    if db.query(models.ParentChildLink).filter_by(parent_id=parent.id, learner_id=learner.id).first():
        raise HTTPException(status_code=409, detail="Already linked.")
    db.add(models.ParentChildLink(parent_id=parent.id, learner_id=learner.id))
    audit(db, user, "family_link_created", "parent_child_link", f"{parent.id}:{learner.id}", None, request)
    db.commit()
    return {"message": "Linked successfully"}

# ---------- Courses ----------

@app.get("/api/super-admin/courses")
def list_courses(user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    rows = db.query(models.CourseModule).order_by(models.CourseModule.id.desc()).all()
    return [{"id": x.id, "title": x.title, "board": x.curriculum_board, "level": x.academic_level,
             "grade": x.grade_level, "enrolled": x.enrollment_count,
             "syllabus_covered": x.syllabus_covered, "published": x.is_published} for x in rows]

@app.post("/api/super-admin/courses")
def create_course(payload: CourseCreate, request: Request,
                  user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    row = models.CourseModule(title=payload.title, curriculum_board=payload.board,
                              academic_level=payload.level, grade_level=payload.grade)
    db.add(row)
    db.flush()
    audit(db, user, "course_created", "course", row.id, row.title, request)
    db.commit()
    return {"message": "Course created", "id": row.id}

@app.delete("/api/super-admin/courses/{course_id}")
def delete_course(course_id: int, request: Request,
                  user: models.User = Depends(require_roles("super_admin")), db: Session = Depends(get_db)):
    row = db.query(models.CourseModule).filter(models.CourseModule.id == course_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Course not found")
    title = row.title
    db.delete(row)
    audit(db, user, "course_deleted", "course", course_id, title, request)
    db.commit()
    return {"message": "Course deleted"}

# ---------- Operations ----------

@app.get("/api/super-admin/operations")
def operations_data(user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    sessions = db.query(models.LessonSession).order_by(desc(models.LessonSession.date_time)).limit(100).all()
    enquiries = db.query(models.TutoringEnquiry).order_by(desc(models.TutoringEnquiry.created_at)).limit(100).all()
    assessments = db.query(models.LearnerAssessment).order_by(desc(models.LearnerAssessment.date_recorded)).limit(100).all()
    applications = db.query(models.TutorApplication).order_by(desc(models.TutorApplication.created_at)).limit(100).all()
    
    try:
        resources = db.query(models.Resource).order_by(desc(models.Resource.created_at)).limit(100).all()
        resources_data = [{"id": r.id, "title": r.title, "type": r.file_type, "url": r.file_url} for r in resources]
    except Exception:
        db.rollback()
        resources_data = []
    
    return {
        "sessions": [{"id": s.id, "subject": s.subject, "tutor_email": s.tutor_email,
                      "student_email": s.student_email,
                      "date_time": s.date_time.isoformat() if s.date_time else None,
                      "status": s.status} for s in sessions],
        "enquiries": [{"id": e.id, "name": e.parent_name, "email": e.email,
                       "subject": e.subject, "status": e.status,
                       "created_at": e.created_at.isoformat() if e.created_at else None} for e in enquiries],
        "resources": resources_data,
        "assessments": [{"id": a.id, "learner": a.learner_email, "subject": a.subject,
                         "term": a.term, "mark": a.mark_percentage, "level": a.level} for a in assessments],
        "tutor_applications": [{"id": a.id, "name": a.full_name, "email": a.email,
                                "qualification": a.highest_qualification, "subjects": a.subjects_to_teach,
                                "status": a.status,
                                "created_at": a.created_at.isoformat() if a.created_at else None} for a in applications],
    }

@app.post("/api/super-admin/sessions")
def create_session(payload: SessionCreate, request: Request,
                   user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    tutor = db.query(models.User).filter(models.User.email == payload.tutor_id.lower(), models.User.role == "tutor").first()
    if not tutor:
        raise HTTPException(status_code=404, detail="Tutor not found.")
    try:
        when = datetime.strptime(f"{payload.date} {payload.time}", "%Y-%m-%d %H:%M")
    except ValueError:
        raise HTTPException(status_code=422, detail="Date/time must use YYYY-MM-DD and HH:MM.")
    row = models.LessonSession(subject=payload.title, tutor_email=tutor.email,
                               student_email=payload.student_email, date_time=when,
                               meeting_link=payload.meeting_link, status="Upcoming")
    db.add(row)
    db.flush()
    audit(db, user, "lesson_session_created", "lesson_session", row.id, payload.title, request)
    db.commit()
    return {"message": "Session scheduled", "id": row.id}

@app.post("/api/super-admin/resources")
def create_resource(payload: ResourceCreate, request: Request,
                    user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    row = models.Resource(title=payload.title, file_url=payload.file_url, file_type=payload.type,
                          subject=payload.subject, grade=payload.grade)
    if hasattr(models.Resource, "academic_level"):
        row.academic_level = payload.academic_level
    db.add(row)
    db.flush()
    audit(db, user, "resource_created", "resource", row.id, row.title, request)
    db.commit()
    return {"message": "Resource created", "id": row.id}

@app.patch("/api/super-admin/tutors/{tutor_id}/verification")
def verify_tutor(tutor_id: int, payload: TutorVerification, request: Request,
                 user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    tutor = db.query(models.User).filter(models.User.id == tutor_id, models.User.role == "tutor").first()
    if not tutor:
        raise HTTPException(status_code=404, detail="Tutor not found")
    tutor.sace_verified = payload.sace_verified
    tutor.saps_cleared = payload.saps_cleared
    audit(db, user, "tutor_verification_updated", "user", tutor.id,
          f"SACE={payload.sace_verified}; SAPS={payload.saps_cleared}", request)
    db.commit()
    return {"message": "Verification updated", "user": user_dict(tutor)}

@app.patch("/api/super-admin/enquiries/{enquiry_id}")
def update_enquiry(enquiry_id: int, payload: EnquiryUpdate, request: Request,
                   user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    if payload.status not in {"Open", "In Progress", "Replied", "Closed"}:
        raise HTTPException(status_code=422, detail="Invalid status.")
    row = db.query(models.TutoringEnquiry).filter(models.TutoringEnquiry.id == enquiry_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Enquiry not found.")
    row.status = payload.status
    audit(db, user, "enquiry_status_changed", "enquiry", row.id, payload.status, request)
    db.commit()
    return {"message": "Enquiry updated"}

# ---------- Finance ----------

@app.get("/api/super-admin/finance")
def finance_data(user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    invoices = db.query(models.Invoice).order_by(desc(models.Invoice.id)).limit(200).all()
    transactions = db.query(models.Transaction).order_by(desc(models.Transaction.created_at)).limit(200).all()
    return {
        "summary": {
            "paid": float(db.query(func.coalesce(func.sum(models.Invoice.amount), 0)).filter(models.Invoice.status == "Paid").scalar() or 0),
            "unpaid": float(db.query(func.coalesce(func.sum(models.Invoice.amount), 0)).filter(models.Invoice.status != "Paid").scalar() or 0),
            "invoice_count": db.query(models.Invoice).count(),
            "transaction_count": db.query(models.Transaction).count(),
        },
        "invoices": [{"id": i.id, "number": i.invoice_number, "family": i.family_name,
                      "amount": i.amount, "status": i.status,
                      "due_date": i.due_date.isoformat() if i.due_date else None,
                      "description": i.description} for i in invoices],
        "transactions": [{"id": t.id, "user_email": t.user_email, "amount": t.amount,
                           "type": t.type, "status": t.status,
                           "created_at": t.created_at.isoformat() if t.created_at else None} for t in transactions],
    }

@app.post("/api/super-admin/invoices")
def create_invoice(payload: InvoiceCreate, request: Request,
                   user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    invoice_no = f"EDN-{datetime.utcnow():%Y%m%d}-{secrets.token_hex(3).upper()}"
    row = models.Invoice(invoice_number=invoice_no, family_name=payload.family,
                         amount=payload.amount, description=payload.desc,
                         status="Due", due_date=datetime.utcnow() + timedelta(days=30))
    db.add(row)
    db.flush()
    audit(db, user, "invoice_created", "invoice", row.id, invoice_no, request)
    db.commit()
    return {"message": "Invoice created", "invoice_number": invoice_no, "id": row.id}

@app.post("/api/super-admin/invoices/{invoice_id}/mark-paid")
def mark_invoice_paid(invoice_id: int, request: Request,
                      user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    row = db.query(models.Invoice).filter(models.Invoice.id == invoice_id).first()
    if not row:
        raise HTTPException(status_code=404, detail="Invoice not found.")
    row.status = "Paid"
    audit(db, user, "invoice_marked_paid", "invoice", row.id, None, request)
    db.commit()
    return {"message": "Invoice marked as Paid"}

# ---------- AcadAI ----------

@app.get("/api/super-admin/ai")
def get_ai_config(user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    config = db.query(models.AcadAIConfig).first()
    if not config:
        config = models.AcadAIConfig()
        db.add(config)
        db.commit()
        db.refresh(config)
    return {"system_prompt": config.system_prompt, "updated_by": config.updated_by,
            "updated_at": config.updated_at.isoformat() if config.updated_at else None}

@app.put("/api/super-admin/ai/prompt")
def update_ai_prompt(payload: PromptUpdate, request: Request,
                     user: models.User = Depends(require_roles("super_admin")), db: Session = Depends(get_db)):
    config = db.query(models.AcadAIConfig).first()
    if not config:
        config = models.AcadAIConfig()
        db.add(config)
    config.system_prompt = payload.system_prompt
    config.updated_by = user.email
    audit(db, user, "acadai_prompt_updated", "acadai_config", config.id, "Prompt changed", request)
    db.commit()
    return {"message": "AcadAI prompt saved"}

# ---------- Settings ----------

@app.get("/api/super-admin/settings")
def get_settings(user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    settings = db.query(models.SystemSetting).first()
    if not settings:
        settings = models.SystemSetting()
        db.add(settings)
        db.commit()
        db.refresh(settings)
    return settings_dict(settings)

@app.put("/api/super-admin/settings")
def update_settings(payload: SettingsUpdate, request: Request,
                    user: models.User = Depends(require_roles("super_admin")), db: Session = Depends(get_db)):
    settings = db.query(models.SystemSetting).first()
    if not settings:
        settings = models.SystemSetting()
        db.add(settings)
    settings.active_term = payload.active_term
    settings.commission_split = payload.commission_split
    settings.popia_consent_required = payload.popia_consent_required
    settings.maintenance_mode = payload.maintenance_mode
    settings.allow_registrations = payload.allow_registrations
    audit(db, user, "platform_settings_updated", "system_settings", settings.id, "Settings updated", request)
    db.commit()
    return {"message": "Settings saved", "settings": settings_dict(settings)}

# ---------- Audit ----------

@app.get("/api/super-admin/audit-logs")
def get_audit_logs(page: int = 1, page_size: int = 50,
                   user: models.User = Depends(require_roles("super_admin", "admin")),
                   db: Session = Depends(get_db)):
    page = max(1, page)
    page_size = min(max(1, page_size), 200)
    query = db.query(models.AuditLog)
    total = query.count()
    rows = query.order_by(desc(models.AuditLog.created_at)).offset((page - 1) * page_size).limit(page_size).all()
    return {"items": [audit_dict(x) for x in rows], "total": total, "page": page, "page_size": page_size}

# ---------- Legacy Admin Dashboard (for /portal/admin) ----------

@app.get("/api/admin/dashboard-data")
def legacy_dashboard(user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    overview = super_admin_overview(user=user, db=db)
    ops = operations_data(user=user, db=db)
    finance = finance_data(user=user, db=db)
    users = list_users(page=1, page_size=100, user=user, db=db)
    return {
        "kpis": overview["kpis"],
        "invoices": finance["invoices"],
        "users": {
            "parents": [u for u in users["items"] if u["role"] == "parent"],
            "learners": [u for u in users["items"] if u["role"] in ("learner", "student")],
            "tutors": [u for u in users["items"] if u["role"] == "tutor"],
            "staff": [u for u in users["items"] if u["role"] in ("admin", "super_admin", "academic_manager")],
        },
        "sessions": ops["sessions"],
        "courses": [c for c in list_courses(user=user, db=db)],
        "assessments": ops["assessments"],
        "resources": ops["resources"],
        "enquiries": ops["enquiries"],
        "settings": overview["settings"],
        "traffic": {"online_now": 0, "daily_visits": 0, "top_page": "/", "active_users": [], "recent_visitors": []},
        "ai_logs": {"tokens_used": 0, "cost_zar": 0, "system_prompt": "", "flagged_chats": []},
        "research_desk": [],
        "payouts": [],
        "audit_logs": overview["recent_activity"],
    }

@app.post("/api/admin/users")
def legacy_create_user(payload: UserCreate, request: Request,
                        user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return create_user(payload=payload, request=request, user=user, db=db)

@app.post("/api/admin/link-family")
def legacy_link_family(payload: LinkFamilyRequest, request: Request,
                        user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return link_family(payload=payload, request=request, user=user, db=db)

@app.post("/api/admin/courses")
def legacy_create_course(payload: CourseCreate, request: Request,
                          user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return create_course(payload=payload, request=request, user=user, db=db)

@app.post("/api/admin/sessions")
def legacy_create_session(payload: SessionCreate, request: Request,
                           user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return create_session(payload=payload, request=request, user=user, db=db)

@app.post("/api/admin/resources")
def legacy_create_resource(payload: ResourceCreate, request: Request,
                            user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return create_resource(payload=payload, request=request, user=user, db=db)

@app.post("/api/admin/invoices")
def legacy_create_invoice(payload: InvoiceCreate, request: Request,
                           user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return create_invoice(payload=payload, request=request, user=user, db=db)

@app.post("/api/admin/invoices/{invoice_id}/mark-paid")
def legacy_mark_paid(invoice_id: int, request: Request,
                     user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return mark_invoice_paid(invoice_id=invoice_id, request=request, user=user, db=db)

@app.patch("/api/admin/tutors/{tutor_id}/approve")
def legacy_approve_tutor(tutor_id: int, payload: dict, request: Request,
                          user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return verify_tutor(
        tutor_id=tutor_id,
        payload=TutorVerification(sace_verified=True, saps_cleared=True),
        request=request, user=user, db=db,
    )

@app.patch("/api/admin/enquiries/{enquiry_id}/resolve")
def legacy_resolve_enquiry(enquiry_id: int, request: Request,
                            user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return update_enquiry(
        enquiry_id=enquiry_id,
        payload=EnquiryUpdate(status="Closed"),
        request=request, user=user, db=db,
    )

@app.put("/api/admin/acadai/prompt")
def legacy_update_ai(payload: PromptUpdate, request: Request,
                      user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return update_ai_prompt(payload=payload, request=request, user=user, db=db)

@app.put("/api/admin/settings")
def legacy_update_settings(payload: SettingsUpdate, request: Request,
                             user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return update_settings(payload=payload, request=request, user=user, db=db)

@app.delete("/api/admin/users/{email}")
def legacy_delete_user(email: str, request: Request,
                        user: models.User = Depends(require_roles("super_admin")), db: Session = Depends(get_db)):
    target = db.query(models.User).filter(func.lower(models.User.email) == email.lower()).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")
    if target.email == user.email:
        raise HTTPException(status_code=400, detail="Cannot delete yourself")
    db.delete(target)
    audit(db, user, "user_deleted", "user", None, email, request)
    db.commit()
    return {"message": "User deleted"}

@app.delete("/api/admin/courses/{course_id}")
def legacy_delete_course(course_id: int, request: Request,
                          user: models.User = Depends(require_roles("super_admin", "admin")), db: Session = Depends(get_db)):
    return delete_course(course_id=course_id, request=request, user=user, db=db)
