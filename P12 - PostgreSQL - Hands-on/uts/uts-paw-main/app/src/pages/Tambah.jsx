import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DAFTAR_KATEGORI, DAFTAR_KONDISI } from '../constants/inventaris.js'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = { judul: 'PC Desktop', kategori: 'Komputer', kodeAlat: 'KOM001', jumlah: '20', kondisi: 'Baik', }

export default function Tambah() {
  const { tambah } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const simpan = async (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    setGalat('')
    try {
      await tambah({ ...form, judul: form.judul.trim(), kodeAlat: form.kodeAlat.trim() })
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    }
  }

  return (
    <form className="formulir" onSubmit={simpan} noValidate>
      <h1>Tambah Barang Inventaris Laboratorium</h1>

      <label htmlFor="judul">Judul</label>
      <input id="judul" name="judul" value={form.judul} onChange={ubah} />
      {galat && <p role="alert">{galat}</p>}

      <label htmlFor="kategori">Kategori</label>
      <select id="kategori" name="kategori" value={form.kategori} onChange={ubah}>
        {DAFTAR_KATEGORI.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>

      <label htmlFor="kodeAlat">Kode Alat</label>
      <input id="kodeAlat" name="kodeAlat" value={form.kodeAlat} onChange={ubah} />

      <label htmlFor="jumlah">Jumlah</label>
      <input id="jumlah" type="number" min="0" name="jumlah" value={form.jumlah} onChange={ubah} />

      <label htmlFor="kondisi">Kondisi</label>
      <select id="kondisi" name="kondisi" value={form.kondisi} onChange={ubah}>
        {DAFTAR_KONDISI.map((k) => (
          <option key={k}>{k}</option>
        ))}
      </select>

      <button type="submit">Simpan</button>
    </form>
  )
}