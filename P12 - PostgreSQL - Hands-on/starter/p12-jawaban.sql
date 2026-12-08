-- Nomor 2
INSERT INTO mahasiswa (nim, nama)
VALUES ('123140143', 'Khairul Rijal Syauqi');

INSERT INTO krs (mahasiswa_id, matkul_id, semester)
SELECT m.id, mk.id, 3
FROM mahasiswa AS m
JOIN matkul AS mk
  ON mk.kode IN ('IF25-22014', 'IF25-22017', 'IF25-21012')
WHERE m.nim = '123140143';
