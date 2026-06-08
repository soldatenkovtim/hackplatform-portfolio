from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.community.application.dto.comment_dto import CommentCreateDTO, CommentResponseDTO
from app.community.application.use_cases.create_comment import CreateCommentUseCase
from app.community.infrastructure.repositories.comment_repository import CommentRepository

router = APIRouter()


@router.post("/", response_model=CommentResponseDTO, status_code=201)
async def create_comment(
    dto: CommentCreateDTO,
    db: AsyncSession = Depends(get_db),
):
    """Create a new comment."""
    repository = CommentRepository(db)
    use_case = CreateCommentUseCase(repository)
    
    # Получаем author_id из DTO или используем временное значение
    author_id = dto.author_id or "test-user-1"
    
    try:
        comment = await use_case.execute(dto, author_id)
        return CommentResponseDTO(
            id=comment.id,
            topic_id=comment.topic_id,
            post_id=comment.post_id,
            parent_id=comment.parent_id,
            author_id=comment.author_id,
            content=comment.content,
            upvotes=comment.upvotes,
            downvotes=comment.downvotes,
            created_at=comment.created_at,
            replies=[],
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/topic/{topic_id}", response_model=list[CommentResponseDTO])
async def get_topic_comments(
    topic_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get all comments for a topic."""
    repository = CommentRepository(db)
    comments = await repository.get_by_topic_id(topic_id)
    
    if not comments:
        return []
    
    # Преобразуем в дерево комментариев
    def build_tree(comments_list):
        comment_map = {c.id: CommentResponseDTO(
            id=c.id,
            topic_id=c.topic_id,
            post_id=c.post_id,
            parent_id=c.parent_id,
            author_id=c.author_id,
            content=c.content,
            upvotes=c.upvotes,
            downvotes=c.downvotes,
            created_at=c.created_at,
            replies=[],
        ) for c in comments_list}
        
        root_comments = []
        for comment in comments_list:
            dto = comment_map[comment.id]
            if comment.parent_id:
                if comment.parent_id in comment_map:
                    comment_map[comment.parent_id].replies.append(dto)
            else:
                root_comments.append(dto)
        
        return root_comments
    
    return build_tree(comments)


@router.get("/post/{post_id}", response_model=list[CommentResponseDTO])
async def get_post_comments(
    post_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get all comments for a post."""
    repository = CommentRepository(db)
    comments = await repository.get_by_post_id(post_id)
    
    if not comments:
        return []
    
    # Аналогично build_tree для постов
    def build_tree(comments_list):
        comment_map = {c.id: CommentResponseDTO(
            id=c.id,
            topic_id=c.topic_id,
            post_id=c.post_id,
            parent_id=c.parent_id,
            author_id=c.author_id,
            content=c.content,
            upvotes=c.upvotes,
            downvotes=c.downvotes,
            created_at=c.created_at,
            replies=[],
        ) for c in comments_list}
        
        root_comments = []
        for comment in comments_list:
            dto = comment_map[comment.id]
            if comment.parent_id:
                if comment.parent_id in comment_map:
                    comment_map[comment.parent_id].replies.append(dto)
            else:
                root_comments.append(dto)
        
        return root_comments
    
    return build_tree(comments)
