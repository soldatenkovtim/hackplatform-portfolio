from dataclasses import dataclass
from datetime import datetime
from typing import Optional


@dataclass
class User:
    """User entity - domain model."""
    
    id: str
    email: str
    username: Optional[str] = None
    name: Optional[str] = None
    avatar: Optional[str] = None
    role: str = "user"
    created_at: datetime = None
    updated_at: datetime = None
    
    def __post_init__(self):
        """Initialize timestamps if not provided."""
        if self.created_at is None:
            self.created_at = datetime.utcnow()
        if self.updated_at is None:
            self.updated_at = datetime.utcnow()
    
    def update_name(self, name: str) -> None:
        """Update user name."""
        if not name or not name.strip():
            raise ValueError("Name cannot be empty")
        self.name = name.strip()
        self.updated_at = datetime.utcnow()
    
    def update_username(self, username: str) -> None:
        """Update username."""
        if not username or not username.strip():
            raise ValueError("Username cannot be empty")
        if len(username) < 3:
            raise ValueError("Username must be at least 3 characters")
        self.username = username.strip().lower()
        self.updated_at = datetime.utcnow()
    
    def is_admin(self) -> bool:
        """Check if user is admin."""
        return self.role == "admin"
    
    def is_partner(self) -> bool:
        """Check if user is partner."""
        return self.role == "partner"
    
    def is_mentor(self) -> bool:
        """Check if user is mentor."""
        return self.role == "mentor"