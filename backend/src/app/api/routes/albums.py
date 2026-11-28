from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.repositories.album import AlbumRepository
from app.schemas.album import AlbumCreate, AlbumRead, AlbumUpdate
from app.services.albums import AlbumNotFoundError, AlbumService

router = APIRouter(prefix="/albums", tags=["Álbuns"])

def get_service(db: Annotated[Session, Depends(get_db)]) -> AlbumService:
    return AlbumService(AlbumRepository(db))

ServiceDep = Annotated[AlbumService, Depends(get_service)]

NOT_FOUND = HTTPException(status_code=404, detail="Album não encontrado")

@router.get("/", response_model=list[AlbumRead])
def list_albums(service: ServiceDep, q: str | None = None):
    return service.list_albums(q)

@router.get("/{album_id}", response_model=AlbumRead)
def get_album(album_id: int, service: ServiceDep):
    try:
        return service.get_album(album_id)
    except AlbumNotFoundError:
        raise NOT_FOUND from None


@router.post("/", response_model=AlbumRead, status_code=201)
def create_album(album: AlbumCreate, service: ServiceDep):
    return service.create_album(album)


@router.patch("/{album_id}", response_model=AlbumRead)
def update_album(album_id: int, album: AlbumUpdate, service: ServiceDep):
    try:
        return service.update_album(album_id, album)
    except AlbumNotFoundError:
        raise NOT_FOUND from None


@router.delete("/{album_id}", status_code=204)
def delete_album(album_id: int, service: ServiceDep):
    try:
        service.delete_album(album_id)
    except AlbumNotFoundError:
        raise NOT_FOUND from None