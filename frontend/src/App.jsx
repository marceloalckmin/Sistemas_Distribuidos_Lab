import { useEffect, useState } from "react";
import Timeline from "./components/Timeline";
import { listAlbums } from "./services/albums";

export default function App() {
  const [albums, setAlbums] = useState([]);
  useEffect(() => {
    listAlbums()
      .then(setAlbums)
      .catch((err) => console.error(err.message));
  }, []);

  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">TimelineLP</h1>
      <Timeline albums={albums} />
    </main>
  );
}
