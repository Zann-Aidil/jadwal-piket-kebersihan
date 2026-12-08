"use strict";

const HARI_VALID = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const GILIRAN_VALID = [
  "Pagi (07.00-08.00)",
  "Siang (12.30-13.30)",
  "Sore (16.30-17.30)",
];

const DATA_AWAL_MEMORI = [
  {
    id: 1,
    nama_petugas: "Rizky Pratama Tanjung",
    nim_atau_nip: "228160041",
    hari_piket: "Senin",
    giliran_waktu: "Pagi (07.00-08.00)",
    kode_zona: "GD-FT-L1-KLS",
    selesai_harian: true,
    catatan_pemeriksa: "Lantai ruang kuliah 101 sampai 103 sudah dipel",
  },
  {
    id: 2,
    nama_petugas: "Nadya Khairunnisa",
    nim_atau_nip: "228160019",
    hari_piket: "Senin",
    giliran_waktu: "Sore (16.30-17.30)",
    kode_zona: "GD-FT-L2-LAB",
    selesai_harian: false,
    catatan_pemeriksa: "Menunggu praktikum jaringan selesai pukul 16.30",
  },
  {
    id: 3,
    nama_petugas: "Aldiansyah Pasaribu",
    nim_atau_nip: "228160058",
    hari_piket: "Selasa",
    giliran_waktu: "Pagi (07.00-08.00)",
    kode_zona: "GD-FT-L1-SNT",
    selesai_harian: true,
    catatan_pemeriksa: "Sabun cuci tangan dan air keran sudah diisi ulang",
  },
  {
    id: 4,
    nama_petugas: "Mei Sari Hutagalung",
    nim_atau_nip: "228160033",
    hari_piket: "Rabu",
    giliran_waktu: "Siang (12.30-13.30)",
    kode_zona: "GD-PR-L1-KRD",
    selesai_harian: false,
    catatan_pemeriksa: "",
  },
  {
    id: 5,
    nama_petugas: "Bagas Kurniawan",
    nim_atau_nip: "228160072",
    hari_piket: "Jumat",
    giliran_waktu: "Sore (16.30-17.30)",
    kode_zona: "GD-FT-L2-LAB",
    selesai_harian: false,
    catatan_pemeriksa: "Kosongkan tempat sampah kertas dekat meja server",
  },
];

let dataMemori = DATA_AWAL_MEMORI.map((baris) => ({ ...baris }));
let urutanIdMemori = 6;
let poolMysql = null;
let modePenyimpanan = "memori-lokal";

async function inisialisasiPenyimpanan() {
  if (!process.env.PIKET_DB_HOST) {
    modePenyimpanan = "memori-lokal";
    return modePenyimpanan;
  }

  try {
    const mysql = require("mysql2/promise");
    const kandidatPool = mysql.createPool({
      host: process.env.PIKET_DB_HOST,
      port: Number(process.env.PIKET_DB_PORT || 3306),
      user: process.env.PIKET_DB_USER || "root",
      password: process.env.PIKET_DB_PASSWORD || "",
      database: process.env.PIKET_DB_NAME || "db_piket_kebersihan",
      waitForConnections: true,
      connectionLimit: 5,
    });
    await kandidatPool.query("SELECT 1");
    poolMysql = kandidatPool;
    modePenyimpanan = "mysql";
  } catch {
    // Beralih ke penyimpanan memori agar server tetap dapat diuji tanpa layanan MySQL aktif.
    poolMysql = null;
    modePenyimpanan = "memori-lokal";
  }

  return modePenyimpanan;
}

function infoPenyimpanan() {
  return modePenyimpanan;
}

function validasiPayloadJadwal(input) {
  const namaPetugas = String(input.nama_petugas || "").trim();
  const nimAtauNip = String(input.nim_atau_nip || "").trim();
  const hariPiket = String(input.hari_piket || "").trim();
  const giliranWaktu = String(input.giliran_waktu || "").trim();
  const kodeZona = String(input.kode_zona || "").trim().toUpperCase();
  const catatanPemeriksa = String(input.catatan_pemeriksa || "").trim();

  if (namaPetugas.length < 3) {
    return { galat: "Nama petugas piket minimal 3 karakter." };
  }
  if (nimAtauNip.length < 4 || nimAtauNip.length > 30) {
    return { galat: "Nomor identitas (NIM atau NIP) harus 4 sampai 30 karakter." };
  }
  if (!HARI_VALID.includes(hariPiket)) {
    return { galat: "Hari piket harus dipilih antara Senin sampai Sabtu." };
  }
  if (!GILIRAN_VALID.includes(giliranWaktu)) {
    return { galat: "Giliran waktu piket tidak sesuai pilihan yang tersedia." };
  }
  if (!/^GD-(FT|PR|RK)-L[1-3]-(KLS|LAB|SNT|KRD)$/.test(kodeZona)) {
    return {
      galat:
        "Kode zona wajib mengikuti pola GD-<GEDUNG>-L<LANTAI>-<AREA>, contohnya GD-FT-L1-KLS.",
    };
  }

  return {
    nilai: {
      nama_petugas: namaPetugas,
      nim_atau_nip: nimAtauNip,
      hari_piket: hariPiket,
      giliran_waktu: giliranWaktu,
      kode_zona: kodeZona,
      selesai_harian: Boolean(input.selesai_harian),
      catatan_pemeriksa: catatanPemeriksa,
    },
  };
}

