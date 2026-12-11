import os
import random
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer
from pydantic import BaseModel
from dotenv import load_dotenv
from openai import OpenAI
from sqlalchemy.orm import Session
from passlib.context import CryptContext
from jose import JWTError, jwt

load_dotenv()

import models
from database import engine, SessionLocal

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="THINK EduNova Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = OpenAI(api_key=os.getenv("GROQ_API_KEY"), base_url="https://api.groq.com/openai/v1")

SECRET_KEY = os.getenv("SECRET_KEY", "edunova-super-secret-jwt-key-2026")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="api/login")

def get_db():
    db = SessionLocal()
    try: yield db
    finally: db.close()

# --- PYDANTIC MODELS ---
class UserCreate(BaseModel):
    first_name: str
    last_name: str
    email: str
    password: str
    role: str
    school_id: int = None

class UserLogin(BaseModel):
    email: str
    password: str
    role: str

class UserCreateAdmin(BaseModel):
    email: str
    first_name: str
    last_name: str
    role: str
    password: str

class SessionCreate(BaseModel):
    tutor_email: str
    student_email: str
    subject: str
    date_time: str 
    duration_minutes: int = 60
    meeting_link: str = None

class PaymentCreate(BaseModel):
    user_email: str
    amount: float
    type: str

class TutorAppCreate(BaseModel):
    full_name: str
    email: str
    phone: str
    highest_qualification: str
    subjects_to_teach: str
    cv_url: str

class LinkRequest(BaseModel):
    parent_email: str
    learner_email: str

class ResourceCreate(BaseModel):
    title: str
    description: str
    subject: str
    grade: str
    category: str
    file_url: str

class TutoringEnquiryCreate(BaseModel):
    parent_name: str
    email: str
    phone: str
    num_learners: int
    curriculum: str
    lesson_type: str
    details: str

class SchoolEnquiryCreate(BaseModel):
    school_name: str
    contact_name: str
    email: str
    phone: str
    grades: str
    learner_count: str
    curriculum: str
    requirements: str

# --- HELPERS ---
def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None: raise HTTPException(status_code=401, detail="Invalid token")
    except JWTError: raise HTTPException(status_code=401, detail="Invalid token")
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None: raise HTTPException(status_code=401, detail="User not found")
    return user

# --- AUTH ROUTES ---
@app.post("/api/signup")
def signup(user: UserCreate, db: Session = Depends(get_db)):
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    hashed_pw = pwd_context.hash(user.password)
    link_code = None
    if user.role == "learner":
        link_code = f"LNK-{random.randint(1000, 9999)}"
        while db.query(models.User).filter(models.User.link_code == link_code).first():
            link_code = f"LNK-{random.randint(1000, 9999)}"
    new_user = models.User(
        first_name=user.first_name, last_name=user.last_name, email=user.email,
        hashed_password=hashed_pw, role=user.role, school_id=user.school_id, link_code=link_code
    )
    db.add(new_user)
    db.commit()
    return {"message": "User created successfully", "link_code": link_code}

