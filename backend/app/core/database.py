"""
Engine, creación de tablas y fábrica de sesiones.

Los modelos se importan dentro de create_all_tables() para que SQLModel.metadata
los conozca a todos antes de crear las tablas y de resolver las relaciones.
"""

from sqlalchemy import event
from sqlalchemy.engine import Engine
from sqlmodel import Session, SQLModel, create_engine

from app.core.config import settings

_es_sqlite = settings.DATABASE_URL.startswith("sqlite")

engine = create_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False} if _es_sqlite else {},
)


if _es_sqlite:

    @event.listens_for(Engine, "connect")
    def _activar_claves_foraneas(dbapi_connection, _record):  # pragma: no cover
        # SQLite no valida las claves foráneas salvo que se active este pragma.
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()


def session_factory() -> Session:
    """
    Crea una sesión nueva. expire_on_commit=False evita que los objetos queden
    expirados (y no legibles) después del commit que hace el Unit of Work.
    """
    return Session(engine, expire_on_commit=False)


def importar_modelos() -> None:
    """Registra todos los modelos en SQLModel.metadata."""
    import app.modules.usuarios.models  # noqa: F401
    import app.modules.categorias.models  # noqa: F401
    import app.modules.productos.models  # noqa: F401
    import app.modules.pedidos.models  # noqa: F401


def create_all_tables() -> None:
    """Crea las tablas que todavía no existen. No migra tablas ya creadas."""
    importar_modelos()
    SQLModel.metadata.create_all(engine)
