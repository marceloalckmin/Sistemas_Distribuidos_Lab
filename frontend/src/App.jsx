import { useEffect, useState } from "react";
import AlbumModal from "./components/AlbumModal";
import AlbumsDrawer from "./components/AlbumsDrawer";
import PlaylistModal from "./components/PlaylistModal";
import PlaylistSidebar from "./components/PlaylistSidebar";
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [showAlbumsDrawer, setShowAlbumsDrawer] = useState(false);
  const [drawerKey, setDrawerKey] = useState(0);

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

  const handleRemoveAlbum = async (album) => {
    try {
      await removeAlbum(selectedId, album.id);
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
      setDrawerKey((k) => k + 1); // drawer re-lista com o álbum novo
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
    <div className="flex min-h-screen bg-paper">
      {/* Barra lateral recolhível: título + playlists */}
      <aside
        className={`shrink-0 border-r-2 border-ink bg-cream p-4 transition-all duration-200 ${
          sidebarOpen ? "w-60" : "w-14"
        }`}
      >
        <div
          className={`mb-4 flex items-center ${sidebarOpen ? "justify-between" : "justify-center"}`}
        >
          {sidebarOpen && (
            <h1 className="font-display text-xl font-bold tracking-tight">
              TimelineLP<span className="text-accent">.</span>
            </h1>
          )}
          <button
            type="button"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-label={sidebarOpen ? "Recolher menu" : "Expandir menu"}
            className="rounded border-2 border-ink px-1.5 py-0.5 text-xs hover:bg-paper"
          >
            {sidebarOpen ? "«" : "»"}
          </button>
        </div>
        {sidebarOpen && (
          <>
            <p className="mb-4 text-xs italic text-ink/60">
              playlists como linhas do tempo
            </p>
            <PlaylistSidebar
              playlists={playlists}
              selectedId={selectedId}
              onSelect={handleSelect}
              onOpenCreate={() => setShowPlaylistModal(true)}
            />
          </>
        )}
      </aside>

      {/* Área principal: a linha do tempo é a protagonista */}
      <div className="min-w-0 flex-1 p-6">
        {loading && (
          <p className="py-8 text-center text-gray-500">Carregando…</p>
        )}
        {error && <p className="py-2 text-sm text-red-500">{error}</p>}

        {!loading && !error && selected && (
          <>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-2xl font-bold">
                  {selected.name}
                </h2>
                {selected.description && (
                  <p className="text-sm italic text-ink/60">
                    {selected.description}
                  </p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowAlbumsDrawer(true)}
                  className="rounded bg-ink px-3 py-1.5 text-sm font-medium text-paper hover:bg-accent"
                >
                  Adicionar / remover álbuns
                </button>
                <button
                  type="button"
                  onClick={handleRename}
                  className="rounded border-2 border-ink px-3 py-1.5 text-sm hover:bg-paper"
                >
                  Renomear
                </button>
                <button
                  type="button"
                  onClick={handleDeletePlaylist}
                  className="rounded border-2 border-ink px-3 py-1.5 text-sm text-accent-dark hover:bg-accent/10"
                >
                  Excluir
                </button>
              </div>
            </div>

            {message && (
              <p
                role="alert"
                className="mb-2 rounded border-l-4 border-accent bg-accent/10 px-2 py-1 text-sm text-accent-dark"
              >
                {message}
              </p>
            )}

            <section className="mb-2 mt-6">
              <Timeline
                albums={items.map((item) => item.album)}
                onAlbumClick={(album) => setModalAlbum(album)}
                emptyText="Playlist vazia — clique em “Adicionar / remover álbuns” para começar."
              />
              <details className="mt-2">
                <summary className="cursor-pointer text-sm text-ink/60">
                  Lista e reordenação
                </summary>
                <TrackList
                  items={items}
                  onMoveUp={(i) => handleMove(i, -1)}
                  onMoveDown={(i) => handleMove(i, 1)}
                  onRemove={handleRemove}
                />
              </details>
            </section>
          </>
        )}

        {!loading && !error && !selected && (
          <div className="flex h-full flex-col items-center justify-center py-24 text-center">
            <h2 className="font-display text-3xl font-bold">
              Sua linha do tempo começa aqui
            </h2>
            <p className="mt-2 max-w-md text-sm italic text-ink/60">
              Crie uma playlist ao lado e adicione álbuns — ela vira uma linha
              do tempo da história da música.
            </p>
            <button
              type="button"
              onClick={() => setShowPlaylistModal(true)}
              className="mt-4 rounded bg-ink px-4 py-1.5 text-sm font-medium text-paper hover:bg-accent"
            >
              + Nova playlist
            </button>
          </div>
        )}
      </div>

      {modalAlbum !== undefined && (
        <AlbumModal
          album={modalAlbum}
          onSave={handleSaveAlbum}
          onDelete={handleDeleteAlbum}
          onClose={() => setModalAlbum(undefined)}
        />
      )}

      {showAlbumsDrawer && (
        <AlbumsDrawer
          key={drawerKey}
          memberIds={items.map((item) => item.album.id)}
          onAdd={handleAddToPlaylist}
          onRemove={handleRemoveAlbum}
          onCreateAlbum={() => setModalAlbum(null)}
          onClose={() => setShowAlbumsDrawer(false)}
        />
      )}

      {showPlaylistModal && (
        <PlaylistModal
          onSave={handleCreatePlaylist}
          onClose={() => setShowPlaylistModal(false)}
        />
      )}
    </div>
  );
}
