"""
Service de autenticación: registro y login.

Usa el modelo Usuario y el Unit of Work del módulo usuarios.
"""

from app.core.security import create_access_token, hash_password, verify_password
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserCreate, UserPublic
from app.modules.usuarios.service import UsuarioDuplicado
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class CredencialesIncorrectas(Exception):
    """Usuario inexistente o contraseña incorrecta (mismo mensaje en ambos casos)."""


class CuentaDesactivada(Exception):
    """La cuenta existe y la contraseña es correcta, pero está dada de baja."""


class AuthService:
    def __init__(self, uow: UsuarioUnitOfWork):
        self.uow = uow

    def registrar(self, datos: UserCreate) -> UserPublic:
        """Crea un usuario con rol `user`. El rol nunca lo decide el cliente."""
        with self.uow as uow:
            if uow.usuarios.get_by_username(datos.username):
                raise UsuarioDuplicado("El nombre de usuario ya está en uso")
            if uow.usuarios.get_by_email(datos.email):
                raise UsuarioDuplicado("El email ya está registrado")

            usuario = Usuario(
                username=datos.username,
                full_name=datos.full_name,
                email=datos.email,
                hashed_password=hash_password(datos.password),
                role="user",
            )
            uow.usuarios.add(usuario)
            return UserPublic.model_validate(usuario)

    def login(self, username: str, password: str) -> str:
        """
        Valida las credenciales y devuelve el JWT. Se verifica la contraseña ANTES de
        mirar si la cuenta está desactivada, para no revelar qué usuarios existen.
        """
        with self.uow as uow:
            usuario = uow.usuarios.get_by_username(username)
            if usuario is None or not verify_password(password, usuario.hashed_password):
                raise CredencialesIncorrectas("Credenciales incorrectas")
            if usuario.disabled:
                raise CuentaDesactivada("Cuenta de usuario desactivada")
            return create_access_token(data={"sub": usuario.username, "role": usuario.role})


def get_auth_service() -> AuthService:
    return AuthService(UsuarioUnitOfWork())
