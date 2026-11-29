# Food Store — TPI Programación 4 (UTN, TUP a Distancia)

Alumno: Facundo Archiria - Profesor: Luciano Chiroli - Comision: 7 

Sistema de pedidos de comida: API REST (FastAPI + SQLModel + PostgreSQL) y frontend (React + TypeScript).

- **Repositorio:** https://github.com/FacundoDesign/food-store-tpi-prog4
- **Video de presentación:** https://drive.google.com/drive/folders/1apu_EPmNG6DvAQUtMy9_vK2EJLFN78Q_

## Requisitos
- Python 3.11 a 3.13 (SQLModel 0.0.22 no funciona con 3.14)
- Node.js 20.19 o superior y pnpm
- PostgreSQL 15 o superior (para desarrollo rápido alcanza con SQLite)

## Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env        # editar DATABASE_URL y SECRET_KEY
python -m app.db.seed       # idempotente: admin, 3 categorías y 8 productos
uvicorn app.main:app --reload
```
Documentación interactiva: http://localhost:8000/docs y /redoc. Todos los endpoints están bajo `/api/v1`.

**Base de datos PostgreSQL:** crear la base antes de ejecutar (`createdb foodstore_db`) y apuntar `DATABASE_URL` a ella.
Las tablas se crean solas al iniciar. Para solo probar: `DATABASE_URL=sqlite:///./foodstore.db`.

### Variables de entorno (`backend/.env`)
| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Conexión a la base |
| `SECRET_KEY` | Firma del JWT, mínimo 32 caracteres (`python -c "import secrets; print(secrets.token_urlsafe(48))"`) |
| `ALGORITHM` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `30` |
| `TIMEZONE` | Zona horaria del negocio; define qué es "hoy" en el resumen (default `America/Argentina/Buenos_Aires`) |
| `FRONTEND_ORIGIN` | `http://localhost:5173` |
| `COOKIE_SECURE` | `false` en desarrollo, `true` bajo HTTPS |

### Usuario del seed
`admin` / `Admin1234!` (rol admin). Cambiar la contraseña fuera de entornos de desarrollo.

### Pruebas
```bash
pip install pytest httpx
pytest            # usa SQLite por defecto; con DATABASE_URL=postgresql://... corre sobre PostgreSQL
```
Cubren autenticación y códigos 401/400/403, catálogo con baja lógica, RN-01 a RN-06, rollback total ante un ítem inválido, descuento y restitución de stock, doble cancelación y resumen.

## Frontend
```bash
cd frontend
cp .env.example .env        # VITE_API_URL=http://localhost:8000/api/v1
pnpm install
pnpm dev                    # http://localhost:5173
pnpm build
```
Rutas principales: `/` catálogo, `/carrito`, `/checkout`, `/mis-pedidos`, `/admin/resumen`.

Abrir siempre `http://localhost:5173` (no `127.0.0.1`): la cookie de sesión y CORS dependen del origen exacto.

## Decisiones de diseño
- **Capas:** Router → Service → Unit of Work → Repository → Model. El commit/rollback/close vive solo en `UnitOfWork.__exit__`; los servicios abren `with self.uow as uow:` y devuelven el schema dentro del bloque.
- **Sesión:** JWT en cookie HttpOnly `access_token`; el frontend nunca lo lee ni lo guarda (el store solo guarda el perfil y se revalida con `/auth/me`). El rol y el estado `disabled` se leen de la base en cada petición.
- **Pedidos:** creación transaccional (stock verificado, descontado y línea creada en la misma iteración, con bloqueo `FOR UPDATE` en orden de id); `DetallePedido` guarda copia de nombre y precio; cancelar restituye el stock en la misma transacción; mapa de transiciones como diccionario en el Service.
- **Baja lógica:** un registro dado de baja se trata como inexistente (404). El nombre de una categoría dada de baja sigue ocupado, y sus productos no se ocultan: se dan de baja aparte.
- **Montos:** `float` redondeado a 2 decimales, según el enunciado.

## Limitaciones conocidas
- Las tablas se crean con `create_all`; no hay migraciones (cambiar un modelo requiere recrear la base).
- Sin pasarela de pago, ni historial de estados, ni direcciones guardadas (fuera de alcance del enunciado).
- El carrito guarda precios solo para mostrar; el precio real lo calcula el servidor al confirmar.
