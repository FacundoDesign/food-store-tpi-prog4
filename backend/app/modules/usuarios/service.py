"""
Service de usuarios: listado, activación y desactivación por el admin, y consulta de
un perfil por username (la usa la dependencia de sesión).

Las excepciones de dominio viven aquí; el Router las traduce a códigos HTTP.
"""

from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.unit_of_work import UsuarioUnitOfWork


class UsuarioNoEncontrado(Exception):
    """El usuario pedido no existe."""


class UsuarioDuplicado(Exception):
    """El username o el email ya están registrados."""


class AutoDesactivacion(Exception):
    """Un admin intentó desactivar su propia cuenta."""


class UsuarioService:
    def __init__(self, uow: UsuarioUnitOfWork):
        self.uow = uow

    def obtener_por_username(self, username: str) -> UserPublic | None:
        with self.uow as uow:
            usuario = uow.usuarios.get_by_username(username)
            if usuario is None:
                return None
            return UserPublic.model_validate(usuario)

    def listar(self) -> list[UserPublic]:
        with self.uow as uow:
            return [UserPublic.model_validate(u) for u in uow.usuarios.get_all()]

    def cambiar_estado(
        self, usuario_id: int, desactivar: bool, actor_id: int
    ) -> UserPublic:
        """
        Activa o desactiva una cuenta. Es idempotente: si el estado ya era el pedido,
        no cambia nada y responde igual.
        """
        with self.uow as uow:
            usuario: Usuario | None = uow.usuarios.get_by_id(usuario_id)
            if usuario is None:
                raise UsuarioNoEncontrado("Usuario no encontrado")
            if desactivar and usuario.id == actor_id:
                raise AutoDesactivacion("Un administrador no puede desactivarse a sí mismo")
            usuario.disabled = desactivar
            uow.usuarios.add(usuario)
            return UserPublic.model_validate(usuario)


def get_usuario_service() -> UsuarioService:
    """Dependencia FastAPI: un Service con su propio Unit of Work por petición."""
    return UsuarioService(UsuarioUnitOfWork())
