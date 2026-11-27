from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.album import AlbumRead


class PlaylistCreate(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=500)

class PlaylistUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = Field(default=None, max_length=500)

class PlaylistItemAdd(BaseModel):
    album_id: int

class PlaylistReorder(BaseModel):
    album_ids: list[int] = Field(min_length=1)

class PlaylistItemRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    album_id: int
    position: int
    album: AlbumRead

class PlaylistRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    description: str | None
    created_at: datetime
    items: list[PlaylistItemRead]