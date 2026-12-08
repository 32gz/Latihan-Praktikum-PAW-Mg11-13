"use client";

import { useEffect, useState } from "react";
import KartuMatkul from "../components/KartuMatkul";

const formKosong = { kode: "", nama: "", sks: "" };

export default function Beranda() {
  const [matkul, setMatkul] = useState([]);
  const [memuat, setMemuat] = useState(true);
  const [errorMuat, setErrorMuat] = useState("");
  const [form, setForm] = useState(formKosong);
  const [errorField, setErrorField] = useState({});
  const [errorKirim, setErrorKirim] = useState("");
  const [berhasil, setBerhasil] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(setMatkul)
      .catch((error) => setErrorMuat(error.message))
      .finally(() => setMemuat(false));
  }, []);

  function ubahForm(event) {
    const { name, value } = event.target;
    setForm((sebelumnya) => ({ ...sebelumnya, [name]: value }));
    setErrorField((sebelumnya) => ({ ...sebelumnya, [name]: "" }));
    setErrorKirim("");
    setBerhasil("");
  }

  async function tambahMatkul(event) {
    event.preventDefault();
    setErrorField({});
    setErrorKirim("");
    setBerhasil("");

    try {
      const response = await fetch("http://localhost:8000/matkul", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (response.status === 422) {
        const kesalahan = {};
        for (const item of data.detail) {
          const field = item.loc[item.loc.length - 1];
          if (["kode", "nama", "sks"].includes(field)) {
            kesalahan[field] = item.msg;
          }
        }
        setErrorField(kesalahan);
        return;
      }

      if (!response.ok) {
        setErrorKirim(
          typeof data.detail === "string"
            ? data.detail
            : `Request gagal: HTTP ${response.status}`,
        );
        return;
      }

      setMatkul((sebelumnya) => [...sebelumnya, data]);
      setForm({ ...formKosong });
      setBerhasil("Mata kuliah berhasil ditambahkan.");
    } catch (error) {
      setErrorKirim(error.message);
    }
  }

  return (
    <main>
      <h1>Mata kuliah</h1>

      <form onSubmit={tambahMatkul}>
        <label htmlFor="kode">Kode</label>
        <input id="kode" name="kode" value={form.kode} onChange={ubahForm} />
        {errorField.kode && <p role="alert">{errorField.kode}</p>}

        <label htmlFor="nama">Nama</label>
        <input id="nama" name="nama" value={form.nama} onChange={ubahForm} />
        {errorField.nama && <p role="alert">{errorField.nama}</p>}

        <label htmlFor="sks">SKS</label>
        <input
          id="sks"
          name="sks"
          value={form.sks}
          onChange={ubahForm}
        />
        {errorField.sks && <p role="alert">{errorField.sks}</p>}

        <button type="submit">Tambah mata kuliah</button>
        {errorKirim && <p role="alert">{errorKirim}</p>}
        {berhasil && <p>{berhasil}</p>}
      </form>

      {memuat && <p>Memuat data...</p>}
      {errorMuat && <p role="alert">Gagal memuat data: {errorMuat}</p>}
      {!memuat &&
        !errorMuat &&
        matkul.map((item) => <KartuMatkul key={item.kode} {...item} />)}
    </main>
  );
}