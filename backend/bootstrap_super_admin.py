import os
from getpass import getpass
from dotenv import load_dotenv
from passlib.context import CryptContext
from sqlalchemy.orm import Session
from database import SessionLocal
import models

load_dotenv()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def main():
    email = input("Super Admin email: ").strip().lower()
    first = input("First name: ").strip()
    last = input("Last name: ").strip()
    password = getpass("Password (min 12 chars): ")
    confirm = getpass("Confirm password: ")
    if len(password) < 12 or password != confirm:
        raise SystemExit("Password must be at least 12 chars and match.")
    db: Session = SessionLocal()
    try:
        if db.query(models.User).filter(models.User.email == email).first():
            raise SystemExit("That email already exists.")
        user = models.User(email=email, first_name=first, last_name=last,
                           role="super_admin", hashed_password=pwd_context.hash(password),
                           is_active=True, status="active")
        db.add(user); db.commit()
        print(f"Super Admin created: {email}")
    finally:
        db.close()

if __name__ == "__main__":
    main()