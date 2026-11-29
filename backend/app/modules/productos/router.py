"""Router de productos. Lectura pública; escritura solo admin."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status

from app.core.deps import require_role
from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoRead,
    ProductosPaginados,
    ProductoStockUpdate,
    ProductoUpdate,
)
from app.modules.productos.service import (
    CategoriaNoDisponible,
    ProductoNoEncontrado,
    ProductoService,
    get_producto_service,
)
from app.modules.usuarios.schemas import UserPublic

router = APIRouter(prefix="/productos", tags=["productos"])

ServiceDep = Annotated[ProductoService, Depends(get_producto_service)]
Admin = Annotated[UserPublic, Depends(require_role(["admin"]))]


def _404(exc: Exception) -> HTTPException:
    return HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.get("", response_model=ProductosPaginados)
def listar(
    service: ServiceDep,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = None,
    categoria_id: int | None = None,
    disponible: bool | None = None,
):
    return service.listar(skip, limit, search, categoria_id, disponible)


@router.get("/{producto_id}", response_model=ProductoRead)
def obtener(producto_id: int, service: ServiceDep):
    try:
        return service.obtener(producto_id)
    except ProductoNoEncontrado as exc:
        raise _404(exc)


@router.post("", response_model=ProductoRead, status_code=status.HTTP_201_CREATED)
def crear(datos: ProductoCreate, _admin: Admin, service: ServiceDep):
    try:
        return service.crear(datos)
    except CategoriaNoDisponible as exc:
        raise _404(exc)


@router.put("/{producto_id}", response_model=ProductoRead)
def actualizar(producto_id: int, datos: ProductoUpdate, _admin: Admin, service: ServiceDep):
    try:
        return service.actualizar(producto_id, datos)
    except (ProductoNoEncontrado, CategoriaNoDisponible) as exc:
        raise _404(exc)


@router.patch("/{producto_id}/stock", response_model=ProductoRead)
def actualizar_stock(
    producto_id: int, datos: ProductoStockUpdate, _admin: Admin, service: ServiceDep
):
    try:
        return service.actualizar_stock(producto_id, datos)
    except ProductoNoEncontrado as exc:
        raise _404(exc)


@router.delete("/{producto_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar(producto_id: int, _admin: Admin, service: ServiceDep):
    try:
        service.eliminar(producto_id)
    except ProductoNoEncontrado as exc:
        raise _404(exc)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
