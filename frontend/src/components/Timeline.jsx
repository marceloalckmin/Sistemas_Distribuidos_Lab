import {
  axisRange,
  closeGroups,
  decadeTicks,
  positionPct,
  tickStep,
} from "../utils/timeline";

export default function Timeline({
  albums,
  onAlbumClick,
  onAlbumEdit,
  emptyText = "Nenhum álbum cadastrado",
}) {
  if (!albums || albums.length === 0) {
    return (
      <p className="py-8 text-center text-sm italic text-ink/60">{emptyText}</p>
    );
  }

  const years = albums.map((album) => album.release_year);
  const { start, end } = axisRange(Math.min(...years), Math.max(...years));
  const ticks = decadeTicks(start, end, tickStep(start, end));

  // álbuns muito próximos em idade ganham um destaque visual de proximidade
  const groups = closeGroups(albums);
  const closeIds = new Set(groups.flat().map((album) => album.id));

  return (
    <section
      aria-label="Linha do tempo de álbuns"
      className="overflow-x-auto pb-6"
    >
      <div className="min-w-[800px] px-10">
        <div className="relative h-44">
          {groups.map(([a, b]) => {
            const left = positionPct(a.release_year, start, end);
            return (
              <div
                key={`proximity-${a.id}-${b.id}`}
                style={{
                  left: `${left}%`,
                  width: `${positionPct(b.release_year, start, end) - left}%`,
                }}
                className="absolute bottom-0 h-1 bg-accent"
                aria-hidden="true"
              />
            );
          })}
          {albums.map((album, index) => (
            /* biome-ignore lint/a11y/useSemanticElements: the card contains a nested "Editar" button, and <button> cannot contain <button> */
            <div
              key={album.id}
              role="button"
              tabIndex={0}
              data-testid={`album-${album.id}`}
              onClick={() => onAlbumClick?.(album)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onAlbumClick?.(album);
              }}
              style={{
                left: `${positionPct(album.release_year, start, end)}%`,
              }}
              className={`absolute w-32 -translate-x-1/2 cursor-pointer rounded border-2 bg-cream p-2 text-left text-xs shadow-hard transition hover:-translate-y-1 hover:shadow-hard-lg ${
                closeIds.has(album.id) ? "border-accent" : "border-ink"
              } ${index % 2 === 0 ? "top-8" : "top-24"}`}
            >
              <span className="block truncate font-display text-[13px] font-bold">
                {album.title}
              </span>
              <span className="block truncate text-ink/60">{album.artist}</span>
              <span className="block font-medium text-accent">
                {album.release_year}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onAlbumEdit?.(album);
                }}
                className="mt-1 text-[10px] text-accent hover:underline"
              >
                Editar
              </button>
            </div>
          ))}
          <div className="absolute bottom-0 left-0 right-0 border-t-2 border-ink pt-1">
            {ticks.map((tick) => (
              <span
                key={tick}
                style={{ left: `${positionPct(tick, start, end)}%` }}
                className="absolute -translate-x-1/2 font-display text-xs text-ink/50"
              >
                {tick}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