async function ambilSemuaJadwal(saringan = {}) {
  const filterHari = String(saringan.hari || "").trim();
  const filterGiliran = String(saringan.giliran || "").trim();
  const filterStatus = String(saringan.status || "").trim();

  if (poolMysql) {
    let sql = "SELECT * FROM jadwal_piket WHERE 1=1";
    const param = [];

    if (filterHari) {
      sql += " AND hari_piket = ?";
      param.push(filterHari);
    }
    if (filterGiliran) {
      sql += " AND giliran_waktu = ?";
      param.push(filterGiliran);
    }
    if (filterStatus === "selesai") {
      sql += " AND selesai_harian = 1";
    } else if (filterStatus === "belum") {
      sql += " AND selesai_harian = 0";
    }

    sql += " ORDER BY FIELD(hari_piket,'Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'), id ASC";
    const [baris] = await poolMysql.execute(sql, param);
    return baris.map((b) => ({
      ...b,
      selesai_harian: Boolean(b.selesai_harian),
    }));
  }

  return dataMemori.filter((item) => {
    const cocokHari = filterHari ? item.hari_piket === filterHari : true;
    const cocokGiliran = filterGiliran ? item.giliran_waktu === filterGiliran : true;
    const cocokStatus =
      filterStatus === "selesai"
        ? item.selesai_harian === true
        : filterStatus === "belum"
        ? item.selesai_harian === false
        : true;
    return cocokHari && cocokGiliran && cocokStatus;
  });
}

async function tambahJadwal(dataValid) {
  if (poolMysql) {
    const [hasil] = await poolMysql.execute(
      `INSERT INTO jadwal_piket
       (nama_petugas, nim_atau_nip, hari_piket, giliran_waktu, kode_zona, selesai_harian, catatan_pemeriksa)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        dataValid.nama_petugas,
        dataValid.nim_atau_nip,
        dataValid.hari_piket,
        dataValid.giliran_waktu,
        dataValid.kode_zona,
        dataValid.selesai_harian ? 1 : 0,
        dataValid.catatan_pemeriksa || null,
      ]
    );
    return {
      id: hasil.insertId,
      ...dataValid,
    };
  }

  const entriBaru = {
    id: urutanIdMemori++,
    ...dataValid,
  };
  dataMemori.push(entriBaru);
  return { ...entriBaru };
}

async function perbaruiStatusSelesai(id, selesaiHarian, catatanPemeriksa) {
  const idAngka = Number(id);
  if (!Number.isInteger(idAngka) || idAngka <= 0) {
    return null;
  }

  if (poolMysql) {
    const [hasil] = await poolMysql.execute(
      "UPDATE jadwal_piket SET selesai_harian = ?, catatan_pemeriksa = COALESCE(?, catatan_pemeriksa) WHERE id = ?",
      [
        selesaiHarian ? 1 : 0,
        typeof catatanPemeriksa === "string" ? catatanPemeriksa.trim() : null,
        idAngka,
      ]
    );
    if (hasil.affectedRows === 0) {
      return null;
    }
    const [baris] = await poolMysql.execute(
      "SELECT * FROM jadwal_piket WHERE id = ?",
      [idAngka]
    );
    return baris[0]
      ? { ...baris[0], selesai_harian: Boolean(baris[0].selesai_harian) }
      : null;
  }

  const indeks = dataMemori.findIndex((item) => item.id === idAngka);
  if (indeks === -1) {
    return null;
  }

  dataMemori[indeks].selesai_harian = Boolean(selesaiHarian);
  if (typeof catatanPemeriksa === "string") {
    dataMemori[indeks].catatan_pemeriksa = catatanPemeriksa.trim();
  }
  return { ...dataMemori[indeks] };
}

async function hapusJadwal(id) {
  const idAngka = Number(id);
  if (!Number.isInteger(idAngka) || idAngka <= 0) {
    return false;
  }

  if (poolMysql) {
    const [hasil] = await poolMysql.execute(
      "DELETE FROM jadwal_piket WHERE id = ?",
      [idAngka]
    );
    return hasil.affectedRows > 0;
  }

  const panjangAwal = dataMemori.length;
  dataMemori = dataMemori.filter((item) => item.id !== idAngka);
  return dataMemori.length < panjangAwal;
}

module.exports = {
  HARI_VALID,
  GILIRAN_VALID,
  inisialisasiPenyimpanan,
  infoPenyimpanan,
  validasiPayloadJadwal,
  ambilSemuaJadwal,
  tambahJadwal,
  perbaruiStatusSelesai,
  hapusJadwal,
};
