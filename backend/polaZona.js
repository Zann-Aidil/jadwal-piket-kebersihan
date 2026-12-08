"use strict";

const PETA_GEDUNG = {
  FT: "Gedung Fakultas Teknik",
  PR: "Gedung Perpustakaan Kampus",
  RK: "Gedung Administrasi Rektorat",
};

const PETA_LANTAI = {
  L1: "Lantai 1",
  L2: "Lantai 2",
  L3: "Lantai 3",
};

const PETA_AREA = {
  KLS: {
    jenis_area: "Ruang Kelas Perkuliahan",
    peralatan_wajib: "Sapu ijuk, kain pel lantai, lap meja dosen",
  },
  LAB: {
    jenis_area: "Laboratorium Komputer",
    peralatan_wajib: "Penyedot debu kering, lap mikrofiber, kantong sampah kering",
  },
  SNT: {
    jenis_area: "Ruang Sanitasi dan Wastafel",
    peralatan_wajib: "Sikat keramik, cairan disinfektan, isi ulang sabun tangan",
  },
  KRD: {
    jenis_area: "Koridor Utama dan Tangga",
    peralatan_wajib: "Pel dorong lebar, sapu lantai, pengki besi",
  },
};

const DAFTAR_PILIHAN_ZONA = [
  "GD-FT-L1-KLS",
  "GD-FT-L1-SNT",
  "GD-FT-L2-LAB",
  "GD-FT-L3-KLS",
  "GD-PR-L1-KRD",
  "GD-PR-L2-KLS",
  "GD-RK-L1-KRD",
  "GD-RK-L2-SNT",
];

function terjemahkanKodeZona(kodeZona) {
  const bersih = String(kodeZona || "").trim().toUpperCase();
  const bagian = bersih.split("-");
  const kodeGedung = bagian[1] || "";
  const kodeLantai = bagian[2] || "";
  const kodeArea = bagian[3] || "";

  const namaGedung = PETA_GEDUNG[kodeGedung] || "Gedung Kampus Umum";
  const namaLantai = PETA_LANTAI[kodeLantai] || "Lantai Dasar";
  const rincianArea = PETA_AREA[kodeArea] || {
    jenis_area: "Area Kebersihan Umum",
    peralatan_wajib: "Sapu, pengki, dan kain pel standar",
  };

  return {
    kode_zona: bersih,
    nama_gedung: namaGedung,
    nama_lantai: namaLantai,
    jenis_area: rincianArea.jenis_area,
    lokasi_lengkap: `${namaGedung}, ${namaLantai} (${rincianArea.jenis_area})`,
    peralatan_wajib: rincianArea.peralatan_wajib,
  };
}

function lampirkanDetailZona(barisJadwal) {
  return {
    ...barisJadwal,
    detail_zona: terjemahkanKodeZona(barisJadwal.kode_zona),
  };
}

module.exports = {
  DAFTAR_PILIHAN_ZONA,
  terjemahkanKodeZona,
  lampirkanDetailZona,
};
