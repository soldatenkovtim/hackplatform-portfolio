from dataclasses import dataclass
from datetime import datetime
from typing import Optional


@dataclass
class Comment:
    """Comment entity - domain model."""
    
    id: str
    topic_id: Optional[str] = None  # Для комментариев к топикам
    post_id: Optional[str] = None   # Для комментариев к постам блога
    parent_id: Optional[str] = None  # Для вложенных комментариев
    author_id: str = ""
    content: str = ""
    upvotes: int = 0
    downvotes: int = 0
    created_at: datetime = None
    
    def __post_init__(self):
        """Initialize timestamps if not provided."""
        if self.created_at is None:
            self.created_at = datetime.utcnow()
    
    def upvote(self) -> None:
        """Increment upvotes."""
        self.upvotes += 1
    
    def downvote(self) -> None:
        """Increment downvotes."""
        self.downvotes += 1
    
    def is_reply(self) -> bool:
        """Check if comment is a reply."""
        return self.parent_id is not None
