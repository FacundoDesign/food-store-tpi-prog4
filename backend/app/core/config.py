"""
Configuración centralizada, leída desde variables de entorno y desde .env.

SECRET_KEY es obligatoria y no tiene valor por defecto: si falta o tiene menos de
32 caracteres la aplicación no arranca (fail-fast).
"""

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Conexión a la base. Por defecto SQLite, para que el proyecto arranque en
    # desarrollo sin PostgreSQL; en el README se indica la URL de PostgreSQL.
    DATABASE_URL: str = "sqlite:///./foodstore.db"

    # JWT
    SECRET_KEY: str = Field(min_length=32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    # Zona horaria del negocio: define qué es "hoy" en el resumen del panel.
    TIMEZONE: str = "America/Argentina/Buenos_Aires"

    # CORS: un único origen exacto (con credenciales no se admite el comodín).
    FRONTEND_ORIGIN: str = "http://localhost:5173"

    # Cookie de sesión: Secure solo cuando se sirve por HTTPS.
    COOKIE_SECURE: bool = False

    model_config = {
        "env_file": ".env",
        "env_file_encoding": "utf-8",
        "extra": "ignore",
    }


settings = Settings()
