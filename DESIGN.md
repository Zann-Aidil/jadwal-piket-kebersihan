# Arah Desain Antarmuka: Jadwal Piket Kebersihan

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

## Pembacaan Produk (Design Read)
Aplikasi ini dipakai oleh koordinator kebersihan gedung kampus dan mahasiswa piket laboratorium untuk membagi giliran harian, mengecek standar peralatan tiap zona, serta menandai pekerjaan yang selesai. Visualnya mengambil karakter papan klip (clipboard) inventaris fasilitas gedung yang lugas dan tahan salah tekan di layar ponsel.

## Alasan Keputusan Visual (Satu Baris per Keputusan)
- Latar abu batu hangat (`#F5F5F0`) dan panel putih (`#FFFFFF`) memberi pemisahan bidang antara formulir input dan papan checklist tanpa efek kabur atau gradasi dekoratif.
- Warna inti hijau pinus tua (`#2B4C3F`) dipilih untuk kepala halaman, tombol simpan jadwal, dan cincin fokus papan ketik dengan kontras di atas 9:1 terhadap teks putih.
- Warna aksen cokelat kekuningan (`#FDF3E7` dengan teks `#7A3E06`) khusus menyorot jumlah giliran yang belum selesai, status muat, serta pemberitahuan pencarian kosong.
- Area sentuh kotak centang (`label.bungkus-centang`) diperbesar minimal `44px` tinggi dengan label status teks (`Belum Dicek` / `Sudah Selesai`) sehingga perubahan status tidak bergantung pada warna saja.
- Sandi zona (`GD-FT-L2-LAB`) dicetak menggunakan huruf monospace berbingkai supaya mudah dicocokkan dengan tabel kamus zona di bagian bawah halaman.
- Ritme halaman memakai `RHYTHM 2`: pita status koneksi dan tiga angka rekap di bagian atas, diikuti komposisi asimetris 4:8 antara formulir tambah jadwal dan tabel checklist harian, lalu tabel kamus zona lebar penuh.
- Gerak dibatasi pada `MOTION 1` tanpa animasi masuk bertumpuk, dengan dukungan penuh `prefers-reduced-motion`.
