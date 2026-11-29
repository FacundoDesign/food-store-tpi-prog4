"""
Unit of Work base.

Es el ÚNICO lugar del proyecto donde se confirma o se revierte una transacción:

    with self.uow as uow:
        ...              # el Service trabaja con los repositorios de `uow`
    # __exit__: sin excepción -> commit; con excepción -> rollback; siempre close.

Cada módulo define su propia subclase y expone los repositorios que necesita sobre
la misma sesión (misma transacción). Una subclase solo implementa
`_crear_repositorios`.
"""

from typing import Callable

from sqlmodel import Session

from app.core import database


class UnitOfWork:
    def __init__(self, factory: Callable[[], Session] | None = None):
        # Se busca la fábrica al momento de usarla (no al importar) para que las
        # pruebas puedan reemplazar el engine sin tocar el código.
        self._factory = factory
        self.session: Session | None = None

    def __enter__(self):
        factory = self._factory or database.session_factory
        self.session = factory()
        self._crear_repositorios(self.session)
        return self

    def _crear_repositorios(self, session: Session) -> None:
        """Las subclases crean aquí sus repositorios con la sesión recibida."""

    def __exit__(self, exc_type, exc_val, exc_tb):
        assert self.session is not None
        try:
            if exc_type is None:
                self.session.commit()
            else:
                self.session.rollback()
        finally:
            self.session.close()
