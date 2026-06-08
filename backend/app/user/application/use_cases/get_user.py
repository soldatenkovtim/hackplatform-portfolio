from typing import Optional
from app.user.domain.entities.user import User
from app.user.domain.repositories.user_repository import UserRepository


class GetUserUseCase:
    """Use case for getting a user."""
    
    def __init__(self, user_repository: UserRepository):
        self._user_repository = user_repository
    
    async def execute(self, user_id: str) -> Optional[User]:
        """Execute get user use case."""
        return await self._user_repository.get_by_id(user_id)
