import { closeGroups, tickStep } from "../../../src/utils/timeline";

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
