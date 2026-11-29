"""Service de productos: CRUD, stock y disponibilidad, baja lógica."""

from app.modules.productos.models import Producto
from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoRead,
    ProductosPaginados,
    ProductoStockUpdate,
    ProductoUpdate,
)
from app.modules.productos.unit_of_work import ProductoUnitOfWork


CAMPOS_NULEABLES = {"descripcion", "imagen_url"}


class ProductoNoEncontrado(Exception):
    pass


class CategoriaNoDisponible(Exception):
    """La categoría indicada no existe o está dada de baja (404)."""


class ProductoService:
    def __init__(self, uow: ProductoUnitOfWork):
        self.uow = uow

    @staticmethod
    def _activo(prod: Producto | None) -> Producto:
        if prod is None or not prod.activo:
            raise ProductoNoEncontrado("Producto no encontrado")
        return prod

    @staticmethod
    def _validar_categoria(uow: ProductoUnitOfWork, categoria_id: int) -> None:
        cat = uow.categorias.get_by_id(categoria_id)
        if cat is None or not cat.activo:
            raise CategoriaNoDisponible("La categoría no existe o está dada de baja")

    def listar(self, skip, limit, search, categoria_id, disponible) -> ProductosPaginados:
        with self.uow as uow:
            items, total = uow.productos.search(skip, limit, search, categoria_id, disponible)
            return ProductosPaginados(
                total=total, items=[ProductoRead.model_validate(p) for p in items]
            )

    def obtener(self, producto_id: int) -> ProductoRead:
        with self.uow as uow:
            return ProductoRead.model_validate(self._activo(uow.productos.get_by_id(producto_id)))

    def crear(self, datos: ProductoCreate) -> ProductoRead:
        with self.uow as uow:
            self._validar_categoria(uow, datos.categoria_id)
            prod = uow.productos.add(Producto(**datos.model_dump()))
            return ProductoRead.model_validate(prod)

    def actualizar(self, producto_id: int, datos: ProductoUpdate) -> ProductoRead:
        with self.uow as uow:
            prod = self._activo(uow.productos.get_by_id(producto_id))
            cambios = datos.model_dump(exclude_unset=True)
            # Solo descripcion e imagen_url admiten null (para vaciarlas); el resto se ignora si viene null.
            cambios = {
                k: v for k, v in cambios.items() if v is not None or k in CAMPOS_NULEABLES
            }
            if "categoria_id" in cambios:
                self._validar_categoria(uow, cambios["categoria_id"])
            for campo, valor in cambios.items():
                setattr(prod, campo, valor)
            uow.productos.add(prod)
            return ProductoRead.model_validate(prod)

    def actualizar_stock(self, producto_id: int, datos: ProductoStockUpdate) -> ProductoRead:
        with self.uow as uow:
            prod = self._activo(uow.productos.get_by_id_for_update(producto_id))
            prod.stock = datos.stock
            prod.disponible = datos.disponible
            uow.productos.add(prod)
            return ProductoRead.model_validate(prod)

    def eliminar(self, producto_id: int) -> None:
        with self.uow as uow:
            prod = self._activo(uow.productos.get_by_id(producto_id))
            prod.activo = False
            uow.productos.add(prod)


def get_producto_service() -> ProductoService:
    return ProductoService(ProductoUnitOfWork())
