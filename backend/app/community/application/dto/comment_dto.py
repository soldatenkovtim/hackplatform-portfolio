from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List


class CommentCreateDTO(BaseModel):
    """DTO for creating a comment."""
    topic_id: Optional[str] = None
    post_id: Optional[str] = None
    parent_id: Optional[str] = None
    content: str
    author_id: Optional[str] = None  # Передается из Next.js API route


class CommentResponseDTO(BaseModel):
    """DTO for comment response."""
    id: str
    topic_id: Optional[str] = None
    post_id: Optional[str] = None
    parent_id: Optional[str] = None
    author_id: str
    content: str
    upvotes: int
    downvotes: int
    created_at: datetime
    replies: List['CommentResponseDTO'] = []
    
    class Config:
        from_attributes = True


# Для рекурсивных моделей
CommentResponseDTO.model_rebuild()
