export default function TrackList({ items, onMoveUp, onMoveDown, onRemove }) {
  if (!items || items.length === 0) {
    return (
      <p className="py-4 text-sm text-gray-500">
        Playlist vazia — selecione álbuns na linha do tempo.
      </p>
    );
  }

  return (
    <ol className="divide-y divide-gray-100">
      {items.map((item, index) => (
        <li key={item.album.id} className="flex items-center gap-2 py-2">
          <span className="w-5 text-right text-xs text-gray-400">
            {index + 1}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{item.album.title}</p>
            <p className="truncate text-xs text-gray-500">
              {item.album.artist} · {item.album.release_year}
            </p>
          </div>
          <button
            type="button"
            title="Mover para cima"
            disabled={index === 0}
            onClick={() => onMoveUp?.(index)}
            className="rounded px-2 py-1 text-sm hover:bg-gray-100 disabled:opacity-30"
          >
            ↑
          </button>
          <button
            type="button"
            title="Mover para baixo"
            disabled={index === items.length - 1}
            onClick={() => onMoveDown?.(index)}
            className="rounded px-2 py-1 text-sm hover:bg-gray-100 disabled:opacity-30"
          >
            ↓
          </button>
          <button
            type="button"
            title="Remover da playlist"
            onClick={() => onRemove?.(index)}
            className="rounded px-2 py-1 text-sm text-red-500 hover:bg-red-50"
          >
            ✕
          </button>
        </li>
      ))}
    </ol>
  );
}
