"""Schemas de auth. El token nunca viaja en el cuerpo: solo en la cookie HttpOnly."""

from sqlmodel import SQLModel


class MensajeRespuesta(SQLModel):
    message: str
