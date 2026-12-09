"use client";

import { useRef, useState } from "react";

const KATEGORI = ["akademik", "jadwal", "kegiatan", "lainnya"];

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [info, setInfo] = useState("");
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState(null);
  const abortRef = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    if (teks.trim().length < 50) {
      setGalat("Teks pengumuman minimal 50 karakter.");
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setMemuat(true);
    setGalat("");
    setInfo("");

    try {
      const res = await fetch("http://127.0.0.1:8000/ringkas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (res.status === 502) {
          throw new Error(errData.detail || "Layanan AI bermasalah (502 Bad Gateway). Silakan coba lagi.");
        }
        throw new Error(errData.detail || `Permintaan gagal (status ${res.status}).`);
      }

      const data = await res.json();
      setHasil(data);
    } catch (err) {
      if (err.name === "AbortError") {
        setInfo("Permintaan dibatalkan.");
      } else {
        setGalat(err.message || "Terjadi kesalahan saat menghubungi server.");
      }
    } finally {
      setMemuat(false);
      abortRef.current = null;
    }
  }

  function handleBatal() {
    abortRef.current?.abort();
  }

  function ubahPoin(index, nilaiBaru) {
    setHasil((prev) => ({
      ...prev,
      poin: prev.poin.map((p, i) => (i === index ? nilaiBaru : p)),
    }));
  }

  return (
    <main style={{ maxWidth: 680, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label htmlFor="teks" style={{ display: "block", marginBottom: 6 }}>
          Teks pengumuman (50–4300 karakter)
        </label>
        <textarea
          id="teks"
          rows={6}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel isi pengumuman di sini..."
          style={{ width: "100%", padding: 8, marginBottom: 10 }}
        />

        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button type="submit" disabled={memuat}>
            {memuat ? "Meringkas..." : "Ringkas"}
          </button>
          {memuat && (
            <button type="button" onClick={handleBatal}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {memuat && (
        <p role="status" style={{ marginTop: 12 }}>
          Sedang meringkas pengumuman... (perkiraan 3–5 detik)
        </p>
      )}

      {info && (
        <p role="status" style={{ marginTop: 12 }}>
          {info}
        </p>
      )}

      {galat && (
        <p role="alert" style={{ marginTop: 12, color: "crimson" }}>
          {galat}
        </p>
      )}

      {hasil && (
        <section style={{ marginTop: 20, padding: 14, border: "1px solid #ccc", borderRadius: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
            <strong>Hasil Ringkasan (dapat diedit)</strong>
            <span style={{ fontSize: 12, padding: "2px 8px", background: "#eef", border: "1px solid #99c", borderRadius: 4 }}>
              Dibuat AI
            </span>
          </div>

          <label htmlFor="kategori" style={{ display: "block", marginBottom: 4 }}>
            Kategori
          </label>
          <select
            id="kategori"
            value={hasil.kategori}
            onChange={(e) => setHasil((prev) => ({ ...prev, kategori: e.target.value }))}
            style={{ marginBottom: 12, padding: 4 }}
          >
            {KATEGORI.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <p style={{ marginBottom: 6 }}>Poin ringkasan:</p>
          {hasil.poin.map((p, i) => (
            <textarea
              key={i}
              rows={2}
              value={p}
              onChange={(e) => ubahPoin(i, e.target.value)}
              style={{ width: "100%", padding: 6, marginBottom: 8 }}
            />
          ))}
        </section>
      )}
    </main>
  );
}