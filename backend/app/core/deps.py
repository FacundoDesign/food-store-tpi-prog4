"""
Dependencias de autenticación y autorización.

    cookie access_token -> get_current_user -> get_current_active_user -> require_role

Códigos: 401 sin sesión válida; 400 cuenta desactivada; 403 rol no permitido.
El usuario y su rol se leen de la base en cada petición: una baja o un cambio de rol
rige de inmediato, sin esperar a que venza el token.
"""

from typing import Annotated

from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer

from app.core.security import decode_access_token
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioService, get_usuario_service


class OAuth2PasswordBearerWithCookie(OAuth2PasswordBearer):
    """Lee el token solo de la cookie HttpOnly; el encabezado Authorization no se acepta."""

    async def __call__(self, request: Request) -> str | None:
        token = request.cookies.get("access_token")
        if not token:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="No autenticado",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return token


oauth2_scheme = OAuth2PasswordBearerWithCookie(tokenUrl="/api/v1/auth/token")


def get_current_user(
    token: Annotated[str, Depends(oauth2_scheme)],
    service: Annotated[UsuarioService, Depends(get_usuario_service)],
) -> UserPublic:
    """Valida el JWT y carga al usuario desde la base."""
    credenciales_invalidas = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciales inválidas o token expirado",
        headers={"WWW-Authenticate": "Bearer"},
    )
    payload = decode_access_token(token)
    if payload is None or payload.get("sub") is None:
        raise credenciales_invalidas

    usuario = service.obtener_por_username(payload["sub"])
    if usuario is None:
        raise credenciales_invalidas
    return usuario


def get_current_active_user(
    current_user: Annotated[UserPublic, Depends(get_current_user)],
) -> UserPublic:
    """Rechaza con 400 a los usuarios dados de baja."""
    if current_user.disabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cuenta de usuario desactivada",
        )
    return current_user


def require_role(allowed_roles: list[str]):
    """Fábrica de dependencias: 403 si el rol del usuario no está permitido."""

    def role_checker(
        current_user: Annotated[UserPublic, Depends(get_current_active_user)],
    ) -> UserPublic:
        if current_user.role not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=(
                    "Permisos insuficientes. "
                    f"Se requiere uno de los roles: {', '.join(allowed_roles)}"
                ),
            )
        return current_user

    return role_checker
