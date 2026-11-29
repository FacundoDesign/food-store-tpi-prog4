"""Repositorio de Producto."""

from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto


class ProductoRepository(BaseRepository[Producto]):
    def __init__(self, session: Session):
        super().__init__(Producto, session)

    def get_by_id_for_update(self, producto_id: int) -> Producto | None:
        """Lee con bloqueo de fila (FOR UPDATE) para que dos pedidos no pisen el stock."""
        return self.session.exec(
            select(Producto).where(Producto.id == producto_id).with_for_update()
        ).first()

    def search(
        self,
        skip: int,
        limit: int,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None,
    ) -> tuple[list[Producto], int]:
        filtros = [Producto.activo == True]  # noqa: E712
        if search:
            filtros.append(func.lower(Producto.nombre).contains(search.lower()))
        if categoria_id is not None:
            filtros.append(Producto.categoria_id == categoria_id)
        if disponible is not None:
            filtros.append(Producto.disponible == disponible)
        total = self.session.exec(select(func.count()).select_from(Producto).where(*filtros)).one()
        items = self.session.exec(
            select(Producto)
            .where(*filtros)
            .options(selectinload(Producto.categoria))  # type: ignore[arg-type]  # evita N+1
            .order_by(Producto.id)
            .offset(skip)
            .limit(limit)
        ).all()
        return list(items), total
