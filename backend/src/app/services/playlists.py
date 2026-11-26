from app.models.album import Album
from app.models.playlist import Playlist
from app.models.playlist_item import PlaylistItem
from app.repositories.album import AlbumRepository
from app.repositories.playlist import PlaylistRepository
from app.schemas.playlist import PlaylistCreate, PlaylistUpdate


class PlaylistNotFoundError(Exception):
    pass


class DuplicatePlaylistItemError(Exception):
    pass


class AlbumNotInPlaylistError(Exception):
    pass


class PlaylistService:
    def __init__(self, playlist_repository: PlaylistRepository,
                 album_repository: AlbumRepository):
        self.playlists = playlist_repository
        self.albums = album_repository

    def list_playlists(self) -> list[Playlist]:
        return self.playlists.list_playlists()

    def get_playlist(self, playlist_id: int) -> Playlist:
        playlist = self.playlists.get_by_id(playlist_id)
        if playlist is None:
            raise PlaylistNotFoundError
        return playlist

    def create_playlist(self, data: PlaylistCreate) -> Playlist:
        return self.playlists.create(data)

    def update_playlist(self, playlist_id: int, data: PlaylistUpdate) -> Playlist:
        playlist = self.get_playlist(playlist_id)
        return self.playlists.update(playlist, data.model_dump(exclude_unset=True))

    def delete_playlist(self, playlist_id: int) -> None:
        playlist = self.get_playlist(playlist_id)
        self.playlists.delete(playlist)

    def add_item(self, playlist_id: int, album_id: int) -> PlaylistItem:
        playlist = self.get_playlist(playlist_id)
        album = self.albums.get_by_id(album_id)
        if album is None:
            raise AlbumNotInPlaylistError  # album doesn't exist
        if self.playlists.get_item(playlist_id, album_id):
            raise DuplicatePlaylistItemError
        next_position = max((i.position for i in playlist.items), default=-1) + 1
        return self.playlists.add_item(playlist, album, next_position)

    def remove_item(self, playlist_id: int, album_id: int) -> None:
        self.get_playlist(playlist_id)
        item = self.playlists.get_item(playlist_id, album_id)
        if item is None:
            raise AlbumNotInPlaylistError
        self.playlists.remove_item(item)

    def reorder(self, playlist_id: int, album_ids: list[int]) -> Playlist:
        playlist = self.get_playlist(playlist_id)
        current_ids = {item.album_id for item in playlist.items}
        if set(album_ids) != current_ids or len(album_ids) != len(current_ids):
            raise AlbumNotInPlaylistError  # must be a permutation of the playlist
        self.playlists.set_positions(playlist, album_ids)
        return self.get_playlist(playlist_id)