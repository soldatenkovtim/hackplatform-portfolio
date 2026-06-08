from typing import Optional
from app.user.domain.entities.user import User
from app.user.domain.repositories.user_repository import UserRepository
from app.user.application.dto.user_dto import UserUpdateDTO


class UpdateUserUseCase:
    """Use case for updating a user."""
    
    def __init__(self, user_repository: UserRepository):
        self._user_repository = user_repository
    
    async def execute(self, user_id: str, dto: UserUpdateDTO) -> User:
        """Execute update user use case."""
        # Get existing user
        user = await self._user_repository.get_by_id(user_id)
        if not user:
            raise ValueError(f"User with id {user_id} not found")
        
        # Check if username is taken (if changing)
        if dto.username and dto.username != user.username:
            if await self._user_repository.exists_by_username(dto.username):
                raise ValueError(f"Username {dto.username} is already taken")
            
            # Validate username format
            if not dto.username or len(dto.username) < 3:
                raise ValueError("Username must be at least 3 characters")
            if len(dto.username) > 20:
                raise ValueError("Username must be at most 20 characters")
            if not dto.username.replace('_', '').isalnum():
                raise ValueError("Username can only contain letters, numbers, and underscores")
        
        # Update user fields
        if dto.username is not None:
            user.update_username(dto.username)
        if dto.name is not None:
            user.update_name(dto.name)
        if dto.avatar is not None:
            user.avatar = dto.avatar
        
        # Save updated user
        return await self._user_repository.update(user)
