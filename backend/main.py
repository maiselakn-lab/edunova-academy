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

load_dotenv()
import models
from database import engine, SessionLocal

models.Base.metadata.create_all(bind=engine)
app = FastAPI(title="THINK EduNova Backend")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

SECRET_KEY = os.getenv("SECRET_KEY", "edunova-secret")
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/login")

def get_db():
    db = SessionLocal()
    try: yield db
    finally: db.close()

# --- HELPERS ---
def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        user = db.query(models.User).filter(models.User.email == email).first()
        if user is None: raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError: raise HTTPException(status_code=401, detail="Invalid token")

# --- ADMIN: MASTER DASHBOARD DATA ---
@app.get("/api/admin/dashboard-data")
def get_admin_dashboard_data(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    
    # 1. Financials & Invoices
    invoices = db.query(models.Invoice).all()
    collected = sum([i.amount for i in invoices if i.status == "Paid"])
    outstanding = sum([i.amount for i in invoices if i.status != "Paid"])
    
    # 2. Users & Links
    users = db.query(models.User).all()
    parents = [u for u in users if u.role == "parent"]
    learners = [u for u in users if u.role == "learner"]
    tutors = [u for u in users if u.role == "tutor"]
    
    # 3. Sessions & Courses
    sessions = db.query(models.LessonSession).all()
    courses = db.query(models.CourseModule).all()
    assessments = db.query(models.LearnerAssessment).all()
    
    # 4. Enquiries
    enquiries = db.query(models.TutoringEnquiry).all()
    
    # 5. Settings
    settings = db.query(models.SystemSetting).first()
    if not settings:
        settings = models.SystemSetting()
        db.add(settings)
        db.commit()

    return {
        "kpis": {
            "collected_revenue": collected,
            "outstanding_revenue": outstanding,
            "total_learners": len(learners),
            "active_tutors": len(tutors),
            "pending_enquiries": len([e for e in enquiries if e.status == "Open"])
        },
        "invoices": [{"id": i.id, "family": i.family_name, "amount": i.amount, "status": i.status, "due": i.due_date.strftime("%Y-%m-%d"), "desc": i.description} for i in invoices],
        "users": {
            "parents": [{"id": p.id, "name": f"{p.first_name} {p.last_name}", "email": p.email} for p in parents],
            "learners": [{"id": l.id, "name": f"{l.first_name} {l.last_name}", "email": l.email, "grade": l.grade_level} for l in learners],
            "tutors": [{"id": t.id, "name": f"{t.first_name} {t.last_name}", "email": t.email, "sace": t.sace_verified, "saps": t.saps_cleared, "rate": t.hourly_rate} for t in tutors]
        },
        "sessions": [{"id": s.id, "tutor": s.tutor_email, "student": s.student_email, "subject": s.subject, "time": s.date_time.strftime("%H:%M SAST"), "status": s.status} for s in sessions],
        "courses": [{"id": c.id, "title": c.title, "board": c.curriculum_board, "grade": c.grade_level, "enrolled": c.enrollment_count, "syllabus": c.syllabus_covered, "published": c.is_published} for c in courses],
        "assessments": [{"id": a.id, "learner": a.learner_email, "subject": a.subject, "term": a.term, "mark": a.mark_percentage, "level": a.level} for a in assessments],
        "enquiries": [{"id": e.id, "parent": e.parent_name, "subject": e.subject, "status": e.status} for e in enquiries],
        "settings": {"term": settings.active_term, "base_fee": settings.base_subject_fee, "sace": settings.require_sace, "reminders": settings.automated_reminders, "vat": settings.include_vat}
    }

# --- ADMIN: ACTIONS ---
class LinkRequest(BaseModel):
    parent_email: str
    learner_email: str

@app.post("/api/admin/link-family")
def link_family(req: LinkRequest, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    parent = db.query(models.User).filter(models.User.email == req.parent_email, models.User.role == "parent").first()
    learner = db.query(models.User).filter(models.User.email == req.learner_email, models.User.role == "learner").first()
    if parent and learner:
        db.add(models.ParentChildLink(parent_id=parent.id, learner_id=learner.id))
        db.commit()
        return {"message": "Linked"}
    raise HTTPException(status_code=404, detail="User not found")

class GradeUpdate(BaseModel):
    learner_email: str
    mark: int
    level: str

@app.post("/api/admin/update-grade")
def update_grade(req: GradeUpdate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    assessment = db.query(models.LearnerAssessment).filter(models.LearnerAssessment.learner_email == req.learner_email).first()
    if assessment:
        assessment.mark_percentage = req.mark
        assessment.level = req.level
        db.commit()
    return {"message": "Grade updated"}

@app.post("/api/admin/mark-paid/{invoice_id}")
def mark_invoice_paid(invoice_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    inv = db.query(models.Invoice).filter(models.Invoice.id == invoice_id).first()
    if inv:
        inv.status = "Paid"
        db.commit()
    return {"message": "Marked as paid"}

@app.post("/api/admin/settings")
def update_settings(data: dict, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    settings = db.query(models.SystemSetting).first()
    if settings:
        settings.active_term = data.get("term", settings.active_term)
        settings.base_subject_fee = data.get("base_fee", settings.base_subject_fee)
        settings.require_sace = data.get("sace", settings.require_sace)
        settings.automated_reminders = data.get("reminders", settings.automated_reminders)
        settings.include_vat = data.get("vat", settings.include_vat)
        db.commit()
    return {"message": "Settings updated"}

# Login Route (Basic Auth)
class UserLogin(BaseModel):
    email: str
    password: str
    role: str

@app.post("/api/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not pwd_context.verify(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    access_token = jwt.encode({"sub": db_user.email, "role": db_user.role, "exp": datetime.utcnow() + timedelta(days=7)}, SECRET_KEY, algorithm=ALGORITHM)
    return {"access_token": access_token, "user": {"email": db_user.email, "first_name": db_user.first_name, "last_name": db_user.last_name, "role": db_user.role}}