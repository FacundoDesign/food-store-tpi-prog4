"""Router de categorías. Lectura pública; escritura solo admin."""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status

from app.core.deps import require_role
from app.modules.categorias.schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.modules.categorias.service import (
    CategoriaNoEncontrada,
    CategoriaService,
    NombreDuplicado,
    get_categoria_service,
)
from app.modules.usuarios.schemas import UserPublic

router = APIRouter(prefix="/categorias", tags=["categorias"])

ServiceDep = Annotated[CategoriaService, Depends(get_categoria_service)]
Admin = Annotated[UserPublic, Depends(require_role(["admin"]))]


@router.get("", response_model=list[CategoriaRead])
def listar(service: ServiceDep):
    return service.listar()


@router.get("/{categoria_id}", response_model=CategoriaRead)
def obtener(categoria_id: int, service: ServiceDep):
    try:
        return service.obtener(categoria_id)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))


@router.post("", response_model=CategoriaRead, status_code=status.HTTP_201_CREATED)
def crear(datos: CategoriaCreate, _admin: Admin, service: ServiceDep):
    try:
        return service.crear(datos)
    except NombreDuplicado as exc:
        raise HTTPException(status.HTTP_409_CONFLICT, detail=str(exc))


@router.put("/{categoria_id}", response_model=CategoriaRead)
def actualizar(categoria_id: int, datos: CategoriaUpdate, _admin: Admin, service: ServiceDep):
    try:
        return service.actualizar(categoria_id, datos)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))
    except NombreDuplicado as exc:
        raise HTTPException(status.HTTP_409_CONFLICT, detail=str(exc))


@router.delete("/{categoria_id}", status_code=status.HTTP_204_NO_CONTENT)
def eliminar(categoria_id: int, _admin: Admin, service: ServiceDep):
    try:
        service.eliminar(categoria_id)
    except CategoriaNoEncontrada as exc:
        raise HTTPException(status.HTTP_404_NOT_FOUND, detail=str(exc))
    return Response(status_code=status.HTTP_204_NO_CONTENT)
