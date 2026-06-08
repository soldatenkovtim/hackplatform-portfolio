from typing import Optional
from app.user.domain.entities.user import User
from app.user.domain.repositories.user_repository import UserRepository


class GetUserByUsernameUseCase:
    """Use case for getting a user by username."""
    
    def __init__(self, user_repository: UserRepository):
        self._user_repository = user_repository
    
    async def execute(self, username: str) -> Optional[User]:
        """Execute get user by username use case."""
        return await self._user_repository.get_by_username(username)
