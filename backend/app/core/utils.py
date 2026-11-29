"""Utilidades pequeñas compartidas por los módulos."""

from datetime import datetime, timezone
from zoneinfo import ZoneInfo

from app.core.config import settings


def utcnow() -> datetime:
    """
    Fecha y hora actual en UTC, sin zona horaria (naive). Es la única convención
    de fechas del proyecto: created_at, updated_at y el "hoy" del resumen la usan.
    """
    return datetime.now(timezone.utc).replace(tzinfo=None)


def inicio_de_hoy_utc() -> datetime:
    """Medianoche de hoy en la zona horaria del negocio, expresada en UTC naive."""
    zona = ZoneInfo(settings.TIMEZONE)
    ahora = datetime.now(zona)
    medianoche = ahora.replace(hour=0, minute=0, second=0, microsecond=0)
    return medianoche.astimezone(timezone.utc).replace(tzinfo=None)
