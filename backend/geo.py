import ipaddress
import os

import geoip2.database

_DB_PATH = os.getenv("GEOIP_DB_PATH", "/app/data/GeoLite2-City.mmdb")
_EMPTY = {"country": None, "city": None, "lat": None, "lng": None}
_reader = None


def _get_reader():
    # Opened once, then reused. Returns None if the file doesn't exist,
    # so the app still works without geolocation.
    global _reader
    if _reader is None and os.path.exists(_DB_PATH):
        _reader = geoip2.database.Reader(_DB_PATH)
    return _reader


def lookup(ip: str) -> dict:
    try:
        addr = ipaddress.ip_address(ip)
    except ValueError:
        return dict(_EMPTY)
    if not addr.is_global:            # 172.x (Docker), 192.168.x, etc. have no location
        return dict(_EMPTY)
    reader = _get_reader()
    if reader is None:
        return dict(_EMPTY)
    try:
        r = reader.city(ip)
    except Exception:                 # address not in the database
        return dict(_EMPTY)
    return {
        "country": (r.country.name or None),
        "city": (r.city.name or None),
        "lat": r.location.latitude,
        "lng": r.location.longitude,
    }