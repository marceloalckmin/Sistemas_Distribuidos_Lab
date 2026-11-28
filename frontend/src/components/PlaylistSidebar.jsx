export default function PlaylistSidebar({
  playlists,
  selectedId,
  onSelect,
  onOpenCreate,
}) {
  return (
    <nav aria-label="Minhas playlists">
      <button
        type="button"
        onClick={() => onOpenCreate?.()}
        className="mb-4 w-full rounded bg-ink px-3 py-1.5 text-sm font-medium text-paper hover:bg-accent"
      >
        + Nova playlist
      </button>
      {!playlists?.length && (
        <p className="text-xs italic text-ink/60">Nenhuma playlist ainda</p>
      )}
      <ul className="space-y-1">
        {playlists?.map((playlist) => (
          <li key={playlist.id}>
            <button
              type="button"
              onClick={() => onSelect?.(playlist.id)}
              aria-current={selectedId === playlist.id ? "true" : undefined}
              className={`w-full rounded px-2 py-1.5 text-left text-sm ${
                selectedId === playlist.id
                  ? "border-l-4 border-accent bg-accent/10 font-semibold text-accent-dark"
                  : "hover:bg-paper"
              }`}
            >
              {playlist.name}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}
