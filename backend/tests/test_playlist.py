def _album(client, title, year):
    return client.post("/albums/", json={
        "title": title, "artist": "A", "release_year": year, "genre": "Rock"}).json()

def test_playlist_crud(client):
    p = client.post("/playlists/", json={"name": "Chuva"}).json()
    assert client.patch(f"/playlists/{p['id']}", json={"name": "Domingo"}).json()["name"] == "Domingo"
    assert client.delete(f"/playlists/{p['id']}").status_code == 204
    assert client.get(f"/playlists/{p['id']}").status_code == 404

def test_items_ordered_with_album_data(client):
    a1, a2 = _album(client, "Closer", 1980), _album(client, "Low", 1977)
    p = client.post("/playlists/", json={"name": "P"}).json()
    for a in (a1, a2):
        client.post(f"/playlists/{p['id']}/items", json={"album_id": a["id"]})
    body = client.get(f"/playlists/{p['id']}").json()
    assert [i["album"]["title"] for i in body["items"]] == ["Closer", "Low"]
    assert body["items"][0]["album"]["artist"] == "A"

def test_duplicate_item_409(client):
    a = _album(client, "Closer", 1980)
    p = client.post("/playlists/", json={"name": "P"}).json()
    url = f"/playlists/{p['id']}/items"
    client.post(url, json={"album_id": a["id"]})
    assert client.post(url, json={"album_id": a["id"]}).status_code == 409

def test_reorder(client):
    a1, a2 = _album(client, "Closer", 1980), _album(client, "Low", 1977)
    p = client.post("/playlists/", json={"name": "P"}).json()
    for a in (a1, a2):
        client.post(f"/playlists/{p['id']}/items", json={"album_id": a["id"]})
    body = client.patch(f"/playlists/{p['id']}/items",
                        json={"album_ids": [a2["id"], a1["id"]]}).json()
    assert [i["album"]["id"] for i in body["items"]] == [a2["id"], a1["id"]]

def test_remove_missing_item_404(client):
    a = _album(client, "Closer", 1980)
    p = client.post("/playlists/", json={"name": "P"}).json()
    assert client.delete(f"/playlists/{p['id']}/items/{a['id']}").status_code == 404

def test_deleting_album_cascades(client):
    a = _album(client, "Closer", 1980)
    p = client.post("/playlists/", json={"name": "P"}).json()
    client.post(f"/playlists/{p['id']}/items", json={"album_id": a["id"]})
    client.delete(f"/albums/{a['id']}")
    assert client.get(f"/playlists/{p['id']}").json()["items"] == []