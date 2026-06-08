from typing import Optional
from app.user.domain.repositories.user_repository import UserRepository


class CheckUsernameUseCase:
    """Use case for checking if username is available."""
    
    def __init__(self, user_repository: UserRepository):
        self._user_repository = user_repository
    
    async def execute(self, username: str, current_user_id: Optional[str] = None) -> dict:
        """Execute check username use case."""
        # Validate format
        if not username or len(username) < 3:
            return {
                "available": False,
                "error": "Username must be at least 3 characters"
            }
        
        if len(username) > 20:
            return {
                "available": False,
                "error": "Username must be at most 20 characters"
            }
        
        if not username.replace('_', '').isalnum():
            return {
                "available": False,
                "error": "Username can only contain letters, numbers, and underscores"
            }
        
        # Check if username exists
        existing_user = await self._user_repository.get_by_username(username.lower())
        
        # If checking for current user, allow if it's their own username
        if existing_user and current_user_id:
            if existing_user.id == current_user_id:
                return {
                    "available": True,
                    "error": None
                }
        
        # Username is available if no user found
        is_available = existing_user is None
        
        return {
            "available": is_available,
            "error": None if is_available else "This username is already taken"
        }
