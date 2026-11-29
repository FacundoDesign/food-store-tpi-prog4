"""
Router de autenticación: registro, login con cookie HttpOnly, logout y perfil.

El JWT viaja solo en la cookie `access_token`; el cuerpo de la respuesta no lo incluye.
"""

from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Response, status
from fastapi.security import OAuth2PasswordRequestForm

from app.core.config import settings
from app.core.deps import get_current_active_user
from app.modules.auth.schemas import MensajeRespuesta
from app.modules.auth.service import (
    AuthService,
    CredencialesIncorrectas,
    CuentaDesactivada,
    get_auth_service,
)
from app.modules.usuarios.schemas import UserCreate, UserPublic
from app.modules.usuarios.service import UsuarioDuplicado

router = APIRouter(prefix="/auth", tags=["auth"])

ServiceDep = Annotated[AuthService, Depends(get_auth_service)]


@router.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def register(datos: UserCreate, service: ServiceDep):
    try:
        return service.registrar(datos)
    except UsuarioDuplicado as exc:
        raise HTTPException(status.HTTP_409_CONFLICT, detail=str(exc))


@router.post("/token", response_model=MensajeRespuesta)
def login(
    form_data: Annotated[OAuth2PasswordRequestForm, Depends()],
    response: Response,
    service: ServiceDep,
):
    try:
        token = service.login(form_data.username, form_data.password)
    except CredencialesIncorrectas as exc:
        raise HTTPException(
            status.HTTP_401_UNAUTHORIZED,
            detail=str(exc),
            headers={"WWW-Authenticate": "Bearer"},
        )
    except CuentaDesactivada as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, detail=str(exc))

    response.set_cookie(
        key="access_token",
        value=token,
        httponly=True,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        path="/",
    )
    return MensajeRespuesta(message="Login exitoso")


@router.post("/logout", response_model=MensajeRespuesta)
def logout(response: Response):
    # Mismos path, samesite y secure que set_cookie: si no, el navegador no la borra.
    response.delete_cookie(
        key="access_token",
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        path="/",
    )
    return MensajeRespuesta(message="Sesión cerrada")


@router.get("/me", response_model=UserPublic)
def me(current_user: Annotated[UserPublic, Depends(get_current_active_user)]):
    return current_user
