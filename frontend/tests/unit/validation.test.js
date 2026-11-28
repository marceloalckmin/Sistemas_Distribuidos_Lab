import { validateAlbum } from "../../src/services/validation";

test("flags missing fields in Portuguese", () => {
  const errors = validateAlbum({
    title: "",
    artist: "",
    release_year: "",
    genre: "",
  });
  expect(errors.title).toBeTruthy();
  expect(errors.artist).toBeTruthy();
  expect(errors.release_year).toBeTruthy();
  expect(errors.genre).toBeTruthy();
});

test("flags years outside 1900-2100", () => {
  expect(
    validateAlbum({ title: "T", artist: "A", release_year: 1899, genre: "R" })
      .release_year,
  ).toBeTruthy();
  expect(
    validateAlbum({ title: "T", artist: "A", release_year: 2101, genre: "R" })
      .release_year,
  ).toBeTruthy();
});

test("passes for a valid album", () => {
  expect(
    validateAlbum({
      title: "T",
      artist: "A",
      release_year: 1971,
      genre: "Rock",
    }),
  ).toEqual({});
});
