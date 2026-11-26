from typing import TYPE_CHECKING

from sqlalchemy import DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.base import Base

from datetime import datetime

if TYPE_CHECKING:
    from app.models.playlist_item import PlaylistItem

class Playlist(Base):
    __tablename__ = "playlists"

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(120), nullable=False)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow)

    items: Mapped[list["PlaylistItem"]] = relationship(
        "PlaylistItem",
        cascade = "all, delete-orphan",
        order_by = "PlaylistItem.position",
        back_populates = "playlist"
    )