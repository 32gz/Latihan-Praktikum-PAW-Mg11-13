CREATE TABLE kategori (
  id SERIAL PRIMARY KEY,
  nama VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE item (
  id SERIAL PRIMARY KEY,
  kode_alat VARCHAR(12) UNIQUE NOT NULL,
  judul TEXT NOT NULL CHECK (char_length(trim(judul)) >= 3),
  kategori_id INT NOT NULL REFERENCES kategori(id) ON DELETE RESTRICT,
  jumlah INT NOT NULL CHECK (jumlah >= 0),
  kondisi VARCHAR(20) NOT NULL CHECK (kondisi IN ('Baik', 'Rusak Ringan', 'Rusak Berat'))
);
