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
  const sorted = [...albums].sort(
    (a, b) => a.release_year - b.release_year,
  );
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
