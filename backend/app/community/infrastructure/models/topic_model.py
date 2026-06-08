from sqlalchemy import Column, String, Integer, DateTime, Text, JSON
from sqlalchemy.sql import func
from app.core.database import Base
import uuid


class TopicModel(Base):
    """SQLAlchemy model for Topic."""
    
    __tablename__ = "topics"
    
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(500), nullable=False)
    content = Column(Text, nullable=False)
    author_id = Column(String(36), nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    tags = Column(JSON, nullable=True)  # Список тегов
    replies_count = Column(Integer, default=0, nullable=False)
    views = Column(Integer, default=0, nullable=False)
    upvotes = Column(Integer, default=0, nullable=False)
    downvotes = Column(Integer, default=0, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    last_activity = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
