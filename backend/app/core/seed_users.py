import asyncio
import os
import sys

# Ensure backend directory is in pythonpath
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.core.database import AsyncSessionLocal, engine, Base
from app.core.security import get_password_hash
from app.models.entities import User
from sqlalchemy.future import select

async def seed_users():
    # Ensure tables exist
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async with AsyncSessionLocal() as session:
        # Check if admin already exists
        result = await session.execute(select(User).where(User.email == "admin@leadpulse.ai"))
        if not result.scalar_one_or_none():
            admin = User(
                email="admin@leadpulse.ai",
                hashed_password=get_password_hash("LeadPulseAdmin2026!"),
                full_name="Chief Analytics Officer",
                role="admin"
            )
            manager = User(
                email="manager@leadpulse.ai",
                hashed_password=get_password_hash("LeadPulseManager2026!"),
                full_name="Real Estate Sales Director",
                role="sales_manager"
            )
            agent = User(
                email="agent@leadpulse.ai",
                hashed_password=get_password_hash("LeadPulseAgent2026!"),
                full_name="Priority Wealth & Property Advisor",
                role="agent"
            )
            session.add_all([admin, manager, agent])
            await session.commit()
            print("Successfully seeded initial users: admin@leadpulse.ai, manager@leadpulse.ai, agent@leadpulse.ai")
        else:
            print("Users already seeded.")

if __name__ == "__main__":
    asyncio.run(seed_users())
