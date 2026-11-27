export function axisRange(minYear, maxYear) {
  const start = Math.floor(minYear / 10) * 10;
  let end = Math.ceil(maxYear / 10) * 10;
  if (end <= start) end = start + 10;
  return { start, end };
}

export function decadeTicks(start, end) {
  const ticks = [];
  for (let year = start; year <= end; year += 10) ticks.push(year);
  return ticks;
}

export function positionPct(year, start, end) {
  return ((year - start) / (end - start)) * 100;
}
