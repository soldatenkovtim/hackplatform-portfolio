from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional


class UserCreateDTO(BaseModel):
    """DTO for creating a user."""
    email: EmailStr
    username: Optional[str] = None
    name: Optional[str] = None
    role: str = "user"


class UserUpdateDTO(BaseModel):
    """DTO for updating a user."""
    username: Optional[str] = None
    name: Optional[str] = None
    avatar: Optional[str] = None


class UserResponseDTO(BaseModel):
    """DTO for user response."""
    id: str
    email: str
    username: Optional[str] = None
    name: Optional[str] = None
    avatar: Optional[str] = None
    role: str
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
