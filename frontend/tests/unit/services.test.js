import { createAlbum, listAlbums } from "../../src/services/albums";
import { addAlbum, reorderAlbums } from "../../src/services/playlists";

vi.stubGlobal(
  "fetch",
  vi.fn().mockImplementation(() => new Response("{}", { status: 200 })),
);
afterEach(() => vi.clearAllMocks());

test("listAlbums hits /albums/ with trailing slash", async () => {
  await listAlbums();
  expect(fetch).toHaveBeenCalledWith(
    "http://localhost:8000/albums/",
    expect.anything(),
  );
});

test("createAlbum POSTs JSON", async () => {
  await createAlbum({
    title: "T",
    artist: "A",
    release_year: 1971,
    genre: "Rock",
  });
  expect(fetch).toHaveBeenCalledWith(
    "http://localhost:8000/albums/",
    expect.objectContaining({ method: "POST" }),
  );
});

test("addAlbum POSTs to the playlist items path", async () => {
  await addAlbum(1, { album_id: 2 });
  expect(fetch).toHaveBeenCalledWith(
    "http://localhost:8000/playlists/1/items",
    expect.objectContaining({ method: "POST" }),
  );
});

test("reorderAlbums PATCHes album_ids", async () => {
  await reorderAlbums(1, [3, 2]);
  expect(fetch).toHaveBeenCalledWith(
    "http://localhost:8000/playlists/1/items",
    expect.objectContaining({
      method: "PATCH",
      body: JSON.stringify({ album_ids: [3, 2] }),
    }),
  );
});
