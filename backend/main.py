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
class UserLogin(BaseModel):
    email: str
    password: str
    role: str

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

# --- AUTH ---
@app.post("/api/login")
def login(user: UserLogin, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter(models.User.email == user.email).first()
    if not db_user or not pwd_context.verify(user.password, db_user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    if db_user.role != user.role:
        raise HTTPException(status_code=403, detail="Wrong portal")
    access_token = create_access_token(data={"sub": db_user.email, "role": db_user.role})
    return {"access_token": access_token, "user": {"email": db_user.email, "first_name": db_user.first_name, "last_name": db_user.last_name, "role": db_user.role}}

# --- 1. COMMAND OVERVIEW (Live Stats) ---
@app.get("/api/admin/overview")
def get_admin_overview(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    
    total_users = db.query(models.User).count()
    total_tutors = db.query(models.User).filter(models.User.role == "tutor").count()
    pending_tutors = db.query(models.TutorApplication).filter(models.TutorApplication.status == "pending").count()
    
    # Calculate revenue from cleared transactions
    cleared_txs = db.query(models.Transaction).filter(models.Transaction.status == "cleared", models.Transaction.type == "tuition_payment").all()
    total_revenue = sum([tx.amount for tx in cleared_txs])
    
    recent_enquiries = db.query(models.TutoringEnquiry).order_by(models.TutoringEnquiry.created_at.desc()).limit(5).all()
    
    return {
        "stats": {"total_users": total_users, "total_tutors": total_tutors, "pending_tutors": pending_tutors, "total_revenue": total_revenue},
        "recent_enquiries": [{"id": e.id, "parent": e.parent_name, "email": e.email, "date": e.created_at.strftime("%Y-%m-%d")} for e in recent_enquiries]
    }

# --- 2. TUTOR APPLICATIONS ---
@app.post("/api/tutors/apply")
def apply_tutor(app: TutorAppCreate, db: Session = Depends(get_db)):
    new_app = models.TutorApplication(**app.dict())
    db.add(new_app)
    db.commit()
    return {"message": "Application submitted"}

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
    # Create user account
    user = db.query(models.User).filter(models.User.email == app.email).first()
    if not user:
        new_user = models.User(
            first_name=app.full_name.split(" ")[0], last_name=app.full_name.split(" ")[-1],
            email=app.email, hashed_password=pwd_context.hash("EduNova2026!"), role="tutor"
        )
        db.add(new_user)
    db.commit()
    return {"message": "Approved"}

# --- 3. USERS & PORTALS (Family Linking) ---
@app.get("/api/admin/users")
def get_all_users(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    users = db.query(models.User).all()
    return [{"id": u.id, "name": f"{u.first_name} {u.last_name}", "email": u.email, "role": u.role} for u in users]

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
    return {"message": "Linked"}

# --- 4. SESSIONS & DISPUTES ---
@app.get("/api/admin/sessions")
def get_admin_sessions(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    reports = db.query(models.LessonReport).order_by(models.LessonReport.created_at.desc()).all()
    return [{"id": r.id, "tutor": r.tutor.first_name, "student": r.student_name, "subject": r.subject, "date": r.created_at.strftime("%Y-%m-%d")} for r in reports]

# --- 5. FINANCE & PAYOUTS ---
@app.get("/api/admin/finance")
def get_admin_finance(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    if current_user.role != "admin": raise HTTPException(status_code=403)
    
    cleared = db.query(models.Transaction).filter(models.Transaction.status == "cleared").all()
    pending = db.query(models.Transaction).filter(models.Transaction.status == "pending").all()
    
    return {
        "total_revenue": sum([t.amount for t in cleared if t.type == "tuition_payment"]),
        "pending_revenue": sum([t.amount for t in pending if t.type == "tuition_payment"]),
        "recent_transactions": [{"id": t.id, "user": t.user_email, "amount": t.amount, "type": t.type, "status": t.status, "date": t.created_at.strftime("%Y-%m-%d")} for t in cleared[:10]]
    }