from fastapi import APIRouter
from app.presentation.api.v1 import health, auth
from app.user.presentation.api.users import router as users_router
from app.user.presentation.api.seed import router as seed_router
from app.community.presentation.api.comments import router as comments_router

api_router = APIRouter()

api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(users_router, prefix="/users", tags=["users"])
api_router.include_router(seed_router, prefix="/seed", tags=["seed"])
api_router.include_router(comments_router, prefix="/comments", tags=["comments"])
