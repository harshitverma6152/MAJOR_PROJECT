from sqlalchemy.future import select
from sqlalchemy import func
from app.core.database import AsyncSessionLocal, engine, Base
from app.models.entities import Residence, UnmetDemand

RESIDENCES_DATA = [
    {
        "id": "aurelia-twilight-villa",
        "name": "The Aurelia Twilight Villa",
        "city": "Mumbai",
        "locality": "Malabar Hill",
        "latitude": 18.9543,
        "longitude": 72.7985,
        "type": "villa",
        "bedrooms": 6,
        "bathrooms": 7,
        "area_sqft": 9400,
        "price_cr": 18.50,
        "amenities": ["Infinity Reflection Pool", "Private Cypress Courtyard", "Double-Height Glass Salon", "Home Theatre", "Private Elevator", "3-Car Garage"],
        "status": "Available",
        "description": "Cantilevered limestone pavilion with a quiet reflection pool, double-height glass salon, and private cypress courtyard in Malabar Hill.",
        "image": "/images/hero-villa.jpg",
    },
    {
        "id": "sovereign-skyline-penthouse",
        "name": "Sovereign Skyline Penthouse",
        "city": "Mumbai",
        "locality": "Worli Sea Face",
        "latitude": 19.0176,
        "longitude": 72.8162,
        "type": "penthouse",
        "bedrooms": 5,
        "bathrooms": 6,
        "area_sqft": 7800,
        "price_cr": 24.00,
        "amenities": ["360° Sea-Facing Terrace", "Private Elevator Foyer", "Fluted Walnut Library", "Temperature-Controlled Wine Cellar", "Private Spa Suite"],
        "status": "Available",
        "description": "Panoramic city and Arabian Sea vistas framed in fluted dark walnut, brushed brass detailing, and a private elevator foyer at Worli Sea Face.",
        "image": "/images/penthouse-lounge.jpg",
    },
    {
        "id": "villa-azure",
        "name": "Villa Azure",
        "city": "Goa",
        "locality": "Assagao Ridge",
        "latitude": 15.5937,
        "longitude": 73.7764,
        "type": "villa",
        "bedrooms": 5,
        "bathrooms": 6,
        "area_sqft": 8100,
        "price_cr": 14.25,
        "amenities": ["Cliffside Infinity Pool", "Travertine Colonnades", "Olive Grove Garden", "Outdoor Pavilion Dining", "Staff Quarters"],
        "status": "Available",
        "description": "Sunlit travertine arches, mature olive trees, and a cliffside infinity pool overlooking the western horizon in Assagao Ridge, Goa.",
        "image": "/images/coastal-estate.jpg",
    },
    {
        "id": "edelweiss-chalet",
        "name": "Edelweiss Chalet",
        "city": "Shimla",
        "locality": "Mashobra Crest",
        "latitude": 31.1325,
        "longitude": 77.2297,
        "type": "chalet",
        "bedrooms": 4,
        "bathrooms": 5,
        "area_sqft": 6200,
        "price_cr": 11.80,
        "amenities": ["Heated Stone Terrace", "Cedar & Glass Conservatory", "Private Wine Cellar", "Wood-Burning Hearth", "Helipad Access Nearby"],
        "status": "Available",
        "description": "Charred cedar and structural glass sanctuary set above pine valleys with a heated stone terrace and cellar in Mashobra Crest, Shimla.",
        "image": "/images/alpine-chalet.jpg",
    },
    {
        "id": "solstice-mansion",
        "name": "Solstice Mansion",
        "city": "Gurugram",
        "locality": "DLF Camellias Enclave",
        "latitude": 28.4426,
        "longitude": 77.0975,
        "type": "mansion",
        "bedrooms": 6,
        "bathrooms": 7,
        "area_sqft": 10200,
        "price_cr": 21.40,
        "amenities": ["Black-Stone Reflection Pond", "Golf Course Frontage", "Private Wellness Club", "Automated Smart Glass", "6-Car Basement"],
        "status": "Available",
        "description": "Architectural concrete and bronze glass estate anchored around a calm black-stone courtyard pond in DLF Camellias Enclave, Gurugram.",
        "image": "/images/desert-estate.jpg",
    },
    {
        "id": "the-belvedere",
        "name": "The Belvedere",
        "city": "Bengaluru",
        "locality": "Sadashivanagar",
        "latitude": 13.0068,
        "longitude": 77.5813,
        "type": "residence",
        "bedrooms": 5,
        "bathrooms": 6,
        "area_sqft": 7450,
        "price_cr": 16.10,
        "amenities": ["Museum-Grade Art Vault", "Travertine Gallery Foyer", "Sculptural Bronze Staircase", "Landscaped Atrium", "Solar Microgrid"],
        "status": "Available",
        "description": "Travertine gallery foyer, sculptural bronze staircase, and climate-controlled private collection wing in Sadashivanagar, Bengaluru.",
        "image": "/images/marble-foyer.jpg",
    },
]

