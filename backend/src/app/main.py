from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes.albums import router as albums_router
from app.api.routes.playlists import router as playlists_router
from app.core.config import CORS_ORIGINS

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Content-Type"],
)

app.include_router(albums_router)
app.include_router(playlists_router)

@app.get("/health")
def health_check():
    return {"status": "ok"}