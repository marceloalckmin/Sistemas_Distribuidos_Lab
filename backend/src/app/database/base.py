from sqlalchemy.orm import DeclarativeBase

class Base(DeclarativeBase):
    pass

from app.models.album import Album
from app.models.playlist import Playlist
from app.models.playlist_item import PlaylistItem