_EXTRA_HUBS = [
    # India
    ("Mumbai", ["Bandra West", "Juhu", "Pali Hill", "Cuffe Parade"], 19.06, 72.83, "villa", "/images/hero-villa.jpg"),
    ("Delhi", ["Lutyens Bungalow Zone", "Jor Bagh", "Vasant Vihar", "Golf Links"], 28.60, 77.21, "mansion", "/images/desert-estate.jpg"),
    ("Gurugram", ["Golf Course Road", "DLF Phase 5", "Sohna Ridge"], 28.44, 77.09, "penthouse", "/images/penthouse-lounge.jpg"),
    ("Bengaluru", ["Indiranagar", "Lavelle Road", "Koramangala"], 12.97, 77.60, "residence", "/images/marble-foyer.jpg"),
    ("Goa", ["Vagator Cliff", "Reis Magos", "Siolim Riverfront"], 15.58, 73.76, "villa", "/images/coastal-estate.jpg"),
    ("Hyderabad", ["Jubilee Hills", "Banjara Hills", "Kokapet"], 17.42, 78.41, "mansion", "/images/hero-villa.jpg"),
    ("Pune", ["Koregaon Park", "Boat Club Road", "Kalyani Nagar"], 18.53, 73.89, "villa", "/images/marble-foyer.jpg"),
    ("Jaipur", ["Civil Lines", "C-Scheme", "Amer Foothills"], 26.91, 75.79, "mansion", "/images/desert-estate.jpg"),
    ("Udaipur", ["Fateh Sagar", "Lake Pichola", "Sajjangarh"], 24.58, 73.68, "villa", "/images/coastal-estate.jpg"),
    ("Shimla", ["Kufri Crest", "Chotta Shimla", "Naldehra"], 31.11, 77.21, "chalet", "/images/alpine-chalet.jpg"),
    # International
    ("Dubai", ["Palm Jumeirah", "Emirates Hills", "Downtown Burj"], 25.11, 55.14, "villa", "/images/hero-villa.jpg"),
    ("London", ["Mayfair", "Knightsbridge", "Belgravia", "Kensington"], 51.51, -0.15, "penthouse", "/images/penthouse-lounge.jpg"),
    ("Singapore", ["Sentosa Cove", "Orchard Boulevard", "Bukit Timah"], 1.25, 103.82, "penthouse", "/images/penthouse-lounge.jpg"),
    ("New York", ["Upper East Side", "Tribeca", "Central Park South"], 40.77, -73.96, "penthouse", "/images/penthouse-lounge.jpg"),
    ("Paris", ["16th Arrondissement", "Saint-Germain", "Champ de Mars"], 48.86, 2.29, "residence", "/images/marble-foyer.jpg"),
    ("Zurich", ["Zürichberg", "Goldküste", "Seefeld"], 47.37, 8.55, "chalet", "/images/alpine-chalet.jpg"),
    ("Tokyo", ["Minato-ku", "Azabujuban", "Shoto"], 35.65, 139.73, "residence", "/images/desert-estate.jpg"),
    ("Sydney", ["Point Piper", "Vaucluse", "Mosman"], -33.86, 151.25, "villa", "/images/coastal-estate.jpg"),
    ("Monaco", ["Monte Carlo", "Larvotto", "Fontvieille"], 43.74, 7.42, "penthouse", "/images/coastal-estate.jpg"),
    ("Beverly Hills", ["Trousdale Estates", "Holmby Hills", "Bel Air"], 34.08, -118.40, "mansion", "/images/hero-villa.jpg"),
]

_PREFIXES = ["Aurelia", "Sovereign", "Imperial", "Belmont", "Veridian", "Celeste", "Grand", "Solitaire", "Regent", "Meridian"]
_SUFFIXES = ["Pavilion", "Terraces", "Sanctuary", "Manor", "Sky Residence", "Estate", "Villa", "Crest", "Gallery", "Enclave"]

for idx in range(100):
    city, locs, lat, lon, ptype, img = _EXTRA_HUBS[idx % len(_EXTRA_HUBS)]
    loc = locs[idx % len(locs)]
    name = f"{_PREFIXES[idx % len(_PREFIXES)]} {loc.split()[0]} {_SUFFIXES[(idx // 3) % len(_SUFFIXES)]}"
    price_cr = round(12.0 + (idx % 28) * 1.45, 2)
    beds = 4 + (idx % 4)
    sqft = 4800 + (idx % 12) * 520
    RESIDENCES_DATA.append({
        "id": f"estate-{101 + idx}",
        "name": name,
        "city": city,
        "locality": loc,
        "latitude": round(lat + (idx % 5) * 0.004, 4),
        "longitude": round(lon + (idx % 5) * 0.004, 4),
        "type": ptype,
        "bedrooms": beds,
        "bathrooms": beds + 1,
        "area_sqft": sqft,
        "price_cr": price_cr,
        "amenities": ["Private Concierge", "24/7 Security", "Smart Climate", "Landscaped Terrace"],
        "status": "Available",
        "description": f"Curated {ptype} in {loc}, {city} offering {beds} suites across {sqft:,} sq.ft with private concierge access.",
        "image": img,
    })


async def seed_residences_and_demand():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        existing_ids = set((await session.execute(select(Residence.id))).scalars().all())
        added = 0
        for item in RESIDENCES_DATA:
            if item["id"] not in existing_ids:
                session.add(Residence(**item))
                added += 1
        if added:
            await session.commit()

        demand_count = (await session.execute(select(func.count(UnmetDemand.id)))).scalar() or 0
        if demand_count == 0:
            for city_name, hits in [("Mathura", 4), ("Jaipur", 3), ("Pune", 3), ("Agra", 2)]:
                for _ in range(hits):
                    session.add(UnmetDemand(city=city_name, query_text=f"Inquiry for residence in {city_name}"))
            await session.commit()
