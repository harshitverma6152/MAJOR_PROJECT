import random

REAL_ESTATE_CITIES = [
    {"city": "Mumbai", "tier": "Tier 1", "min_budget": 8000000, "max_budget": 50000000},
    {"city": "Bengaluru", "tier": "Tier 1", "min_budget": 6000000, "max_budget": 35000000},
    {"city": "Delhi NCR", "tier": "Tier 1", "min_budget": 7000000, "max_budget": 45000000},
    {"city": "Hyderabad", "tier": "Tier 1", "min_budget": 5000000, "max_budget": 30000000},
    {"city": "Pune", "tier": "Tier 2", "min_budget": 4500000, "max_budget": 22000000},
    {"city": "Chennai", "tier": "Tier 1", "min_budget": 5500000, "max_budget": 28000000},
    {"city": "Ahmedabad", "tier": "Tier 2", "min_budget": 3500000, "max_budget": 18000000},
    {"city": "Kolkata", "tier": "Tier 2", "min_budget": 3000000, "max_budget": 16000000},
    {"city": "Chandigarh", "tier": "Tier 2", "min_budget": 4000000, "max_budget": 20000000},
    {"city": "Jaipur", "tier": "Tier 2", "min_budget": 3000000, "max_budget": 15000000},
    {"city": "Indore", "tier": "Tier 3", "min_budget": 2500000, "max_budget": 12000000},
    {"city": "Coimbatore", "tier": "Tier 3", "min_budget": 2500000, "max_budget": 11000000}
]

PROPERTY_TYPES = [
    "2 BHK Luxury Apartment",
    "3 BHK Premium High-Rise",
    "4 BHK Penthouse",
    "Independent Gated Villa",
    "Commercial Office Space",
    "Studio Apartment",
    "Plot / Land Parcel"
]

FINANCE_PRODUCTS = [
    "Home Loan Balance Transfer",
    "New Home Construction Loan",
    "Commercial Property Mortgage",
    "High-Ticket Personal Loan",
    "Mutual Fund SIP Wealth Portfolio",
    "Term Life & Asset Protection Insurance"
]

OCCUPATIONS = [
    "Software Engineering Director",
    "Senior Corporate Executive",
    "Business Owner / Merchant",
    "Chartered Accountant / Consultant",
    "Medical Specialist / Doctor",
    "Product Manager / Tech Lead",
    "Government Class-1 Officer",
    "Civil Contractor / Builder"
]

INCOME_BANDS = [
    "₹10L - ₹18L PA",
    "₹18L - ₹30L PA",
    "₹30L - ₹50L PA",
    "₹50L - ₹1Cr PA",
    "₹1Cr+ PA"
]

SOURCE_CHANNELS = [
    "Google Ads (Search)",
    "Meta (Instagram/FB)",
    "Organic Search",
    "WhatsApp Inbound",
    "Property Portal (MagicBricks/99acres)",
    "Referral Network"
]

FIRST_NAMES = [
    "Aarav", "Rohan", "Vikram", "Aditya", "Neha", "Pooja", "Ananya", "Karan",
    "Rahul", "Siddharth", "Priya", "Sneha", "Amit", "Varun", "Isha", "Manish",
    "Shreya", "Naveen", "Divya", "Gaurav", "Ritika", "Sameer", "Tanvi", "Arjun"
]

LAST_NAMES = [
    "Sharma", "Verma", "Mehta", "Patel", "Reddy", "Iyer", "Nair", "Kulkarni",
    "Deshmukh", "Singhania", "Bansal", "Gupta", "Malhotra", "Kapoor", "Joshi", "Bhatia"
]

def generate_lead_profile(vertical: str):
    first = random.choice(FIRST_NAMES)
    last = random.choice(LAST_NAMES)
    full_name = f"{first} {last}"
    email = f"{first.lower()}.{last.lower()}{random.randint(10, 999)}@example.com"
    phone = f"+91 {random.randint(70000, 99999)} {random.randint(10000, 99999)}"
    
    city_data = random.choice(REAL_ESTATE_CITIES)
    occupation = random.choice(OCCUPATIONS)
    income = random.choice(INCOME_BANDS)
    channel = random.choice(SOURCE_CHANNELS)
    
    budget_min = city_data["min_budget"] * random.uniform(0.8, 1.2)
    budget_max = city_data["max_budget"] * random.uniform(0.8, 1.3)

    return {
        "full_name": full_name,
        "email": email,
        "phone": phone,
        "city": city_data["city"],
        "city_tier": city_data["tier"],
        "occupation": occupation,
        "income_band": income,
        "budget_min": round(budget_min, -4),
        "budget_max": round(budget_max, -4),
        "source_channel": channel,
        "vertical": vertical
    }
