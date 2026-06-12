from fastapi import APIRouter
from server.api.v1.endpoints import auth, robots, alerts, ws, artworks, tours, interactions

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(robots.router, prefix="/robots", tags=["robots"])
api_router.include_router(alerts.router, prefix="/alerts", tags=["alerts"])
api_router.include_router(artworks.router, prefix="/artworks", tags=["artworks"])
api_router.include_router(tours.router, prefix="/tours", tags=["tours"])
api_router.include_router(interactions.router, prefix="/interactions", tags=["interactions"])
api_router.include_router(ws.router, prefix="/realtime", tags=["wss"])
