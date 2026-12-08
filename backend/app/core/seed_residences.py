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


async def seed_residences_and_demand():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        count = (await session.execute(select(func.count(Residence.id)))).scalar() or 0
        if count == 0:
            for item in RESIDENCES_DATA:
                session.add(Residence(**item))
            await session.commit()

        demand_count = (await session.execute(select(func.count(UnmetDemand.id)))).scalar() or 0
        if demand_count == 0:
            for city_name, hits in [("Mathura", 4), ("Jaipur", 3), ("Pune", 3), ("Agra", 2)]:
                for _ in range(hits):
                    session.add(UnmetDemand(city=city_name, query_text=f"Inquiry for residence in {city_name}"))
            await session.commit()
