"""
Service de categorías. Reglas: nombre único (también frente a las dadas de baja),
baja lógica y "un registro dado de baja se trata como inexistente".
"""

from app.modules.categorias.models import Categoria
from app.modules.categorias.schemas import CategoriaCreate, CategoriaRead, CategoriaUpdate
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork


class CategoriaNoEncontrada(Exception):
    pass


class NombreDuplicado(Exception):
    pass


class CategoriaService:
    def __init__(self, uow: CategoriaUnitOfWork):
        self.uow = uow

    @staticmethod
    def _activa(cat: Categoria | None) -> Categoria:
        if cat is None or not cat.activo:
            raise CategoriaNoEncontrada("Categoría no encontrada")
        return cat

    def listar(self) -> list[CategoriaRead]:
        with self.uow as uow:
            return [CategoriaRead.model_validate(c) for c in uow.categorias.list_activas()]

    def obtener(self, categoria_id: int) -> CategoriaRead:
        with self.uow as uow:
            cat = self._activa(uow.categorias.get_by_id(categoria_id))
            return CategoriaRead.model_validate(cat)

    def crear(self, datos: CategoriaCreate) -> CategoriaRead:
        with self.uow as uow:
            if uow.categorias.get_by_nombre(datos.nombre):
                raise NombreDuplicado("Ya existe una categoría con ese nombre")
            cat = uow.categorias.add(Categoria(**datos.model_dump()))
            return CategoriaRead.model_validate(cat)

    def actualizar(self, categoria_id: int, datos: CategoriaUpdate) -> CategoriaRead:
        with self.uow as uow:
            cat = self._activa(uow.categorias.get_by_id(categoria_id))
            cambios = datos.model_dump(exclude_unset=True)
            # Solo descripcion admite null (para vaciarla); nombre null se ignora.
            cambios = {k: v for k, v in cambios.items() if v is not None or k == "descripcion"}
            nuevo = cambios.get("nombre")
            if nuevo is not None:
                otra = uow.categorias.get_by_nombre(nuevo)
                if otra is not None and otra.id != cat.id:
                    raise NombreDuplicado("Ya existe una categoría con ese nombre")
            for campo, valor in cambios.items():
                setattr(cat, campo, valor)
            uow.categorias.add(cat)
            return CategoriaRead.model_validate(cat)

    def eliminar(self, categoria_id: int) -> None:
        """Baja lógica. No toca los productos: se dan de baja aparte."""
        with self.uow as uow:
            cat = self._activa(uow.categorias.get_by_id(categoria_id))
            cat.activo = False
            uow.categorias.add(cat)


def get_categoria_service() -> CategoriaService:
    return CategoriaService(CategoriaUnitOfWork())
