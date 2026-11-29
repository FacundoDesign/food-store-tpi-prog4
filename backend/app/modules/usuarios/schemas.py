"""Schemas de usuario (sin table=True). Nunca incluyen hashed_password."""

from datetime import datetime
from typing import Literal

from pydantic import EmailStr
from sqlmodel import Field, SQLModel

Rol = Literal["user", "admin"]


class UserCreate(SQLModel):
    """Registro público. No incluye `role`: el servidor siempre asigna "user"."""

    username: str = Field(min_length=3, max_length=50)
    full_name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)  # bcrypt procesa hasta 72 bytes


class UserPublic(SQLModel):
    id: int
    username: str
    full_name: str
    email: str
    role: str
    disabled: bool
    created_at: datetime
