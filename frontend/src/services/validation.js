export function validateAlbum({ title, artist, release_year, genre }) {
  const errors = {};
  if (!title?.trim()) errors.title = "Título é obrigatório";
  if (!artist?.trim()) errors.artist = "Artista é obrigatório";
  const year = Number(release_year);
  if (!Number.isInteger(year) || year < 1900 || year > 2100) {
    errors.release_year = "O ano deve estar entre 1900 e 2100";
  }
  if (!genre?.trim()) errors.genre = "Gênero é obrigatório";
  return errors;
}
