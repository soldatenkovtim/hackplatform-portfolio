from app.user.domain.repositories.user_repository import UserRepository
from app.user.domain.entities.user import User
from datetime import datetime
import uuid


class SeedUsersUseCase:
    """Use case for seeding initial users (admin, partner, etc.)."""
    
    def __init__(self, user_repository: UserRepository):
        self._user_repository = user_repository
    
    async def execute(self) -> dict:
        """Execute seed users use case."""
        seeded = {
            "admin": False,
            "partner": False,
            "mentor": False,
        }
        
        # Seed admin user
        admin_username = "admin"
        existing_admin = await self._user_repository.get_by_username(admin_username)
        if not existing_admin:
            admin = User(
                id="admin-1",
                email="admin@example.com",
                username=admin_username,
                name="Administrator",
                role="admin",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            await self._user_repository.create(admin)
            seeded["admin"] = True
        
        # Seed partner user
        partner_username = "acme-exchange"
        existing_partner = await self._user_repository.get_by_username(partner_username)
        if not existing_partner:
            partner = User(
                id="partner-1",
                email="partner@example.com",
                username=partner_username,
                name="Acme Exchange",
                role="partner",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            await self._user_repository.create(partner)
            seeded["partner"] = True
        
        # Seed mentor user
        mentor_username = "mentor"
        existing_mentor = await self._user_repository.get_by_username(mentor_username)
        if not existing_mentor:
            mentor = User(
                id="mentor-1",
                email="mentor@example.com",
                username=mentor_username,
                name="Mentor",
                role="mentor",
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow(),
            )
            await self._user_repository.create(mentor)
            seeded["mentor"] = True
        
        return seeded
