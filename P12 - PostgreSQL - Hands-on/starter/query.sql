-- Nomor 2
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140143', 'Khairul Rijal Syauqi');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 3
FROM mahasiswa AS m
JOIN matkul AS mk
  ON mk.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012')
WHERE m.nim = '123140143';

-- Nomor 3
SELECT
  m.nim,
  m.nama AS nama_mahasiswa,
  mk.kode AS kode_matkul,
  mk.nama AS nama_matkul,
  mk.sks,
  k.semester
FROM krs AS k
JOIN mahasiswa AS m ON m.id = k.mahasiswa_id
JOIN matkul AS mk ON mk.id = k.matkul_id
WHERE k.semester = 3
ORDER BY m.nim, mk.kode;

-- Nomor 4
SELECT
  m.nim,
  m.nama,
  SUM(mk.sks) AS total_sks
FROM mahasiswa AS m
JOIN krs AS k ON k.mahasiswa_id = m.id
JOIN matkul AS mk ON mk.id = k.matkul_id
GROUP BY m.id, m.nim, m.nama
HAVING SUM(mk.sks) > 6
ORDER BY total_sks DESC, m.nim;