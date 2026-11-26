def test_create_album_returns_201(client):
    r = client.post("/albums/", json={
        "title": "Kind of Blue", "artist": "Miles Davis", "release_year": 1959, "genre": "Jazz"})
    assert r.status_code == 201
    body = r.json()
    assert body["title"] == "Kind of Blue" and body["release_year"] == 1959

def test_invalid_year_returns_422(client):
    r = client.post("/albums/", json={"title": "X", "artist": "Y", "release_year": 1800})
    assert r.status_code == 422

def test_list_ordered_and_filtered(client):
    client.post("/albums/", json={"title": "B", "artist": "A", "release_year": 1977, "genre": "Rock"})
    client.post("/albums/", json={"title": "A", "artist": "B", "release_year": 1959, "genre": "Jazz"})
    body = client.get("/albums/", params={"q": "B"}).json()
    assert [a["release_year"] for a in body] == sorted(a["release_year"] for a in body)

def test_missing_album_404(client):
    assert client.get("/albums/999").status_code == 404

def test_patch_and_delete(client):
    a = client.post("/albums/", json={
        "title": "Low", "artist": "David Bowie", "release_year": 1977, "genre": "Rock"}).json()
    assert client.patch(f"/albums/{a['id']}", json={"genre": "Rock"}).json()["genre"] == "Rock"
    assert client.delete(f"/albums/{a['id']}").status_code == 204
    assert client.get(f"/albums/{a['id']}").status_code == 404
