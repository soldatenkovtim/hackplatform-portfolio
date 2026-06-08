from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.community.domain.entities.comment import Comment
from app.community.infrastructure.models.comment_model import CommentModel


class CommentRepository:
    """Repository for Comment entity."""
    
    def __init__(self, session: AsyncSession):
        self._session = session
    
    def _to_entity(self, model: CommentModel) -> Comment:
        """Convert model to entity."""
        return Comment(
            id=model.id,
            topic_id=model.topic_id,
            post_id=model.post_id,
            parent_id=model.parent_id,
            author_id=model.author_id,
            content=model.content,
            upvotes=model.upvotes,
            downvotes=model.downvotes,
            created_at=model.created_at,
        )
    
    def _to_model(self, entity: Comment) -> CommentModel:
        """Convert entity to model."""
        return CommentModel(
            id=entity.id,
            topic_id=entity.topic_id,
            post_id=entity.post_id,
            parent_id=entity.parent_id,
            author_id=entity.author_id,
            content=entity.content,
            upvotes=entity.upvotes,
            downvotes=entity.downvotes,
            created_at=entity.created_at,
        )
    
    async def create(self, comment: Comment) -> Comment:
        """Create a new comment."""
        model = self._to_model(comment)
        self._session.add(model)
        await self._session.commit()
        await self._session.refresh(model)
        return self._to_entity(model)
    
    async def get_by_id(self, comment_id: str) -> Optional[Comment]:
        """Get comment by ID."""
        result = await self._session.execute(
            select(CommentModel).where(CommentModel.id == comment_id)
        )
        model = result.scalar_one_or_none()
        return self._to_entity(model) if model else None
    
    async def get_by_topic_id(self, topic_id: str) -> List[Comment]:
        """Get all comments for a topic."""
        result = await self._session.execute(
            select(CommentModel).where(CommentModel.topic_id == topic_id)
        )
        models = result.scalars().all()
        return [self._to_entity(model) for model in models]
    
    async def get_by_post_id(self, post_id: str) -> List[Comment]:
        """Get all comments for a post."""
        result = await self._session.execute(
            select(CommentModel).where(CommentModel.post_id == post_id)
        )
        models = result.scalars().all()
        return [self._to_entity(model) for model in models]
    
    async def update(self, comment: Comment) -> Comment:
        """Update comment."""
        result = await self._session.execute(
            select(CommentModel).where(CommentModel.id == comment.id)
        )
        model = result.scalar_one()
        
        model.content = comment.content
        model.upvotes = comment.upvotes
        model.downvotes = comment.downvotes
        
        await self._session.commit()
        await self._session.refresh(model)
        return self._to_entity(model)
    
    async def delete(self, comment_id: str) -> bool:
        """Delete comment."""
        result = await self._session.execute(
            select(CommentModel).where(CommentModel.id == comment_id)
        )
        model = result.scalar_one_or_none()
        if model:
            await self._session.delete(model)
            await self._session.commit()
            return True
        return False
