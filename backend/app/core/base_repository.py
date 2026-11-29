"""
Repositorio base genérico.

Capa: Repository. Solo hace consultas y operaciones sobre la sesión; nunca hace
commit (eso es responsabilidad exclusiva del Unit of Work) ni aplica reglas de
negocio. `get_by_id` devuelve el registro tal cual, sin filtrar por `activo`: la
regla "un registro dado de baja se trata como inexistente" vive en el Service.
"""

from typing import Generic, Type, TypeVar

from sqlmodel import Session, SQLModel, select

T = TypeVar("T", bound=SQLModel)


class BaseRepository(Generic[T]):
    def __init__(self, model: Type[T], session: Session):
        self.model = model
        self.session = session

    def get_by_id(self, entity_id: int) -> T | None:
        return self.session.get(self.model, entity_id)

    def get_all(self) -> list[T]:
        return list(self.session.exec(select(self.model).order_by(self.model.id)).all())

    def add(self, entity: T) -> T:
        """Agrega o actualiza la entidad. flush y refresh dan el id sin confirmar."""
        self.session.add(entity)
        self.session.flush()
        self.session.refresh(entity)
        return entity

    def delete(self, entity: T) -> None:
        self.session.delete(entity)
        self.session.flush()
