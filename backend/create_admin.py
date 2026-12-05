from getpass import getpass

from backend.db.session import SessionLocal
from backend.models.user import User
from backend.services.auth_service import create_user


def main():
    db = SessionLocal()

    try:
        existing_admin = db.query(User).filter(
            User.role == "Admin"
        ).first()

        if existing_admin:
            print("An Admin account already exists. Bootstrap stopped.")
            return

        print("\n=== FactoryOS Initial Admin Setup ===")

        username = input("Admin username: ").strip()
        email = input("Admin email: ").strip()

        password = getpass("Admin password (minimum 12 characters): ")
        confirm_password = getpass("Confirm Admin password: ")

        if len(password) < 12:
            print("Password must contain at least 12 characters.")
            return

        if password != confirm_password:
            print("Passwords do not match.")
            return

        if not username or not email:
            print("Username and email are required.")
            return

        user = create_user(
            db=db,
            username=username,
            email=email,
            password=password,
            role="Admin",
        )

        print("\nAdmin account created successfully.")
        print("Username:", user.username)
        print("Role:", user.role)
        print("Password: [hidden]")

    except ValueError as exc:
        print("Setup failed:", str(exc))

    finally:
        db.close()


if __name__ == "__main__":
    main()
