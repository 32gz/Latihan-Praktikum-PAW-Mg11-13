import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { DAFTAR_KATEGORI, DAFTAR_KONDISI } from '../constants/inventaris.js'
import useKoleksi from '../hooks/useKoleksi.js'

export default function Detail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { items, loading, ubah, hapus } = useKoleksi()
  const item = items.find((i) => String(i.id) === id)
  const [sedangEdit, setSedangEdit] = useState(false)
  const [form, setForm] = useState(null)
  const [galat, setGalat] = useState('')

  if (loading) return <p>Memuat data...</p>
  if (!item) {
    return (
      <section>
        <h1>Item tidak ditemukan</h1>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </section>
    )
  }

  const mulaiEdit = () => {
    setForm({
      judul: item.judul,
      kategori: item.kategori,
      kodeAlat: item.kodeAlat,
      jumlah: String(item.jumlah),
      kondisi: item.kondisi,
    })
    setGalat('')
    setSedangEdit(true)
  }

  const ubahInput = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const simpanEdit = async (e) => {
    e.preventDefault()
    if (form.judul.trim().length < 3) {
      setGalat('Judul wajib diisi, minimal 3 karakter.')
      return
    }
    setGalat('')
    try {
      await ubah(item.id, { ...form, judul: form.judul.trim(), kodeAlat: form.kodeAlat.trim() })
      setSedangEdit(false)
    } catch (err) {
      setGalat(err.message)
    }
  }

  const konfirmasiHapus = async () => {
    if (!window.confirm(`Hapus "${item.judul}"?`)) return
    setGalat('')
    try {
      await hapus(item.id)
      navigate('/koleksi')
    } catch (err) {
      setGalat(err.message)
    }
  }

  if (sedangEdit && form) {
    return (
      <form className="formulir" onSubmit={simpanEdit} noValidate>
        <h1>Edit {item.judul}</h1>
        {galat && <p role="alert">{galat}</p>}

        <label htmlFor="judul">Judul</label>
        <input id="judul" name="judul" value={form.judul} onChange={ubahInput} />

        <label htmlFor="kategori">Kategori</label>
        <select id="kategori" name="kategori" value={form.kategori} onChange={ubahInput}>
          {DAFTAR_KATEGORI.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>

        <label htmlFor="kodeAlat">Kode Alat</label>
        <input id="kodeAlat" name="kodeAlat" value={form.kodeAlat} onChange={ubahInput} />

        <label htmlFor="jumlah">Jumlah</label>
        <input id="jumlah" type="number" min="0" name="jumlah" value={form.jumlah} onChange={ubahInput} />

        <label htmlFor="kondisi">Kondisi</label>
        <select id="kondisi" name="kondisi" value={form.kondisi} onChange={ubahInput}>
          {DAFTAR_KONDISI.map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>

        <div className="aksi">
          <button type="submit">Simpan</button>
          <button type="button" onClick={() => setSedangEdit(false)}>
            Batal
          </button>
        </div>
      </form>
    )
  }

  return (
    <section>
      <h1>{item.judul}</h1>
      {galat && <p role="alert">{galat}</p>}
      <dl>
        <dt>Kategori</dt>
        <dd>{item.kategori}</dd>
        <dt>Kode Alat</dt>
        <dd>{item.kodeAlat}</dd>
        <dt>Jumlah</dt>
        <dd>{item.jumlah}</dd>
        <dt>Kondisi</dt>
        <dd>{item.kondisi}</dd>
      </dl>
      <div className="aksi">
        <button type="button" onClick={mulaiEdit}>
          Edit
        </button>
        <button type="button" onClick={konfirmasiHapus}>
          Hapus
        </button>
        <Link to="/koleksi">Kembali ke koleksi</Link>
      </div>
    </section>
  )
}