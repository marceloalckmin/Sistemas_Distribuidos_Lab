from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models.album import Album
from app.models.playlist import Playlist
from app.models.playlist_item import PlaylistItem
from app.schemas.playlist import PlaylistCreate


class PlaylistRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, data: PlaylistCreate) -> Playlist:
        playlist = Playlist(name=data.name, description=data.description)
        self.db.add(playlist)
        self.db.commit()
        self.db.refresh(playlist)
        return playlist

    def get_by_id(self, playlist_id: int) -> Playlist | None:
        return self.db.scalar(
            select(Playlist)
            .options(joinedload(Playlist.items).joinedload(PlaylistItem.album))
            .where(Playlist.id == playlist_id)
        )

    def list_playlists(self) -> list[Playlist]:
        statement = (
            select(Playlist)
            .options(joinedload(Playlist.items).joinedload(PlaylistItem.album))
            .order_by(Playlist.id)
        )
        return list(self.db.scalars(statement).unique())

    def update(self, playlist: Playlist, changes: dict) -> Playlist:
        for field, value in changes.items():
            setattr(playlist, field, value)
        self.db.commit()
        self.db.refresh(playlist)
        return playlist

    def delete(self, playlist: Playlist) -> None:
        self.db.delete(playlist)
        self.db.commit()

    def add_item(self, playlist: Playlist, album: Album, position: int) -> PlaylistItem:
        item = PlaylistItem(playlist_id = playlist.id, album_id = album.id, position = position)
        self.db.add(item)
        self.db.commit()
        self.db.refresh(item)
        return item

    def get_item(self, playlist_id: int, album_id: int) -> PlaylistItem | None:
        return self.db.scalar(
            select(PlaylistItem).where(
                PlaylistItem.playlist_id == playlist_id,
                PlaylistItem.album_id == album_id,
            )
        )

    def remove_item(self, item: PlaylistItem) -> None:
        self.db.delete(item)
        self.db.commit()

    def set_positions(self, playlist: Playlist, album_ids: list[int]) -> None:
        for item in playlist.items:
            item.position += 1000
        self.db.flush()
        by_album = {item.album_id: item for item in playlist.items}
        for new_position, album_id in enumerate(album_ids):
            by_album[album_id].position = new_position
        self.db.commit()
        self.db.refresh(playlist)
    
