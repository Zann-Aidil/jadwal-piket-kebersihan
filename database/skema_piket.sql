CREATE DATABASE IF NOT EXISTS db_piket_kebersihan
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE db_piket_kebersihan;

CREATE TABLE IF NOT EXISTS jadwal_piket (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nama_petugas VARCHAR(90) NOT NULL,
    nim_atau_nip VARCHAR(30) NOT NULL,
    hari_piket ENUM('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu') NOT NULL,
    giliran_waktu ENUM('Pagi (07.00-08.00)', 'Siang (12.30-13.30)', 'Sore (16.30-17.30)') NOT NULL,
    kode_zona VARCHAR(20) NOT NULL,
    selesai_harian TINYINT(1) NOT NULL DEFAULT 0,
    catatan_pemeriksa VARCHAR(160) NULL,
    diperbarui_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

INSERT INTO jadwal_piket
(nama_petugas, nim_atau_nip, hari_piket, giliran_waktu, kode_zona, selesai_harian, catatan_pemeriksa)
VALUES
('Rizky Pratama Tanjung', '228160041', 'Senin', 'Pagi (07.00-08.00)', 'GD-FT-L1-KLS', 1, 'Lantai ruang kuliah 101 sampai 103 sudah dipel'),
('Nadya Khairunnisa', '228160019', 'Senin', 'Sore (16.30-17.30)', 'GD-FT-L2-LAB', 0, 'Menunggu praktikum jaringan selesai pukul 16.30'),
('Aldiansyah Pasaribu', '228160058', 'Selasa', 'Pagi (07.00-08.00)', 'GD-FT-L1-SNT', 1, 'Sabun cuci tangan dan air keran sudah diisi ulang'),
('Mei Sari Hutagalung', '228160033', 'Rabu', 'Siang (12.30-13.30)', 'GD-PR-L1-KRD', 0, NULL),
('Bagas Kurniawan', '228160072', 'Jumat', 'Sore (16.30-17.30)', 'GD-FT-L2-LAB', 0, 'Kosongkan tempat sampah kertas dekat meja server');
