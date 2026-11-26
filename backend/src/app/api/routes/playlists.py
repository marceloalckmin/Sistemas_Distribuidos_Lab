from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.session import get_db
from app.repositories.album import AlbumRepository
from app.repositories.playlist import PlaylistRepository
from app.schemas.playlist import (
    PlaylistCreate,
    PlaylistItemAdd,
    PlaylistRead,
    PlaylistReorder,
    PlaylistUpdate,
)
from app.services.playlists import (
    AlbumNotInPlaylistError,
    DuplicatePlaylistItemError,
    PlaylistNotFoundError,
    PlaylistService,
)

router = APIRouter(prefix="/playlists", tags=["Playlists"])


def get_service(db: Annotated[Session, Depends(get_db)]) -> PlaylistService:
    return PlaylistService(PlaylistRepository(db), AlbumRepository(db))


ServiceDep = Annotated[PlaylistService, Depends(get_service)]

NOT_FOUND = HTTPException(status_code=404, detail="Playlist não encontrada")
ITEM_CONFLICT = HTTPException(status_code=409, detail="Este álbum já está na playlist")
ITEM_NOT_FOUND = HTTPException(status_code=404, detail="Este álbum não está na playlist")


@router.get("/", response_model=list[PlaylistRead])
def list_playlists(service: ServiceDep):
    return service.list_playlists()


@router.post("/", response_model=PlaylistRead, status_code=201)
def create_playlist(data: PlaylistCreate, service: ServiceDep):
    return service.create_playlist(data)


@router.get("/{playlist_id}", response_model=PlaylistRead)
def get_playlist(playlist_id: int, service: ServiceDep):
    try:
        return service.get_playlist(playlist_id)
    except PlaylistNotFoundError:
        raise NOT_FOUND from None


@router.patch("/{playlist_id}", response_model=PlaylistRead)
def update_playlist(playlist_id: int, data: PlaylistUpdate, service: ServiceDep):
    try:
        return service.update_playlist(playlist_id, data)
    except PlaylistNotFoundError:
        raise NOT_FOUND from None


@router.delete("/{playlist_id}", status_code=204)
def delete_playlist(playlist_id: int, service: ServiceDep):
    try:
        service.delete_playlist(playlist_id)
    except PlaylistNotFoundError:
        raise NOT_FOUND from None


@router.post("/{playlist_id}/items", response_model=PlaylistRead, status_code=201)
def add_item(playlist_id: int, data: PlaylistItemAdd, service: ServiceDep):
    try:
        service.add_item(playlist_id, data.album_id)
    except PlaylistNotFoundError:
        raise NOT_FOUND from None
    except DuplicatePlaylistItemError:
        raise ITEM_CONFLICT from None
    return service.get_playlist(playlist_id)


@router.delete("/{playlist_id}/items/{album_id}", status_code=204)
def remove_item(playlist_id: int, album_id: int, service: ServiceDep):
    try:
        service.remove_item(playlist_id, album_id)
    except PlaylistNotFoundError:
        raise NOT_FOUND from None
    except AlbumNotInPlaylistError:
        raise ITEM_NOT_FOUND from None


@router.patch("/{playlist_id}/items", response_model=PlaylistRead)
def reorder_items(playlist_id: int, data: PlaylistReorder, service: ServiceDep):
    try:
        return service.reorder(playlist_id, data.album_ids)
    except PlaylistNotFoundError:
        raise NOT_FOUND from None
    except AlbumNotInPlaylistError:
        raise ITEM_NOT_FOUND from None