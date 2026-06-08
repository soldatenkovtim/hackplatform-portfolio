from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.user.application.use_cases.seed_users import SeedUsersUseCase
from app.user.infrastructure.repositories.database_user_repository import DatabaseUserRepository

router = APIRouter()


@router.post("/seed")
async def seed_users(
    db: AsyncSession = Depends(get_db),
):
    """Seed initial users (admin, partner)."""
    repository = DatabaseUserRepository(db)
    use_case = SeedUsersUseCase(repository)
    
    try:
        result = await use_case.execute()
        return {
            "message": "Users seeded successfully",
            "seeded": result
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
