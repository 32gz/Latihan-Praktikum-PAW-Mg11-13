INSERT INTO kategori (nama) VALUES
  ('Komputer'),
  ('Jaringan'),
  ('Multimedia'),
  ('Elektronika'),
  ('Alat Ukur');

INSERT INTO item (kode_alat, judul, kategori_id, jumlah, kondisi) VALUES
  ('KOM001', 'PC Desktop', 1, 20, 'Baik'),
  ('KOM002', 'Laptop', 1, 15, 'Baik'),
  ('JAR001', 'Router', 2, 10, 'Baik'),
  ('JAR002', 'Switch', 2, 7, 'Baik'),
  ('MUL001', 'Printer', 3, 3, 'Baik'),
  ('MUL002', 'Speaker', 3, 4, 'Baik'),
  ('ELK001', 'Arduino Uno', 4, 20, 'Baik'),
  ('ELK002', 'Raspberry Pi', 4, 20, 'Baik'),
  ('UKR001', 'Power Meter', 5, 8, 'Baik'),
  ('UKR002', 'USB Tester', 5, 6, 'Baik');
