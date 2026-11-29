"""
Router de administración de usuarios (solo admin).

HTTP puro: delega en el Service y traduce las excepciones de dominio a códigos.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.deps import require_role
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import (
    AutoDesactivacion,
    UsuarioNoEncontrado,
    UsuarioService,
    get_usuario_service,
)

router = APIRouter(prefix="/admin/usuarios", tags=["usuarios"])

Admin = Annotated[UserPublic, Depends(require_role(["admin"]))]
ServiceDep = Annotated[UsuarioService, Depends(get_usuario_service)]


@router.get("", response_model=list[UserPublic])
def listar_usuarios(_admin: Admin, service: ServiceDep):
    return service.listar()


@router.post("/{usuario_id}/activar", response_model=UserPublic)
def activar_usuario(usuario_id: int, admin: Admin, service: ServiceDep):
    try:
        return service.cambiar_estado(usuario_id, desactivar=False, actor_id=admin.id)
    except UsuarioNoEncontrado as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post("/{usuario_id}/desactivar", response_model=UserPublic)
def desactivar_usuario(usuario_id: int, admin: Admin, service: ServiceDep):
    try:
        return service.cambiar_estado(usuario_id, desactivar=True, actor_id=admin.id)
    except UsuarioNoEncontrado as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))
    except AutoDesactivacion as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail=str(exc))
