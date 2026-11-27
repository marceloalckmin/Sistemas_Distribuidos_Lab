import {
  axisRange,
  decadeTicks,
  positionPct,
} from "../../../src/utils/timeline";

test("axisRange snaps to full decades around the albums", () => {
  expect(axisRange(1959, 2013)).toEqual({ start: 1950, end: 2020 });
});

test("axisRange is safe when min equals max", () => {
  const { start, end } = axisRange(1971, 1971);
  expect(end).toBeGreaterThan(start);
});

test("decadeTicks steps by 10 inclusive", () => {
  expect(decadeTicks(1950, 1990)).toEqual([1950, 1960, 1970, 1980, 1990]);
});

test("positionPct maps start to 0 and end to 100", () => {
  expect(positionPct(1950, 1950, 2020)).toBe(0);
  expect(positionPct(2020, 1950, 2020)).toBe(100);
  expect(positionPct(1985, 1950, 2020)).toBe(50);
});
