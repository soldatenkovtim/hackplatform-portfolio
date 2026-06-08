from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import declarative_base
from sqlalchemy import create_engine
from app.core.config import settings

# Async engine for FastAPI
async_engine = create_async_engine(
    settings.DATABASE_URL,
    echo=settings.DEBUG,
    future=True,
    connect_args={"check_same_thread": False} if "sqlite" in settings.DATABASE_URL else {},
)

# Sync engine for Alembic migrations
sync_engine = create_engine(
    settings.SYNC_DATABASE_URL,
    echo=settings.DEBUG,
    connect_args={"check_same_thread": False} if "sqlite" in settings.SYNC_DATABASE_URL else {},
)

# Session factory
AsyncSessionLocal = async_sessionmaker(
    async_engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)

# Base class for models
Base = declarative_base()


async def get_db() -> AsyncSession:
    """Dependency for getting database session."""
    async with AsyncSessionLocal() as session:
        try:
            yield session
        finally:
            await session.close()


async def init_db():
    """Initialize database (create tables if needed)."""
    # Tables will be created by Alembic migrations
    # Seed initial users
    try:
        from app.user.infrastructure.repositories.database_user_repository import DatabaseUserRepository
        from app.user.application.use_cases.seed_users import SeedUsersUseCase
        
        async with AsyncSessionLocal() as session:
            repository = DatabaseUserRepository(session)
            use_case = SeedUsersUseCase(repository)
            await use_case.execute()
            await session.commit()
    except Exception as e:
        # Ignore errors during seeding (might fail if users already exist)
        print(f"Note: Could not seed users: {e}")
