from sqlalchemy.orm import Session

from backend.models.user import User
from backend.core.security import hash_password, verify_password

VALID_ROLES = {"Admin", "Operator", "Viewer"}

def create_user(
    db: Session,
    username: str,
    email: str,
    password: str,
    role: str = "Viewer",
) -> User:
    if role not in VALID_ROLES:
        raise ValueError("Invalid user role")

    existing_user = db.query(User).filter(
        (User.username == username) | (User.email == email)
    ).first()

    if existing_user:
        raise ValueError("Username or email already exists")

    user = User(
        username=username,
        email=email,
        hashed_password=hash_password(password),
        role=role,
        is_active=True,
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    return user

def authenticate_user(
    db: Session,
    username: str,
    password: str,
):
    user = db.query(User).filter(
        User.username == username
    ).first()

    if not user or not verify_password(
        password,
        user.hashed_password
    ):
        return None

    if not user.is_active:
        return None

    return user
