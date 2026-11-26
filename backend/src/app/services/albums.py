from app.models.album import Album
from app.repositories.album import AlbumRepository
from app.schemas.album import AlbumCreate, AlbumUpdate


class AlbumNotFoundError(Exception):
    pass

class AlbumService:
    def __init__(self, repository: AlbumRepository):
        self.repository = repository

    def list_albums(self, q: str | None = None) -> list[Album]:
        return self.repository.list_albums(q)

    def get_album(self, album_id: int) -> Album:
        album = self.repository.get_by_id(album_id)
        if album is None:
            raise AlbumNotFoundError
        return album

    def create_album(self, data: AlbumCreate) -> Album:
        return self.repository.create(data)

    def update_album(self, album_id: int, data: AlbumUpdate) -> Album:
        album = self.get_album(album_id)
        return self.repository.update(album, data.model_dump(exclude_unset=True))

    def delete_album(self, album_id: int) -> None:
        album = self.get_album(album_id)
        self.repository.delete(album)