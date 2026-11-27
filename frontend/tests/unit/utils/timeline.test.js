import {
  assignLanes,
  axisMinWidth,
  closeGroups,
  isZoomedSpan,
  tickStep,
} from "../../../src/utils/timeline";

const album = (id, release_year) => ({ id, release_year });

test("tickStep uses 5-year ticks for short ranges", () => {
  expect(tickStep(1970, 2000)).toBe(5);
});

test("tickStep uses 10-year ticks for long ranges", () => {
  expect(tickStep(1930, 2020)).toBe(10);
});

test("closeGroups pairs albums within the age threshold", () => {
  const albums = [album(1, 1971), album(2, 1972), album(3, 1997)];
  const groups = closeGroups(albums);
  expect(groups).toHaveLength(1);
  expect(groups[0][0].id).toBe(1);
  expect(groups[0][1].id).toBe(2);
});

test("closeGroups ignores albums far apart regardless of order", () => {
  const albums = [album(3, 1997), album(1, 1971), album(2, 1985)];
  expect(closeGroups(albums)).toHaveLength(0);
});

test("assignLanes keeps distant albums on the same (above) lane", () => {
  const albums = [album(1, 1971), album(2, 1997)];
  const lanes = assignLanes(albums, 1970, 2000);
  expect(lanes.get(1)).toBe("above");
  expect(lanes.get(2)).toBe("above");
});

test("assignLanes moves a colliding album below the line", () => {
  const albums = [album(1, 1971), album(2, 1972)];
  const lanes = assignLanes(albums, 1970, 1980);
  expect(lanes.get(1)).toBe("above");
  expect(lanes.get(2)).toBe("below");
});

test("assignLanes is order-independent", () => {
  const a = assignLanes([album(1, 1971), album(2, 1972)], 1970, 1980);
  const b = assignLanes([album(2, 1972), album(1, 1971)], 1970, 1980);
  expect(a.get(1)).toBe(b.get(1));
  expect(a.get(2)).toBe(b.get(2));
});

test("isZoomedSpan is true only above the year threshold", () => {
  expect(isZoomedSpan(1930, 2020)).toBe(true);
  expect(isZoomedSpan(1970, 2020)).toBe(false);
});

test("axisMinWidth scales with decades", () => {
  // 9 décadas × 120px + 80px de padding
  expect(axisMinWidth(1930, 2020)).toBe(1160);
  expect(axisMinWidth(1970, 1980)).toBe(200); // 1 década, abaixo do mínimo visual
});
