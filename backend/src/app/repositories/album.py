from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.album import Album
from app.schemas.album import AlbumCreate


class AlbumRepository:
    def __init__(self, db:Session):
        self.db = db

    def create(self, data:AlbumCreate) -> Album:
        album = Album(**data.model_dump())
        self.db.add(album)
        self.db.commit()
        self.db.refresh(album)
        return(album)

    def get_by_id(self, album_id: int) -> Album | None:
        return self.db.get(Album, album_id)

    def list_albums(self, q:str | None = None) -> list[Album]:
        statement = select(Album).order_by(Album.release_year, Album.title)
        if q:
            pattern = f"%{q}"
            statement = statement.where(
                Album.title.ilike(pattern) | Album.artist.ilike(pattern)
            )
        return list(self.db.scalars(statement))

    def update(self, album: Album, changes: dict) -> Album:
        for field, value in changes.items():
            setattr(album,field,value)
        self.db.commit()
        self.db.refresh(album)
        return album

    def delete(self,album: Album) -> None:
        self.db.delete(album)
        self.db.commit()