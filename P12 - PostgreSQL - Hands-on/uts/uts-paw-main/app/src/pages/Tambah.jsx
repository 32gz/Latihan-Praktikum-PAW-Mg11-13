import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { DAFTAR_KATEGORI, DAFTAR_KONDISI } from '../constants/inventaris.js'
import useKoleksi from '../hooks/useKoleksi.js'
import './Tambah.css'

const AWAL = { judul: 'PC Desktop', kategori: 'Komputer', kodeAlat: 'KOM001', jumlah: '20', kondisi: 'Baik', }

export default function Tambah() {
  const { tambah, saranKategori } = useKoleksi()
  const navigate = useNavigate()
  const [form, setForm] = useState(AWAL)
  const [galat, setGalat] = useState('')
  const [memuatAi, setMemuatAi] = useState(false)
  const [infoAi, setInfoAi] = useState('')
  const [galatAi, setGalatAi] = useState('')
  const [saranAi, setSaranAi] = useState(null)
  const abortRef = useRef(null)

  const ubah = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const mintaSaranAi = async () => {
    const judul = form.judul.trim()
    if (judul.length < 3) {
      setGalatAi('Isi judul minimal 3 karakter sebelum meminta saran AI.')
      return
    }

    const controller = new AbortController()
    abortRef.current = controller
    setMemuatAi(true)
    setGalatAi('')
    setInfoAi('')

    try {
      const data = await saranKategori(judul, controller.signal)
      setSaranAi(data)
      if (DAFTAR_KATEGORI.includes(data.kategori)) {
        setForm((prev) => ({ ...prev, kategori: data.kategori }))
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        setInfoAi('Permintaan saran AI dibatalkan.')
      } else {
        setGalatAi(err.message || 'Gagal meminta saran AI.')
      }
    } finally {
      setMemuatAi(false)
      abortRef.current = null
    }
  }

  const batalSaranAi = () => {
    abortRef.current?.abort()
  }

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

      <div className="baris-ai">
        <button type="button" onClick={mintaSaranAi} disabled={memuatAi}>
          {memuatAi ? 'Meminta saran AI...' : 'Saran Kategori AI'}
        </button>
        {memuatAi && (
          <button type="button" className="tombol-batal" onClick={batalSaranAi}>
            Batal
          </button>
        )}
      </div>

      {memuatAi && (
        <p role="status" className="status-ai">
          Meminta saran kategori AI... (perkiraan 2–5 detik)
        </p>
      )}
      {infoAi && (
        <p role="status" className="status-ai">
          {infoAi}
        </p>
      )}
      {galatAi && <p role="alert">{galatAi}</p>}

      {saranAi && (
        <div className="kotak-ai">
          <div className="kepala-ai">
            <strong>Saran Kategori: {saranAi.kategori}</strong>
            <span className="lencana-ai">Dibuat AI</span>
          </div>
          <p className="alasan-ai">{saranAi.alasan}</p>
          <small>Anda tetap dapat mengubah kategori di bawah ini sebelum menyimpan.</small>
        </div>
      )}

      <label htmlFor="kategori">
        Kategori {saranAi && <span className="lencana-ai">Dibuat AI</span>}
      </label>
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