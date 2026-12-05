from backend.db.base import Base
from backend.db.session import engine
from backend.models.user import User

def init_db():
    Base.metadata.create_all(bind=engine)
    print("FactoryOS database initialized successfully.")

if __name__ == "__main__":
    init_db()
