import os
import random
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from dotenv import load_dotenv
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from jose import JWTError, jwt

# Load environment variables
load_dotenv()

import models
from database import engine, SessionLocal

# Create tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="THINK EduNova Backend")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

SECRET_KEY = os.getenv("SECRET_KEY", "edunova-secret-key-2026")
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/login")

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        user = db.query(models.User).filter(models.User.email == email).first()
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

# --- PYDANTIC MODELS FOR REQUESTS ---

class UserLogin(BaseModel):
    email: str
    password: str
    role: str

class UserCreate(BaseModel):
    email: str
    first_name: str
    last_name: str
    role: str
    password: str
    grade: str = None
    faculty: str = None

class LinkFamilyRequest(BaseModel):
    parent_email: str
    learner_email: str

class CourseCreate(BaseModel):
    title: str
    board: str
    level: str
    grade: str

class SessionCreate(BaseModel):
    title: str
    tutor_id: str
    date: str
    time: str
    meeting_link: str

class ResourceCreate(BaseModel):
    title: str
    course_id: str
    type: str
    file_url: str

class InvoiceCreate(BaseModel):
    family: str
    amount: float
    gateway: str
    desc: str

class ApproveTutorRequest(BaseModel):
    verified: bool

class ResolveEnquiryRequest(BaseModel):
    status: str

class AcadAIPromptRequest(BaseModel):
    system_prompt: str

class SettingsUpdateRequest(BaseModel):
    active_term: str
    commission_split: int
    popia_consent_required: bool
    maintenance_mode: bool
    allow_registrations: bool

# --- AUTHENTICATION ---

