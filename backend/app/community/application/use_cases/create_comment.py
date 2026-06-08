from app.community.domain.entities.comment import Comment
from app.community.infrastructure.repositories.comment_repository import CommentRepository
from app.community.application.dto.comment_dto import CommentCreateDTO
from datetime import datetime
import uuid


class CreateCommentUseCase:
    """Use case for creating a new comment."""
    
    def __init__(self, comment_repository: CommentRepository):
        self._comment_repository = comment_repository
    
    async def execute(self, dto: CommentCreateDTO, author_id: str) -> Comment:
        """Execute create comment use case."""
        if not dto.content or not dto.content.strip():
            raise ValueError("Comment content cannot be empty")
        
        if not dto.topic_id and not dto.post_id:
            raise ValueError("Comment must be associated with either topic_id or post_id")
        
        # Create comment entity
        comment = Comment(
            id=str(uuid.uuid4()),
            topic_id=dto.topic_id,
            post_id=dto.post_id,
            parent_id=dto.parent_id,
            author_id=author_id,
            content=dto.content.strip(),
            upvotes=0,
            downvotes=0,
            created_at=datetime.utcnow(),
        )
        
        # Save comment
        return await self._comment_repository.create(comment)
