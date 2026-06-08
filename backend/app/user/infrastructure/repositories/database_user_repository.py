from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.user.domain.entities.user import User
from app.user.domain.repositories.user_repository import UserRepository
from app.user.infrastructure.models.user_model import UserModel


class DatabaseUserRepository(UserRepository):
    """Database implementation of UserRepository."""
    
    def __init__(self, session: AsyncSession):
        self._session = session
    
    def _to_entity(self, model: UserModel) -> User:
        """Convert model to entity."""
        return User(
            id=model.id,
            email=model.email,
            username=model.username,
            name=model.name,
            avatar=model.avatar,
            role=model.role,
            created_at=model.created_at,
            updated_at=model.updated_at,
        )
    
    def _to_model(self, entity: User) -> UserModel:
        """Convert entity to model."""
        return UserModel(
            id=entity.id,
            email=entity.email,
            username=entity.username,
            name=entity.name,
            avatar=entity.avatar,
            role=entity.role,
            created_at=entity.created_at,
            updated_at=entity.updated_at,
        )
    
    async def create(self, user: User) -> User:
        """Create a new user."""
        model = self._to_model(user)
        self._session.add(model)
        await self._session.commit()
        await self._session.refresh(model)
        return self._to_entity(model)
    
    async def get_by_id(self, user_id: str) -> Optional[User]:
        """Get user by ID."""
        result = await self._session.execute(
            select(UserModel).where(UserModel.id == user_id)
        )
        model = result.scalar_one_or_none()
        return self._to_entity(model) if model else None
    
    async def get_by_email(self, email: str) -> Optional[User]:
        """Get user by email."""
        result = await self._session.execute(
            select(UserModel).where(UserModel.email == email)
        )
        model = result.scalar_one_or_none()
        return self._to_entity(model) if model else None
    
    async def get_by_username(self, username: str) -> Optional[User]:
        """Get user by username (case-insensitive)."""
        # SQLite не поддерживает ilike, используем lower() для сравнения
        from sqlalchemy import func
        result = await self._session.execute(
            select(UserModel).where(func.lower(UserModel.username) == username.lower())
        )
        model = result.scalar_one_or_none()
        return self._to_entity(model) if model else None
    
    async def update(self, user: User) -> User:
        """Update user."""
        result = await self._session.execute(
            select(UserModel).where(UserModel.id == user.id)
        )
        model = result.scalar_one()
        
        model.email = user.email
        model.username = user.username
        model.name = user.name
        model.avatar = user.avatar
        model.role = user.role
        model.updated_at = user.updated_at
        
        await self._session.commit()
        await self._session.refresh(model)
        return self._to_entity(model)
    
    async def delete(self, user_id: str) -> bool:
        """Delete user."""
        result = await self._session.execute(
            select(UserModel).where(UserModel.id == user_id)
        )
        model = result.scalar_one_or_none()
        if model:
            await self._session.delete(model)
            await self._session.commit()
            return True
        return False
    
    async def exists_by_email(self, email: str) -> bool:
        """Check if user exists by email."""
        result = await self._session.execute(
            select(UserModel).where(UserModel.email == email)
        )
        return result.scalar_one_or_none() is not None
    
    async def exists_by_username(self, username: str) -> bool:
        """Check if user exists by username (case-insensitive)."""
        # SQLite не поддерживает ilike, используем lower() для сравнения
        from sqlalchemy import func
        result = await self._session.execute(
            select(UserModel).where(func.lower(UserModel.username) == username.lower())
        )
        return result.scalar_one_or_none() is not None
