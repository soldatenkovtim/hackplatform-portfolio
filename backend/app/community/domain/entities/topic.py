from dataclasses import dataclass
from datetime import datetime
from typing import Optional, List


@dataclass
class Topic:
    """Topic entity - domain model."""
    
    id: str
    title: str
    content: str
    author_id: str
    category: str
    tags: List[str]
    replies_count: int = 0
    views: int = 0
    upvotes: int = 0
    downvotes: int = 0
    created_at: datetime = None
    last_activity: datetime = None
    
    def __post_init__(self):
        """Initialize timestamps if not provided."""
        if self.created_at is None:
            self.created_at = datetime.utcnow()
        if self.last_activity is None:
            self.last_activity = datetime.utcnow()
    
    def increment_views(self) -> None:
        """Increment view count."""
        self.views += 1
    
    def increment_replies(self) -> None:
        """Increment replies count."""
        self.replies_count += 1
        self.last_activity = datetime.utcnow()
    
    def upvote(self) -> None:
        """Increment upvotes."""
        self.upvotes += 1
        self.last_activity = datetime.utcnow()
    
    def downvote(self) -> None:
        """Increment downvotes."""
        self.downvotes += 1
        self.last_activity = datetime.utcnow()
