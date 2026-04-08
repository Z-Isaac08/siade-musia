from contextlib import asynccontextmanager
import asyncio
import sys
import os

# Path Hack: Ensure 'server' package is found if running from 'server/' folder
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from server.db.database import SessionLocal
from server.core.config import settings
from server.api.v1.api import api_router
from server.core.middlewares import (
    ProcessTimeMiddleware,
    AuditMiddleware,
    CSRFMiddleware,
    GlobalExceptionMiddleware
)

def run_migrations():
    import os
    from alembic.config import Config
    from alembic import command

    # Get the path to alembic.ini relative to this file
    base_dir = os.path.dirname(os.path.abspath(__file__))
    alembic_cfg = Config(os.path.join(base_dir, "alembic.ini"))
    alembic_cfg.set_main_option("script_location", os.path.join(base_dir, "alembic"))

    print("Running database migrations...")
    command.upgrade(alembic_cfg, "head")

def get_db() :
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    # 🚀 SIADE-V1: Backend Simulation Launch
    from server.tasks.simulator import movement_simulator
    simulation_task = asyncio.create_task(movement_simulator())

    # Run migrations on startup in dev
    try:
        run_migrations()
    except Exception as e:
        print(f"Migration error: {e}")
    
    yield
    
    # 🛑 Cleanup
    simulation_task.cancel()
    try:
        await simulation_task
    except asyncio.CancelledError:
        pass

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan
)

# Middleware Registration (Ordered from Outer-most to Inner-most)
app.add_middleware(GlobalExceptionMiddleware) # Catches everything
app.add_middleware(ProcessTimeMiddleware)      # Profiles everything below
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(CSRFMiddleware)             # Security check
app.add_middleware(AuditMiddleware)            # Final tracing

# Include the modular routers
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/")
def read_root():
    return {
        "message": f"Welcome to {settings.PROJECT_NAME}",
        "version": settings.VERSION,
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