@app.post("/api/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not pwd_context.verify(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if db_user.role != user.role:
        raise HTTPException(status_code=403, detail="Wrong portal")
    access_token = create_access_token(data={"sub": db_user.email, "role": db_user.role})
    return {"access_token": access_token, "user": {"email": db_user.email, "first_name": db_user.first_name, "last_name": db_user.last_name, "role": db_user.role}}

# --- PUBLIC ROUTES ---
@app.get("/")
def read_root():
    return {"status": "Online", "message": "Welcome to THINK EduNova API"}

@app.post("/api/tutors/apply")
def apply_tutor(app_data: TutorAppCreate, db: Session = Depends(get_db)):
    new_app = models.TutorApplication(**app_data.dict())
    db.add(new_app)
    db.commit()
    return {"message": "Application submitted"}

@app.post("/api/tutoring/enquiry")
def submit_tutoring_enquiry(enquiry: TutoringEnquiryCreate, db: Session = Depends(get_db)):
    new_enquiry = models.TutoringEnquiry(**enquiry.dict())
    db.add(new_enquiry)
    db.commit()
    return {"message": "Enquiry submitted successfully"}

@app.post("/api/schools/enquiry")
def submit_school_enquiry(enquiry: SchoolEnquiryCreate, db: Session = Depends(get_db)):
    new_enquiry = models.SchoolEnquiry(**enquiry.dict())
    db.add(new_enquiry)
    db.commit()
    return {"message": "School enquiry submitted successfully"}

# --- ADMIN ROUTES ---
@app.get("/api/admin/overview")
def get_admin_overview(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    
    total_users = db.query(models.User).count()
    total_tutors = db.query(models.User).filter(models.User.role == "tutor").count()
    pending_tutors = db.query(models.TutorApplication).filter(models.TutorApplication.status == "pending").count()
    
    cleared_txs = db.query(models.Transaction).filter(models.Transaction.status == "cleared", models.Transaction.type == "tuition").all()
    total_revenue = sum([tx.amount for tx in cleared_txs])
    
    recent_enquiries = db.query(models.TutoringEnquiry).order_by(models.TutoringEnquiry.created_at.desc()).limit(5).all()
    
    return {
        "stats": {"total_users": total_users, "total_tutors": total_tutors, "pending_tutors": pending_tutors, "total_revenue": total_revenue},
        "recent_enquiries": [{"id": e.id, "parent": e.parent_name, "email": e.email, "date": e.created_at.strftime("%Y-%m-%d")} for e in recent_enquiries]
    }

@app.get("/api/admin/tutor-applications")
def get_tutor_applications(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    return db.query(models.TutorApplication).order_by(models.TutorApplication.created_at.desc()).all()

@app.post("/api/admin/tutor-applications/{app_id}/approve")
def approve_tutor(app_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    app = db.query(models.TutorApplication).filter(models.TutorApplication.id == app_id).first()
    if not app: raise HTTPException(status_code=404, detail="Not found")
    
    app.status = "approved"
    user = db.query(models.User).filter(models.User.email == app.email).first()
    if not user:
        new_user = models.User(
            first_name=app.full_name.split(" ")[0], last_name=app.full_name.split(" ")[-1],
            email=app.email, hashed_password=pwd_context.hash("EduNova2026!"), role="tutor"
        )
        db.add(new_user)
    db.commit()
    return {"message": "Approved"}

@app.get("/api/admin/users")
def get_all_users(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    users = db.query(models.User).all()
    return [{"id": u.id, "name": f"{u.first_name} {u.last_name}", "email": u.email, "role": u.role} for u in users]

@app.post("/api/admin/users")
def create_user_admin(user: UserCreateAdmin, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    if db.query(models.User).filter(models.User.email == user.email).first():
        raise HTTPException(status_code=400, detail="Email already exists")
    new_user = models.User(
        email=user.email, first_name=user.first_name, last_name=user.last_name,
        hashed_password=pwd_context.hash(user.password), role=user.role
    )
    db.add(new_user)
    db.commit()
    return {"message": "User created successfully"}

@app.delete("/api/admin/users/{email}")
def delete_user_admin(email: str, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user: raise HTTPException(status_code=404, detail="User not found")
    if user.email == current_user.email: raise HTTPException(status_code=400, detail="Cannot delete yourself")
    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully"}

@app.post("/api/admin/link-family")
def link_family(req: LinkRequest, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    parent = db.query(models.User).filter(models.User.email == req.parent_email, models.User.role == "parent").first()
    learner = db.query(models.User).filter(models.User.email == req.learner_email, models.User.role == "learner").first()
    if not parent or not learner: raise HTTPException(status_code=404, detail="User not found")
    
    existing = db.query(models.ParentChildLink).filter(models.ParentChildLink.parent_id == parent.id, models.ParentChildLink.learner_id == learner.id).first()
    if existing: raise HTTPException(status_code=400, detail="Already linked")
    
    new_link = models.ParentChildLink(parent_id=parent.id, learner_id=learner.id)
    db.add(new_link)
    db.commit()
    return {"message": "Linked successfully"}

@app.post("/api/admin/sessions")
def create_session(session: SessionCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    try:
        dt = datetime.fromisoformat(session.date_time)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid date format")

    new_session = models.LessonSession(
        tutor_email=session.tutor_email, student_email=session.student_email,
        subject=session.subject, date_time=dt, duration_minutes=session.duration_minutes,
        meeting_link=session.meeting_link
    )
    db.add(new_session)
    db.commit()
    return {"message": "Session created"}

@app.get("/api/admin/sessions")
def get_all_sessions(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    sessions = db.query(models.LessonSession).order_by(models.LessonSession.date_time.asc()).all()
    return [{
        "id": s.id, "tutor": s.tutor_email, "student": s.student_email,
        "subject": s.subject, "date_time": s.date_time.strftime("%Y-%m-%d %H:%M"),
        "duration": s.duration_minutes, "status": s.status, "link": s.meeting_link
    } for s in sessions]

@app.delete("/api/admin/sessions/{session_id}")
def delete_session(session_id: int, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    session = db.query(models.LessonSession).filter(models.LessonSession.id == session_id).first()
    if not session: raise HTTPException(status_code=404, detail="Session not found")
    db.delete(session)
    db.commit()
    return {"message": "Session deleted"}

@app.get("/api/admin/finance")
def get_admin_finance(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    cleared = db.query(models.Transaction).filter(models.Transaction.status == "cleared").all()
    pending = db.query(models.Transaction).filter(models.Transaction.status == "pending").all()
    return {
        "total_revenue": sum([t.amount for t in cleared if t.type == "tuition"]),
        "pending_revenue": sum([t.amount for t in pending if t.type == "tuition"]),
        "recent_transactions": [{"id": t.id, "user": t.user_email, "amount": t.amount, "type": t.type, "status": t.status, "date": t.created_at.strftime("%Y-%m-%d")} for t in cleared[:10]]
    }

# --- TUTOR ROUTES ---
@app.get("/api/tutor/dashboard")
def get_tutor_dashboard(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "tutor": raise HTTPException(status_code=403)
    
    my_reports = db.query(models.LessonReport).filter(models.LessonReport.tutor_id == current_user.id).all()
    total_lessons = len(my_reports)
    total_earnings = total_lessons * 150
    my_payouts = db.query(models.Payout).filter(models.Payout.tutor_id == current_user.id, models.Payout.status == "Completed").all()
    total_paid = sum([p.amount for p in my_payouts])
    pending_earnings = max(0, total_earnings - total_paid)
    
    # Fetch upcoming sessions
    upcoming = db.query(models.LessonSession).filter(
        models.LessonSession.tutor_email == current_user.email,
        models.LessonSession.date_time >= datetime.utcnow()
    ).order_by(models.LessonSession.date_time.asc()).limit(3).all()
    
    upcoming_lessons = [{"id": s.id, "student_name": s.student_email, "subject": s.subject, "time": s.date_time.strftime("%H:%M"), "status": "ready"} for s in upcoming]

    return {
        "tutor_name": f"{current_user.first_name} {current_user.last_name}",
        "pending_earnings": f"R {pending_earnings:,.2f}",
        "completed_lessons": total_lessons,
        "active_students": 12,
        "rating": "4.9/5.0",
        "upcoming_lessons": upcoming_lessons,
        "recent_assessments": [
            {"student": "Siphelele B.", "subject": "Mathematics", "average": "85%"},
            {"student": "Lerato N.", "subject": "Physical Sciences", "average": "72%"}
        ]
    }

@app.post("/api/tutor/reports")
def submit_report(report: dict, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "tutor": raise HTTPException(status_code=403)
    new_report = models.LessonReport(
        tutor_id=current_user.id, student_name=report.get('student_name'), subject=report.get('subject'),
        topic_covered=report.get('topic_covered'), student_performance=report.get('student_performance'), homework_assigned=report.get('homework_assigned')
    )
    db.add(new_report)
    
    # Auto-create transaction for the lesson
    tx = models.Transaction(user_email=current_user.email, amount=150, type="tutor_payout", status="cleared")
    db.add(tx)
    
    db.commit()
    return {"message": "Report submitted"}

# --- LEARNER/STUDENT ROUTES ---
@app.get("/api/learner/dashboard")
def get_learner_dashboard(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    return {
        "learner_name": f"{current_user.first_name} {current_user.last_name}",
        "attendance_streak": 12, "reward_points": 450, "link_code": current_user.link_code,
        "homework_due": [{"subject": "Natural Sciences", "title": "Photosynthesis Worksheet", "due": "Today at 17:00", "status": "urgent"}],
        "today_class": {"subject": "English Literature", "time": "14:00 - 15:00", "tutor": "Mrs. K. Zulu"}
    }

@app.get("/api/learner/resources")
def get_learner_resources(db: Session = Depends(get_db)):
    return db.query(models.Resource).order_by(models.Resource.created_at.desc()).all()

@app.post("/api/admin/resources")
def create_resource(resource: ResourceCreate, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    new_resource = models.Resource(**resource.dict())
    db.add(new_resource)
    db.commit()
    return {"message": "Resource added"}

# --- COMMUNITY ---
@app.post("/api/community/posts")
def create_post(post: dict, current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    new_post = models.CommunityPost(
        author_id=current_user.id, title=post.get('title'), content=post.get('content'), category=post.get('category'), post_type=post.get('post_type')
    )
    db.add(new_post)
    db.commit()
    return {"message": "Post created"}

@app.get("/api/community/posts/{post_type}")
def get_posts(post_type: str, db: Session = Depends(get_db)):
    posts = db.query(models.CommunityPost).filter(models.CommunityPost.post_type == post_type).order_by(models.CommunityPost.created_at.desc()).all()
    return [{"id": p.id, "title": p.title, "content": p.content, "category": p.category, "author_name": f"{p.author.first_name} {p.author.last_name}", "author_role": p.author.role, "created_at": p.created_at.strftime("%Y-%m-%d")} for p in posts]