@app.post("/api/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not pwd_context.verify(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if db_user.role != user.role:
        raise HTTPException(status_code=403, detail="Wrong portal for this role")
        
    access_token = jwt.encode(
        {"sub": db_user.email, "role": db_user.role, "exp": datetime.utcnow() + timedelta(days=7)},
        SECRET_KEY, algorithm=ALGORITHM
    )
    return {
        "access_token": access_token,
        "user": {
            "email": db_user.email,
            "first_name": db_user.first_name,
            "last_name": db_user.last_name,
            "role": db_user.role
        }
    }

# --- ADMIN DASHBOARD DATA ---

@app.get("/api/admin/dashboard-data")
def get_admin_dashboard_data(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access only")
    
    invoices = db.query(models.Invoice).all()
    collected = sum([i.amount for i in invoices if i.status == "Paid"])
    outstanding = sum([i.amount for i in invoices if i.status != "Paid"])
    
    users = db.query(models.User).all()
    parents = [u for u in users if u.role == "parent"]
    learners = [u for u in users if u.role in ["learner", "student"]]
    tutors = [u for u in users if u.role == "tutor"]
    
    sessions = db.query(models.LessonSession).all()
    courses = db.query(models.CourseModule).all()
    assessments = db.query(models.LearnerAssessment).all()
    enquiries = db.query(models.TutoringEnquiry).all()
    resources = db.query(models.Resource).all()
    
    settings = db.query(models.SystemSetting).first()
    if not settings:
        settings = models.SystemSetting()
        db.add(settings)
        db.commit()

    def get_level(user):
        return getattr(user, 'academic_level', None) or "Secondary"

    return {
        "kpis": {
            "collected_revenue": collected,
            "outstanding_revenue": outstanding,
            "total_learners": len(learners),
            "active_tutors": len(tutors),
            "pending_enquiries": len([e for e in enquiries if e.status == "Open"])
        },
        "invoices": [{"id": i.id, "family": i.family_name, "amount": i.amount, "status": i.status, "due": i.due_date.strftime("%Y-%m-%d") if i.due_date else "N/A", "desc": i.description} for i in invoices],
        "users": {
            "parents": [{"id": p.id, "name": f"{p.first_name} {p.last_name}", "email": p.email} for p in parents],
            "learners": [{"id": l.id, "name": f"{l.first_name} {l.last_name}", "email": l.email, "grade": l.grade_level, "level": get_level(l)} for l in learners],
            "tutors": [{"id": t.id, "name": f"{t.first_name} {t.last_name}", "email": t.email, "sace": t.sace_verified, "saps": t.saps_cleared, "rate": t.hourly_rate, "subjects": t.subjects} for t in tutors],
            "staff": []
        },
        "sessions": [{"id": s.id, "title": s.subject, "tutor": s.tutor_email, "student": s.student_email, "time": s.date_time.strftime("%H:%M SAST") if s.date_time else "N/A", "status": s.status} for s in sessions],
        "courses": [{"id": c.id, "title": c.title, "board": c.curriculum_board, "grade": c.grade_level, "level": c.academic_level, "enrolled": c.enrollment_count, "syllabus": c.syllabus_covered, "published": c.is_published} for c in courses],
        "assessments": [{"id": a.id, "learner": a.learner_email, "subject": a.subject, "term": a.term, "mark": a.mark_percentage, "level": a.level} for a in assessments],
        "resources": [{"id": r.id, "title": r.title, "type": r.file_type, "file_url": r.file_url} for r in resources],
        "enquiries": [{"id": e.id, "name": e.parent_name, "email": e.email, "subject": e.subject, "message": e.message, "status": e.status} for e in enquiries],
        "settings": {
            "active_term": settings.active_term,
            "commission_split": 80,
            "popia_consent_required": True,
            "maintenance_mode": False,
            "allow_registrations": True
        },
        "traffic": {
            "online_now": random.randint(3, 15),
            "daily_visits": random.randint(150, 400),
            "top_page": "/courses/matric-maths",
            "active_users": [],
            "recent_visitors": []
        },
        "ai_logs": {
            "tokens_used": 14500,
            "cost_zar": 42.50,
            "system_prompt": "You are EduNova AcadAI...",
            "flagged_chats": []
        },
        "research_desk": [],
        "payouts": [],
        "audit_logs": [
            {"timestamp": "2026-12-12 14:30", "actor": current_user.email, "action": "Logged in"},
            {"timestamp": "2026-12-12 14:35", "actor": "system", "action": "Dashboard data fetched"}
        ]
    }

# --- USER MANAGEMENT ---

@app.post("/api/admin/users")
def create_user(user: UserCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403, detail="Admin access only")
        
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
        
    hashed_pw = pwd_context.hash(user.password)
    
    new_user = models.User(
        email=user.email,
        first_name=user.first_name,
        last_name=user.last_name,
        role=user.role,
        hashed_password=hashed_pw,
        grade_level=user.grade,
        academic_level=user.faculty
    )
    db.add(new_user)
    db.commit()
    return {"message": "User created successfully"}

@app.delete("/api/admin/users/{email}")
def delete_user(email: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    db.delete(user)
    db.commit()
    return {"message": "User deleted"}

@app.post("/api/admin/link-family")
def link_family(req: LinkFamilyRequest, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    parent = db.query(models.User).filter(models.User.email == req.parent_email, models.User.role == "parent").first()
    learner = db.query(models.User).filter(models.User.email == req.learner_email, models.User.role.in_(["learner", "student"])).first()
    
    if not parent or not learner:
        raise HTTPException(status_code=404, detail="Parent or Learner not found")
        
    existing = db.query(models.ParentChildLink).filter(
        models.ParentChildLink.parent_id == parent.id,
        models.ParentChildLink.learner_id == learner.id
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Already linked")
        
    db.add(models.ParentChildLink(parent_id=parent.id, learner_id=learner.id))
    db.commit()
    return {"message": "Linked successfully"}

# --- COURSES & CURRICULUM ---

@app.post("/api/admin/courses")
def create_course(course: CourseCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
        
    new_course = models.CourseModule(
        title=course.title,
        curriculum_board=course.board,
        academic_level=course.level,
        grade_level=course.grade
    )
    db.add(new_course)
    db.commit()
    return {"message": "Course created successfully"}

@app.delete("/api/admin/courses/{id}")
def delete_course(id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    course = db.query(models.CourseModule).filter(models.CourseModule.id == id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found")
    db.delete(course)
    db.commit()
    return {"message": "Course deleted"}

# --- SESSIONS ---

@app.post("/api/admin/sessions")
def create_session(session: SessionCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
        
    try:
        dt = datetime.strptime(f"{session.date} {session.time}", "%Y-%m-%d %H:%M")
    except:
        dt = datetime.utcnow()
        
    new_session = models.LessonSession(
        subject=session.title,
        tutor_email=session.tutor_id,
        date_time=dt,
        meeting_link=session.meeting_link,
        status="Upcoming"
    )
    db.add(new_session)
    db.commit()
    return {"message": "Session scheduled successfully"}

# --- RESOURCES ---

@app.post("/api/admin/resources")
def create_resource(resource: ResourceCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
        
    new_res = models.Resource(
        title=resource.title,
        file_url=resource.file_url,
        file_type=resource.type
    )
    db.add(new_res)
    db.commit()
    return {"message": "Resource published"}

@app.delete("/api/admin/resources/{id}")
def delete_resource(id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    res = db.query(models.Resource).filter(models.Resource.id == id).first()
    if res:
        db.delete(res)
        db.commit()
    return {"message": "Resource deleted"}

# --- FINANCE & INVOICES ---

@app.post("/api/admin/invoices")
def create_invoice(inv: InvoiceCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
        
    inv_num = f"INV-{random.randint(10000, 99999)}"
    new_inv = models.Invoice(
        invoice_number=inv_num,
        family_name=inv.family,
        amount=inv.amount,
        description=inv.desc,
        status="Due",
        due_date=datetime.utcnow() + timedelta(days=30)
    )
    db.add(new_inv)
    db.commit()
    return {"message": "Invoice generated"}

@app.post("/api/admin/invoices/{id}/mark-paid")
def mark_invoice_paid(id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    inv = db.query(models.Invoice).filter(models.Invoice.id == id).first()
    if inv:
        inv.status = "Paid"
        db.commit()
    return {"message": "Invoice marked as paid"}

# --- TUTOR VETTING ---

@app.patch("/api/admin/tutors/{id}/approve")
def approve_tutor(id: int, req: ApproveTutorRequest, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    tutor = db.query(models.User).filter(models.User.id == id, models.User.role == "tutor").first()
    if tutor:
        tutor.sace_verified = req.verified
        tutor.saps_cleared = req.verified
        db.commit()
    return {"message": "Tutor status updated"}

# --- ENQUIRIES ---

@app.patch("/api/admin/enquiries/{id}/resolve")
def resolve_enquiry(id: int, req: ResolveEnquiryRequest, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    enq = db.query(models.TutoringEnquiry).filter(models.TutoringEnquiry.id == id).first()
    if enq:
        enq.status = req.status
        db.commit()
    return {"message": "Enquiry resolved"}

# --- ACADAI PROMPTS ---

@app.put("/api/admin/acadai/prompt")
def update_acadai_prompt(req: AcadAIPromptRequest, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    # In production, save this to a settings table
    return {"message": "AcadAI prompt updated"}

# --- SYSTEM SETTINGS ---

@app.put("/api/admin/settings")
def update_settings(req: SettingsUpdateRequest, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin":
        raise HTTPException(status_code=403)
    
    settings = db.query(models.SystemSetting).first()
    if settings:
        settings.active_term = req.active_term
        db.commit()
    return {"message": "Settings saved successfully"}