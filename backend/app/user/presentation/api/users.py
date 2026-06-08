from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.user.application.dto.user_dto import UserCreateDTO, UserUpdateDTO, UserResponseDTO
from app.user.application.use_cases.create_user import CreateUserUseCase
from app.user.application.use_cases.get_user import GetUserUseCase
from app.user.application.use_cases.update_user import UpdateUserUseCase
from app.user.application.use_cases.check_username import CheckUsernameUseCase
from app.user.application.use_cases.get_user_by_username import GetUserByUsernameUseCase
from app.user.infrastructure.repositories.database_user_repository import DatabaseUserRepository

router = APIRouter()


@router.post("/", response_model=UserResponseDTO, status_code=201)
async def create_user(
    dto: UserCreateDTO,
    db: AsyncSession = Depends(get_db),
):
    """Create a new user."""
    repository = DatabaseUserRepository(db)
    use_case = CreateUserUseCase(repository)
    
    try:
        user = await use_case.execute(dto)
        return UserResponseDTO(
            id=user.id,
            email=user.email,
            username=user.username,
            name=user.name,
            avatar=user.avatar,
            role=user.role,
            created_at=user.created_at,
            updated_at=user.updated_at,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))


@router.get("/{user_id}", response_model=UserResponseDTO)
async def get_user(
    user_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get user by ID."""
    repository = DatabaseUserRepository(db)
    use_case = GetUserUseCase(repository)
    
    user = await use_case.execute(user_id)
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponseDTO(
        id=user.id,
        email=user.email,
        username=user.username,
        name=user.name,
        avatar=user.avatar,
        role=user.role,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@router.get("/username/{username}", response_model=UserResponseDTO)
async def get_user_by_username(
    username: str,
    db: AsyncSession = Depends(get_db),
):
    """Get user by username."""
    repository = DatabaseUserRepository(db)
    use_case = GetUserByUsernameUseCase(repository)
    
    user = await use_case.execute(username.lower())
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return UserResponseDTO(
        id=user.id,
        email=user.email,
        username=user.username,
        name=user.name,
        avatar=user.avatar,
        role=user.role,
        created_at=user.created_at,
        updated_at=user.updated_at,
    )


@router.get("/check-username/available", response_model=dict)
async def check_username(
    username: str = Query(..., description="Username to check"),
    current_user_id: str = Query(None, description="Current user ID (to allow own username)"),
    db: AsyncSession = Depends(get_db),
):
    """Check if username is available."""
    repository = DatabaseUserRepository(db)
    use_case = CheckUsernameUseCase(repository)
    
    result = await use_case.execute(username, current_user_id)
    return result


@router.patch("/{user_id}", response_model=UserResponseDTO)
async def update_user(
    user_id: str,
    dto: UserUpdateDTO,
    db: AsyncSession = Depends(get_db),
):
    """Update user."""
    repository = DatabaseUserRepository(db)
    use_case = UpdateUserUseCase(repository)
    
    try:
        user = await use_case.execute(user_id, dto)
        return UserResponseDTO(
            id=user.id,
            email=user.email,
            username=user.username,
            name=user.name,
            avatar=user.avatar,
            role=user.role,
            created_at=user.created_at,
            updated_at=user.updated_at,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
