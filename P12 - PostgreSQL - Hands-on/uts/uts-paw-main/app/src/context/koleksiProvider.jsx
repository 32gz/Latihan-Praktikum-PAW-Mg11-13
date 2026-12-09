import { useEffect, useState } from 'react'
import { KoleksiContext } from './koleksiContext.js'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

async function kirimPermintaan(url, options, pesanGagal) {
  const res = await fetch(url, options)
  if (!res.ok) {
    const errData = await res.json().catch(() => ({}))
    throw new Error(errData.detail || `${pesanGagal} (status ${res.status})`)
  }
  if (res.status === 204) return null
  return res.json()
}

export function KoleksiProvider({ children }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let aktif = true
    async function muat() {
      try {
        const data = await kirimPermintaan(`${API_URL}/item`, undefined, 'Gagal memuat data')
        if (aktif) setItems(data)
      } catch (err) {
        if (aktif) setError(err.message)
      } finally {
        if (aktif) setLoading(false)
      }
    }
    muat()
    return () => {
      aktif = false
    }
  }, [])

  const tambah = async (item) => {
    const baru = await kirimPermintaan(
      `${API_URL}/item`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, jumlah: Number(item.jumlah) }),
      },
      'Gagal menambah data',
    )
    setItems((lama) => [...lama, baru])
    return baru
  }

  const ubah = async (id, item) => {
    const diperbarui = await kirimPermintaan(
      `${API_URL}/item/${id}`,
      {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...item, jumlah: Number(item.jumlah) }),
      },
      'Gagal memperbarui data',
    )
    setItems((lama) => lama.map((x) => (String(x.id) === String(id) ? diperbarui : x)))
    return diperbarui
  }

  const hapus = async (id) => {
    await kirimPermintaan(`${API_URL}/item/${id}`, { method: 'DELETE' }, 'Gagal menghapus data')
    setItems((lama) => lama.filter((item) => String(item.id) !== String(id)))
  }

  const saranKategori = (judul, signal) =>
    kirimPermintaan(
      `${API_URL}/saran-kategori`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ judul }),
        signal,
      },
      'Gagal meminta saran AI',
    )

  return (
    <KoleksiContext.Provider value={{ items, loading, error, tambah, ubah, hapus, saranKategori }}>
      {children}
    </KoleksiContext.Provider>
  )
}