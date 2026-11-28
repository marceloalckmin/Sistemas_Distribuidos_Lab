import { request } from "../../src/services/api";

afterEach(() => vi.unstubAllGlobals());

test("builds URL from VITE_API_URL and returns parsed JSON", async () => {
  const fetchMock = vi.fn().mockResolvedValue(
    new Response(JSON.stringify([{ id: 1, title: "Led Zeppelin IV" }]), {
      status: 200,
    }),
  );
  vi.stubGlobal("fetch", fetchMock);

  const data = await request("/albums/");

  expect(fetchMock).toHaveBeenCalledWith(
    "http://localhost:8000/albums/",
    expect.objectContaining({
      headers: { "Content-Type": "application/json" },
    }),
  );
  expect(data).toEqual([{ id: 1, title: "Led Zeppelin IV" }]);
});

test("throws the PT detail on non-ok responses", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValue(
        new Response(
          JSON.stringify({ detail: "Este �lbum j� est� na playlist" }),
          { status: 409 },
        ),
      ),
  );

  await expect(
    request("/playlists/1/items", { method: "POST", body: "{}" }),
  ).rejects.toThrow("Este �lbum j� est� na playlist");
});

test("returns null on 204", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
  );

  expect(await request("/albums/1", { method: "DELETE" })).toBeNull();
});
