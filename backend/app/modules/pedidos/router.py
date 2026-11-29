"""Router de pedidos. `/resumen` se declara antes de `/{pedido_id}`."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status

from app.core.deps import get_current_active_user, require_role
from app.modules.pedidos.schemas import (
    CambioEstado,
    Estado,
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos,
)
from app.modules.pedidos.service import (
    PedidoAjeno,
    PedidoNoEncontrado,
    PedidoService,
    ProductoNoDisponible,
    ProductoNoEncontrado,
    ProductoRepetido,
    StockInsuficiente,
    TransicionInvalida,
    get_pedido_service,
)
from app.modules.usuarios.schemas import UserPublic

router = APIRouter(prefix="/pedidos", tags=["pedidos"])

ServiceDep = Annotated[PedidoService, Depends(get_pedido_service)]
Sesion = Annotated[UserPublic, Depends(get_current_active_user)]
Admin = Annotated[UserPublic, Depends(require_role(["admin"]))]

_400 = (StockInsuficiente, ProductoNoDisponible, ProductoRepetido, TransicionInvalida)
_404 = (PedidoNoEncontrado, ProductoNoEncontrado)


def _traducir(exc: Exception) -> HTTPException:
    if isinstance(exc, _404):
        return HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))
    if isinstance(exc, PedidoAjeno):
        return HTTPException(status.HTTP_403_FORBIDDEN, detail=str(exc))
    return HTTPException(status.HTTP_400_BAD_REQUEST, detail=str(exc))


_ERRORES = _400 + _404 + (PedidoAjeno,)


@router.post("", response_model=PedidoRead, status_code=status.HTTP_201_CREATED)
def crear(datos: PedidoCreate, user: Sesion, service: ServiceDep):
    try:
        return service.crear(user.id, datos)
    except _ERRORES as exc:
        raise _traducir(exc)


@router.get("", response_model=PedidosPaginados)
def listar(
    user: Sesion,
    service: ServiceDep,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    estado: Estado | None = None,
):
    return service.listar(user.id, user.role == "admin", skip, limit, estado)


@router.get("/resumen", response_model=ResumenPedidos)
def resumen(_admin: Admin, service: ServiceDep):
    return service.resumen()


@router.get("/{pedido_id}", response_model=PedidoRead)
def obtener(pedido_id: int, user: Sesion, service: ServiceDep):
    try:
        return service.obtener(pedido_id, user.id, user.role == "admin")
    except _ERRORES as exc:
        raise _traducir(exc)


@router.patch("/{pedido_id}/estado", response_model=PedidoRead)
def cambiar_estado(pedido_id: int, datos: CambioEstado, _admin: Admin, service: ServiceDep):
    try:
        return service.cambiar_estado(pedido_id, datos.estado)
    except _ERRORES as exc:
        raise _traducir(exc)


@router.patch("/{pedido_id}/cancelar", response_model=PedidoRead)
def cancelar(pedido_id: int, user: Sesion, service: ServiceDep):
    try:
        return service.cancelar(pedido_id, user.id)
    except _ERRORES as exc:
        raise _traducir(exc)
