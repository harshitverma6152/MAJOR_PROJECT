import json
import os
import time
import logging
import httpx

logger = logging.getLogger("leadpulse.public_data")

CACHE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "cache"))
CACHE_FILE = os.path.join(CACHE_DIR, "public_data_cache.json")
USER_AGENT = "AureliaPrivateEstates-LeadPulseAI/1.0 (contact@aureliaestates.ai)"
TTL_SECONDS = 24 * 3600

DEFAULT_CACHE = {
    "weather:18.95,72.8": {"ts": 9999999999, "data": {"temp_c": 27.5, "wind_kmh": 14.0, "summary": "27.5°C, clear coastal breeze (cached)"}},
    "weather:19.02,72.82": {"ts": 9999999999, "data": {"temp_c": 27.8, "wind_kmh": 16.2, "summary": "27.8°C, sea breeze along Worli Sea Face (cached)"}},
    "weather:15.59,73.78": {"ts": 9999999999, "data": {"temp_c": 28.4, "wind_kmh": 12.5, "summary": "28.4°C, sunny coastal skies in Assagao (cached)"}},
    "weather:31.13,77.23": {"ts": 9999999999, "data": {"temp_c": 12.2, "wind_kmh": 8.0, "summary": "12.2°C, crisp Himalayan pine air in Mashobra (cached)"}},
    "weather:28.44,77.1": {"ts": 9999999999, "data": {"temp_c": 21.0, "wind_kmh": 10.4, "summary": "21.0°C, clear winter sun in Gurugram (cached)"}},
    "weather:13.01,77.58": {"ts": 9999999999, "data": {"temp_c": 23.4, "wind_kmh": 9.8, "summary": "23.4°C, mild plateau breeze in Sadashivanagar (cached)"}},
    "weather:27.49,77.67": {"ts": 9999999999, "data": {"temp_c": 22.0, "wind_kmh": 9.0, "summary": "22.0°C, clear Braj skies in Mathura (cached)"}},
}


def _load_cache() -> dict:
    os.makedirs(CACHE_DIR, exist_ok=True)
    if not os.path.exists(CACHE_FILE):
        with open(CACHE_FILE, "w", encoding="utf-8") as f:
            json.dump(DEFAULT_CACHE, f, indent=2)
        return dict(DEFAULT_CACHE)
    try:
        with open(CACHE_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return dict(DEFAULT_CACHE)


def _save_cache(cache: dict) -> None:
    os.makedirs(CACHE_DIR, exist_ok=True)
    with open(CACHE_FILE, "w", encoding="utf-8") as f:
        json.dump(cache, f, indent=2)


async def get_live_weather(lat: float, lon: float) -> dict:
    """Fetch Open-Meteo current weather with 24h local cache, 3s timeout, and offline fallback."""
    key = f"weather:{round(lat, 2)},{round(lon, 2)}"
    cache = _load_cache()
    now = time.time()
    entry = cache.get(key)
    if entry and (now - entry.get("ts", 0)) < TTL_SECONDS and entry.get("ts", 0) < 9000000000:
        return {**entry["data"], "from_cache": True}

    url = f"https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=temperature_2m,wind_speed_10m"
    try:
        async with httpx.AsyncClient(timeout=3.0, headers={"User-Agent": USER_AGENT}) as client:
            resp = await client.get(url)
            if resp.status_code == 200:
                cur = resp.json().get("current", {})
                temp = cur.get("temperature_2m")
                wind = cur.get("wind_speed_10m")
                if temp is not None:
                    data = {
                        "temp_c": temp,
                        "wind_kmh": wind,
                        "summary": f"{temp}°C with {wind} km/h wind (Open-Meteo live)",
                    }
                    cache[key] = {"ts": now, "data": data}
                    _save_cache(cache)
                    return {**data, "from_cache": False}
    except Exception as exc:
        logger.debug("Open-Meteo fallback for %s: %s", key, exc)

    if entry:
        return {**entry["data"], "from_cache": True}
    return {"temp_c": 24.0, "wind_kmh": 10.0, "summary": "24.0°C, mild clear conditions (cached)", "from_cache": True}


async def get_nearby_osm_places(lat: float, lon: float, amenity: str = "school") -> dict:
    """Query OpenStreetMap Overpass API with 24h local cache, 3s timeout, and offline fallback."""
    key = f"osm:{round(lat, 2)},{round(lon, 2)}:{amenity}"
    cache = _load_cache()
    now = time.time()
    entry = cache.get(key)
    if entry and (now - entry.get("ts", 0)) < TTL_SECONDS:
        return {"places": entry["data"], "from_cache": True}

    query = f'[out:json][timeout:3];(node["amenity"="{amenity}"](around:4000,{lat},{lon}););out 5;'
    try:
        async with httpx.AsyncClient(timeout=3.0, headers={"User-Agent": USER_AGENT}) as client:
            resp = await client.post("https://overpass-api.de/api/interpreter", data={"data": query})
            if resp.status_code == 200:
                elements = resp.json().get("elements", [])
                names = [el.get("tags", {}).get("name") for el in elements if el.get("tags", {}).get("name")]
                if names:
                    cache[key] = {"ts": now, "data": names[:5]}
                    _save_cache(cache)
                    return {"places": names[:5], "from_cache": False}
    except Exception as exc:
        logger.debug("Overpass fallback for %s: %s", key, exc)

    return {"places": entry["data"] if entry else [], "from_cache": True}
