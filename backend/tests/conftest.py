import os
os.environ.setdefault("DATABASE_URL", "sqlite:///./test.db")
os.environ["SECRET_KEY"] = "x" * 40
import pytest
from fastapi.testclient import TestClient
from sqlmodel import SQLModel
from app.core.database import engine, create_all_tables
from app.db import seed
from app.main import app

@pytest.fixture()
def client():
    create_all_tables(); SQLModel.metadata.drop_all(engine); create_all_tables()
    seed.run()
    with TestClient(app) as c:
        yield c
