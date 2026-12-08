"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Request gagal: HTTP ${response.status}`);
        }
        return response.json();
      })
      .then(setMatkul)
      .catch((error) => setError(error.message))
      .finally(() => setMemuat(false));
  }, []);

  return (
    <main>
      <h1>Mata kuliah</h1>
      {memuat && <p>Memuat data...</p>}
      {error && <p role="alert">Gagal memuat data: {error}</p>}
      {!memuat && !error &&
        matkul.map((item) => <KartuMatkul key={item.kode} {...item} />)}
    </main>
  );
}