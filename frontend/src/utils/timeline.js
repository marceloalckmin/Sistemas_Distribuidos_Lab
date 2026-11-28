export function axisRange(minYear, maxYear) {
  const start = Math.floor(minYear / 10) * 10;
  let end = Math.ceil(maxYear / 10) * 10;
  if (end <= start) end = start + 10;
  return { start, end };
}

export function tickStep(start, end) {
  return end - start <= 30 ? 5 : 10;
}

export function decadeTicks(start, end, step = 10) {
  const ticks = [];
  for (let year = start; year <= end; year += step) ticks.push(year);
  return ticks;
}

export function positionPct(year, start, end) {
  return ((year - start) / (end - start)) * 100;
}

export function closeGroups(albums, threshold = 3) {
  const sorted = [...albums].sort((a, b) => a.release_year - b.release_year);
  const groups = [];
  for (let i = 0; i < sorted.length - 1; i++) {
    const a = sorted[i];
    const b = sorted[i + 1];
    if (b.release_year - a.release_year <= threshold) {
      groups.push([a, b]);
    }
  }
  return groups;
}

const CARD_MIN_GAP_PCT = 18;

export const ZOOM_SPAN_YEARS = 60;
export const PX_PER_DECADE = 120;

export function isZoomedSpan(start, end, threshold = ZOOM_SPAN_YEARS) {
  return end - start > threshold;
}

export function axisMinWidth(start, end, pxPerDecade = PX_PER_DECADE) {
  const decades = (end - start) / 10;
  return Math.ceil(decades * pxPerDecade) + 80; // + padding horizontal
}

export function assignLanes(albums, start, end, minGapPct = CARD_MIN_GAP_PCT) {
  const sorted = [...albums].sort(
    (a, b) => a.release_year - b.release_year || a.id - b.id,
  );
  const lanes = { above: [], below: [] };
  const placement = new Map();
  for (const album of sorted) {
    const pct = positionPct(album.release_year, start, end);
    const fits = (lane) => lane.every((p) => Math.abs(p - pct) >= minGapPct);
    if (fits(lanes.above)) {
      lanes.above.push(pct);
      placement.set(album.id, "above");
    } else if (fits(lanes.below)) {
      lanes.below.push(pct);
      placement.set(album.id, "below");
    } else {
      lanes.above.push(pct);
      placement.set(album.id, "above");
    }
  }
  return placement;
}
