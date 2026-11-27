import { request } from "./api";

export const listPlaylists = () => request("/playlists/");
export const getPlaylist = (id) => request(`/playlists/${id}`);
export const createPlaylist = (data) =>
  request("/playlists/", { method: "POST", body: JSON.stringify(data) });
export const renamePlaylist = (id, data) =>
  request(`/playlists/${id}`, { method: "PATCH", body: JSON.stringify(data) });
export const deletePlaylist = (id) =>
  request(`/playlists/${id}`, { method: "DELETE" });
export const addAlbum = (playlistId, data) =>
  request(`/playlists/${playlistId}/items`, {
    method: "POST",
    body: JSON.stringify(data),
  });
export const removeAlbum = (playlistId, albumId) =>
  request(`/playlists/${playlistId}/items/${albumId}`, { method: "DELETE" });
export const reorderAlbums = (playlistId, albumIds) =>
  request(`/playlists/${playlistId}/items`, {
    method: "PATCH",
    body: JSON.stringify({ album_ids: albumIds }),
  });
