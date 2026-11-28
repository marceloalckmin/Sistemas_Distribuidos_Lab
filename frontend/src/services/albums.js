import { request } from "./api";

export const listAlbums = () => request("/albums/");
export const searchAlbums = (q) =>
  request(`/albums/?q=${encodeURIComponent(q)}`);
export const getAlbum = (id) => request(`/albums/${id}`);
export const createAlbum = (data) =>
  request("/albums/", { method: "POST", body: JSON.stringify(data) });
export const updateAlbum = (id, data) =>
  request(`/albums/${id}`, { method: "PATCH", body: JSON.stringify(data) });
export const deleteAlbum = (id) =>
  request(`/albums/${id}`, { method: "DELETE" });
