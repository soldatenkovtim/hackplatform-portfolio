from typing import Optional
from app.user.domain.entities.user import User
from app.user.domain.repositories.user_repository import UserRepository
from app.user.application.dto.user_dto import UserCreateDTO
from datetime import datetime
import uuid


class CreateUserUseCase:
    """Use case for creating a new user."""
    
    def __init__(self, user_repository: UserRepository):
        self._user_repository = user_repository
    
    async def execute(self, dto: UserCreateDTO) -> User:
        """Execute create user use case."""
        # Check if user with email already exists
        if await self._user_repository.exists_by_email(dto.email):
            raise ValueError(f"User with email {dto.email} already exists")
        
        # Check if username is taken
        if dto.username and await self._user_repository.exists_by_username(dto.username):
            raise ValueError(f"Username {dto.username} is already taken")
        
        # Create user entity
        user = User(
            id=str(uuid.uuid4()),
            email=dto.email,
            username=dto.username,
            name=dto.name,
            role=dto.role,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow(),
        )
        
        # Save user
        return await self._user_repository.create(user)
