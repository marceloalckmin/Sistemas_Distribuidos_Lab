import { useEffect, useState } from "react";
import AlbumModal from "./components/AlbumModal";
import PlaylistBar from "./components/PlaylistBar";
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
  const [albums, setAlbums] = useState([]);
  const [playlists, setPlaylists] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [items, setItems] = useState([]);
  // undefined = fechado | null = criar | objeto = editar
  const [modalAlbum, setModalAlbum] = useState(undefined);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  const handleCreatePlaylist = async (name) => {
    try {
      const created = await createPlaylist({ name });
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
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">TimelineLP</h1>

      {loading && <p className="py-8 text-center text-gray-500">Carregando…</p>}
      {error && <p className="py-2 text-sm text-red-500">{error}</p>}

      {!loading && !error && (
        <>
          <PlaylistBar
            playlists={playlists}
            selectedId={selectedId}
            onSelect={handleSelect}
            onCreate={handleCreatePlaylist}
            onRename={handleRename}
            onDelete={handleDeletePlaylist}
          />
          {message && (
            <p role="alert" className="mt-2 text-sm text-amber-600">
              {message}
            </p>
          )}
          <div className="mt-4">
            <Timeline
              albums={albums}
              onAlbumClick={handleAddToPlaylist}
              onAlbumEdit={(a) => setModalAlbum(a)}
            />
          </div>
          {selected && (
            <section className="mt-6">
              <h2 className="mb-2 text-lg font-semibold">{selected.name}</h2>
              <TrackList
                items={items}
                onMoveUp={(i) => handleMove(i, -1)}
                onMoveDown={(i) => handleMove(i, 1)}
                onRemove={handleRemove}
              />
            </section>
          )}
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
    </main>
  );
}
