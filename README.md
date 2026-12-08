# Jadwal Piket Kebersihan

Aplikasi CRUD sederhana berbasis Node.js REST API, MySQL, dan Vanilla JavaScript untuk mengatur pembagian giliran piket kebersihan gedung kampus serta checklist penyelesaian harian. Kode zona ruangan di database seperti `GD-FT-L2-LAB` diterjemahkan otomatis menjadi nama gedung, lantai, jenis ruang, dan standar peralatan kebersihan yang wajib disiapkan.

## Tumpukan Teknologi

- Node.js (`node:http` bawaan dengan dukungan opsional `mysql2/promise`)
- MySQL 8.0 untuk penyimpanan permanen, dilengkapi cadangan penyimpanan memori lokal otomatis saat MySQL belum dijalankan
- HTML5, CSS3 responsif, dan Vanilla JavaScript tanpa bundel eksternal
- Postman Collection v2.1 untuk pengujian endpoint REST API

## Endpoint Utama dan Pemetaan Zona

| Endpoint / Modul | Kegunaan |
| --- | --- |
| `GET /api/status` | Memeriksa mode penyimpanan aktif (`mysql` atau `memori-lokal`) beserta daftar kamus zona |
| `GET /api/piket` | Mengambil daftar jadwal piket dengan dukungan filter `hari`, `giliran`, dan `status` |
| `POST /api/piket` | Menambahkan giliran piket baru setelah memvalidasi pola kode `GD-<GEDUNG>-L<LANTAI>-<AREA>` |
| `PATCH /api/piket/:id/status` | Memperbarui checklist penyelesaian harian (`selesai_harian`) dan catatan pemeriksa |
| `DELETE /api/piket/:id` | Menghapus baris jadwal piket berdasarkan ID |

## Cara Menjalankan Lokal

Aplikasi dapat langsung dijalankan tanpa ketergantungan wajib karena server otomatis memakai cadangan memori lokal apabila MySQL belum dikonfigurasi:

```bash
node backend/server.js
```

Buka `http://localhost:4000` di peramban untuk menggunakan antarmuka web, atau impor berkas `postman/piket_kebersihan.postman_collection.json` ke Postman.

Jika ingin menghubungkan ke database MySQL lokal:

1. Impor berkas `database/skema_piket.sql` ke MySQL.
2. Pasang driver MySQL dengan `npm install mysql2`.
3. Jalankan server sambil menetapkan variabel lingkungan `PIKET_DB_HOST=127.0.0.1`, `PIKET_DB_USER=root`, `PIKET_DB_PASSWORD=...`, dan `PIKET_DB_NAME=db_piket_kebersihan`.

## Lisensi

Proyek ini dilisensikan di bawah [MIT License](LICENSE), hak cipta (c) 2026 Fauzan Aidil Luthfi.
