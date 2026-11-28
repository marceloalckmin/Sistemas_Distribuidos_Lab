import {
  assignLanes,
  axisMinWidth,
  axisRange,
  closeGroups,
  decadeTicks,
  isZoomedSpan,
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
  const lanes = assignLanes(albums, start, end);

  // vão muito largo: escala fixa por década, rolagem lateral
  const zoomed = isZoomedSpan(start, end);

  // álbuns muito próximos em idade ganham uma argola laranja na linha
  const groups = closeGroups(albums);
  const closeIds = new Set(groups.flat().map((album) => album.id));

  const cardClass = (album) =>
    `absolute w-32 -translate-x-1/2 cursor-pointer rounded border-2 bg-cream p-2 text-left text-xs shadow-hard transition hover:-translate-y-1 hover:shadow-hard-lg ${
      closeIds.has(album.id) ? "border-accent" : "border-ink"
    }`;

  return (
    <section
      aria-label="Linha do tempo de álbuns"
      className="overflow-x-auto pb-8"
    >
      <div
        className="min-w-[800px] px-10"
        style={
          zoomed ? { minWidth: `${axisMinWidth(start, end)}px` } : undefined
        }
      >
        <div className="relative h-80">
          {groups.map(([a, b]) => {
            const left = positionPct(a.release_year, start, end);
            return (
              <div
                key={`proximity-${a.id}-${b.id}`}
                style={{
                  left: `${left}%`,
                  width: `${positionPct(b.release_year, start, end) - left}%`,
                }}
                className="absolute top-[158px] h-1 bg-accent"
                aria-hidden="true"
              />
            );
          })}
          {albums.map((album) => (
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
              className={`${cardClass(album)} ${
                lanes.get(album.id) === "below" ? "top-[196px]" : "top-[72px]"
              }`}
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
          <div className="absolute top-40 left-0 right-0 border-t-2 border-ink pt-1">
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
