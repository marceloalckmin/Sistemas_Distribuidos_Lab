import { axisRange, decadeTicks, positionPct } from "../utils/timeline";

export default function Timeline({
  albums,
  onAlbumClick,
  onAlbumEdit,
  emptyText = "Nenhum álbum cadastrado",
}) {
  if (!albums || albums.length === 0) {
    return <p className="py-8 text-center text-gray-500">{emptyText}</p>;
  }

  const years = albums.map((album) => album.release_year);
  const { start, end } = axisRange(Math.min(...years), Math.max(...years));
  const ticks = decadeTicks(start, end);

  return (
    <section
      aria-label="Linha do tempo de álbuns"
      className="overflow-x-auto pb-6"
    >
      <div className="relative h-44 min-w-[800px]">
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
            style={{ left: `${positionPct(album.release_year, start, end)}%` }}
            className={`absolute w-32 -translate-x-1/2 cursor-pointer rounded-lg border border-gray-200 bg-white p-2 text-left text-xs shadow-sm hover:shadow-md ${
              index % 2 === 0 ? "top-8" : "top-24"
            }`}
          >
            <span className="block truncate font-semibold">{album.title}</span>
            <span className="block truncate text-gray-500">{album.artist}</span>
            <span className="block text-gray-400">{album.release_year}</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onAlbumEdit?.(album);
              }}
              className="mt-1 text-[10px] text-indigo-600 hover:underline"
            >
              Editar
            </button>
          </div>
        ))}
        <div className="absolute bottom-0 left-0 right-0 border-t border-gray-300 pt-1">
          {ticks.map((tick) => (
            <span
              key={tick}
              style={{ left: `${positionPct(tick, start, end)}%` }}
              className="absolute -translate-x-1/2 text-xs text-gray-400"
            >
              {tick}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
