"""create albums, playlists and playlist_items

Revision ID: 612e391dcee2
Revises: 
Create Date: 2026-11-26 13:44:47.702940

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = '612e391dcee2'
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

SEED_ALBUMS = [
    {"title": "Led Zeppelin IV", "artist": "Led Zeppelin", "release_year": 1971, "genre": "Rock"},
    {"title": "The Dark Side of the Moon", "artist": "Pink Floyd", "release_year": 1973, "genre": "Rock"},
    {"title": "Nevermind", "artist": "Nirvana", "release_year": 1991, "cover_url": None, "genre": "Grunge"},
    {"title": "OK Computer", "artist": "Radiohead", "release_year": 1997, "genre": "Alternative"},
    {"title": "Random Access Memories", "artist": "Daft Punk", "release_year": 2013, "genre": "Electronic"},
]

albums_table = sa.table(
    "albums",
    sa.column("title", sa.String),
    sa.column("artist", sa.String),
    sa.column("release_year", sa.Integer),
    sa.column("genre", sa.String)
)

def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "albums",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("artist", sa.String(length=200), nullable=False),
        sa.Column("release_year", sa.Integer(), nullable=False),
        sa.Column("genre", sa.String(length=80), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.bulk_insert(albums_table, SEED_ALBUMS)

    op.create_table(
        "playlists",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("name", sa.String(length=200), nullable=False),
        sa.Column("description", sa.String(length=200), nullable=False),
        sa.Column("created_at", sa.DateTime(), server_default=sa.text("now()"), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )

    op.create_table(
        "playlist_items",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("playlist_id",sa.Integer(), nullable=False),
        sa.Column("album_id", sa.Integer(), nullable=False),
        sa.Column("position", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["album_id"], ["albums.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["playlist_id"], ["playlists.id"]),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("playlist_id", "album_id"),
        sa.UniqueConstraint("playlist_id", "position"),
    )
    pass


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_table("playlist_items")
    op.drop_table("playlists")
    op.drop_table("albums")
    pass
