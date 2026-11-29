"""
Carga inicial idempotente: admin, categorías y productos.

Ejecución: python -m app.db.seed   (se puede correr varias veces sin duplicar nada).
"""

from app.core.database import create_all_tables
from app.core.security import hash_password
from app.core.unit_of_work import UnitOfWork
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.modules.usuarios.models import Usuario
from sqlmodel import select

CATEGORIAS = {
    "Hamburguesas": "Hamburguesas artesanales",
    "Pizzas": "Pizzas al horno de piedra",
    "Bebidas": "Gaseosas, aguas y jugos",
}

PRODUCTOS = [
    ("Hamburguesa clásica", "Carne, queso, lechuga y tomate", 5500.0, 25, "Hamburguesas"),
    ("Hamburguesa doble", "Doble carne y cheddar", 7200.0, 20, "Hamburguesas"),
    ("Hamburguesa vegana", "Medallón de legumbres", 6300.0, 15, "Hamburguesas"),
    ("Pizza muzzarella", "Salsa de tomate y muzzarella", 8000.0, 15, "Pizzas"),
    ("Pizza napolitana", "Muzzarella, tomate y ajo", 9200.0, 12, "Pizzas"),
    ("Gaseosa cola 500 ml", "Bebida cola", 1800.0, 60, "Bebidas"),
    ("Agua mineral 500 ml", "Sin gas", 1200.0, 60, "Bebidas"),
    ("Jugo de naranja", "Exprimido natural", 2500.0, 30, "Bebidas"),
]


class _SeedUoW(UnitOfWork):
    def _crear_repositorios(self, session):
        pass


def run() -> None:
    create_all_tables()
    with _SeedUoW() as uow:
        s = uow.session
        if not s.exec(select(Usuario).where(Usuario.username == "admin")).first():
            s.add(
                Usuario(
                    username="admin",
                    full_name="Administrador",
                    email="admin@foodstore.com",
                    hashed_password=hash_password("Admin1234!"),
                    role="admin",
                )
            )
        ids: dict[str, int] = {}
        for nombre, desc in CATEGORIAS.items():
            cat = s.exec(select(Categoria).where(Categoria.nombre == nombre)).first()
            if cat is None:
                cat = Categoria(nombre=nombre, descripcion=desc)
                s.add(cat)
                s.flush()
            ids[nombre] = cat.id
        for nombre, desc, precio, stock, cat in PRODUCTOS:
            if not s.exec(select(Producto).where(Producto.nombre == nombre)).first():
                s.add(
                    Producto(
                        categoria_id=ids[cat],
                        nombre=nombre,
                        descripcion=desc,
                        precio_base=precio,
                        stock=stock,
                    )
                )
    print("Seed completado. Admin: admin / Admin1234!")


if __name__ == "__main__":
    run()
