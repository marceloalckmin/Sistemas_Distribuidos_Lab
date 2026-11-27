import { useEffect, useState } from "react";
import AlbumModal from "./components/AlbumModal";
import AlbumPicker from "./components/AlbumPicker";
import PlaylistBar from "./components/PlaylistBar";
import PlaylistModal from "./components/PlaylistModal";
import Timeline from "./components/Timeline";
import TrackList from "./components/TrackList";

import {
  createAlbum,
  deleteAlbum,
  listAlbums,
  updateAlbum,
} from "./services/albums";
import {
  addAlbum,
  createPlaylist,
  deletePlaylist,
  getPlaylist,
  listPlaylists,
  removeAlbum,
  renamePlaylist,
  reorderAlbums,
} from "./services/playlists";

export default function App() {
  const [_albums, setAlbums] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [items, setItems] = useState([]);
  // undefined = fechado | null = criar | objeto = editar
  const [modalAlbum, setModalAlbum] = useState(undefined);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);

  const refreshItems = async (id) => {
    const playlist = await getPlaylist(id);
    setItems(playlist.items ?? []);
  };

  useEffect(() => {
    Promise.all([listAlbums(), listPlaylists()])
      .then(([a, p]) => {
        setAlbums(a);
        setPlaylists(p);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const selected = playlists.find((p) => p.id === selectedId);

  const handleSelect = async (id) => {
    setSelectedId(id);
    setMessage("");
    if (id) await refreshItems(id).catch((e) => setMessage(e.message));
  };

  const handleCreatePlaylist = async (data) => {
    try {
      const created = await createPlaylist(data); // { name } ou { name, description }
      setShowPlaylistModal(false);
      setPlaylists(await listPlaylists());
      await handleSelect(created.id);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleRename = async () => {
    const name = window.prompt("Novo nome da playlist", selected?.name);
    if (!name?.trim()) return;
    try {
      await renamePlaylist(selectedId, { name: name.trim() });
      setPlaylists(await listPlaylists());
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleDeletePlaylist = async () => {
    if (!window.confirm(`Excluir a playlist "${selected?.name}"?`)) return;
    try {
      await deletePlaylist(selectedId);
      setSelectedId(null);
      setItems([]);
      setPlaylists(await listPlaylists());
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleAddToPlaylist = async (album) => {
    if (!selectedId) {
      setMessage("Selecione ou crie uma playlist primeiro");
      return;
    }
    try {
      await addAlbum(selectedId, { album_id: album.id });
      setMessage("");
      await refreshItems(selectedId);
    } catch (e) {
      setMessage(e.message);
    } // 409 cai aqui
  };

  const handleMove = async (index, direction) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const ids = items.map((i) => i.album.id);
    [ids[index], ids[target]] = [ids[target], ids[index]];
    try {
      await reorderAlbums(selectedId, ids);
      await refreshItems(selectedId);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleRemove = async (index) => {
    try {
      await removeAlbum(selectedId, items[index].album.id);
      await refreshItems(selectedId);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleSaveAlbum = async (data) => {
    try {
      if (modalAlbum) await updateAlbum(modalAlbum.id, data);
      else await createAlbum(data);
      setModalAlbum(undefined);
      setAlbums(await listAlbums());
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleDeleteAlbum = async () => {
    if (!window.confirm(`Excluir o álbum "${modalAlbum?.title}"?`)) return;
    try {
      await deleteAlbum(modalAlbum.id);
      setModalAlbum(undefined);
      setAlbums(await listAlbums());
      // cascade: se a playlist aberta continha o álbum, some da lista também
      if (selectedId) await refreshItems(selectedId);
    } catch (e) {
      setMessage(e.message);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-6">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-2xl font-bold">TimelineLP</h1>
        <p className="mb-6 text-sm text-gray-500">
          Monte playlists a partir de álbuns ao longo da história da música
        </p>

        {loading && (
          <p className="py-8 text-center text-gray-500">Carregando…</p>
        )}
        {error && <p className="py-2 text-sm text-red-500">{error}</p>}

        {!loading && !error && (
          <>
            <section className="mb-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
              <PlaylistBar
                playlists={playlists}
                selectedId={selectedId}
                onSelect={handleSelect}
                onOpenCreate={() => setShowPlaylistModal(true)}
                onRename={handleRename}
                onDelete={handleDeletePlaylist}
              />
              {message && (
                <p role="alert" className="mt-2 text-sm text-amber-600">
                  {message}
                </p>
              )}
            </section>

            <div className="grid gap-4 md:grid-cols-2">
              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                <div className="mb-2 flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Adicionar álbuns</h2>
                  <button
                    type="button"
                    onClick={() => setModalAlbum(null)}
                    className="rounded border border-gray-300 px-2 py-1 text-xs font-medium hover:bg-gray-100"
                  >
                    + Novo álbum
                  </button>
                </div>
                <AlbumPicker
                  excludeIds={items.map((item) => item.album.id)}
                  onAdd={handleAddToPlaylist}
                />
              </section>

              <section className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
                {selected ? (
                  <div>
                    <h2 className="text-lg font-semibold">{selected.name}</h2>
                    {selected.description && (
                      <p className="mb-1 text-sm text-gray-500">
                        {selected.description}
                      </p>
                    )}
                    <Timeline
                      albums={items.map((item) => item.album)}
                      onAlbumClick={handleAddToPlaylist}
                      emptyText="Playlist vazia — adicione álbuns ao lado."
                    />
                    <details className="mt-2">
                      <summary className="cursor-pointer text-sm text-gray-500">
                        Lista e reordenação
                      </summary>
                      <TrackList
                        items={items}
                        onMoveUp={(i) => handleMove(i, -1)}
                        onMoveDown={(i) => handleMove(i, 1)}
                        onRemove={handleRemove}
                      />
                    </details>
                  </div>
                ) : (
                  <p className="py-8 text-center text-sm text-gray-500">
                    Selecione ou crie uma playlist para ver sua linha do tempo
                  </p>
                )}
              </section>
            </div>
          </>
        )}

        {modalAlbum !== undefined && (
          <AlbumModal
            album={modalAlbum}
            onSave={handleSaveAlbum}
            onDelete={handleDeleteAlbum}
            onClose={() => setModalAlbum(undefined)}
          />
        )}

        {showPlaylistModal && (
          <PlaylistModal
            onSave={handleCreatePlaylist}
            onClose={() => setShowPlaylistModal(false)}
          />
        )}
      </div>
    </main>
  );
}
