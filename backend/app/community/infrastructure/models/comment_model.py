from sqlalchemy import Column, String, Integer, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base
import uuid


class CommentModel(Base):
    """SQLAlchemy model for Comment."""
    
    __tablename__ = "comments"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    topic_id = Column(String(36), nullable=True, index=True)  # Временно без FK, пока нет таблицы topics
    post_id = Column(String(36), nullable=True, index=True)  # Для постов блога
    parent_id = Column(String(36), ForeignKey("comments.id", ondelete="CASCADE"), nullable=True, index=True)
    author_id = Column(String(36), nullable=False, index=True)
    content = Column(Text, nullable=False)
    upvotes = Column(Integer, default=0, nullable=False)
    downvotes = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    
    # Relationships
    replies = relationship("CommentModel", backref="parent", remote_side=[id], cascade="all, delete-orphan", single_parent=True)
