"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const {
  inisialisasiPenyimpanan,
  infoPenyimpanan,
  validasiPayloadJadwal,
  ambilSemuaJadwal,
  tambahJadwal,
  perbaruiStatusSelesai,
  hapusJadwal,
} = require("./store");
const {
  DAFTAR_PILIHAN_ZONA,
  terjemahkanKodeZona,
  lampirkanDetailZona,
} = require("./polaZona");

const PORT = Number(process.env.PORT || 4000);
const FOLDER_FRONTEND = path.join(__dirname, "..", "frontend");

const TIPE_KONTEN = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function kirimJson(res, kodeStatus, muatan) {
  const teks = JSON.stringify(muatan);
  res.writeHead(kodeStatus, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(teks);
}

function bacaBodyJson(req) {
  return new Promise((resolve, reject) => {
    let tumpukan = "";
    req.on("data", (potongan) => {
      tumpukan += potongan;
      if (tumpukan.length > 64 * 1024) {
        reject(new Error("Ukuran muatan melebihi batas 64 KB."));
      }
    });
    req.on("end", () => {
      if (!tumpukan.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(tumpukan));
      } catch {
        reject(new Error("Isi permintaan bukan format JSON yang sah."));
      }
    });
    req.on("error", reject);
  });
}

function sajikanBerkasStatis(namaBerkas, res) {
  const jalurPenuh = path.join(FOLDER_FRONTEND, namaBerkas);
  const ekstensi = path.extname(jalurPenuh);

  fs.readFile(jalurPenuh, (galat, isi) => {
    if (galat) {
      kirimJson(res, 404, { pesan: "Halaman atau aset tidak ditemukan." });
      return;
    }
    res.writeHead(200, {
      "Content-Type": TIPE_KONTEN[ekstensi] || "text/plain; charset=utf-8",
    });
    res.end(isi);
  });
}

async function tanganiPermintaan(req, res) {
  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    res.end();
    return;
  }

  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);
  const jalur = urlObj.pathname;

  if (req.method === "GET" && (jalur === "/" || jalur === "/index.html")) {
    sajikanBerkasStatis("index.html", res);
    return;
  }

  if (req.method === "GET" && (jalur === "/styles.css" || jalur === "/app.js")) {
    sajikanBerkasStatis(jalur.slice(1), res);
    return;
  }

  if (req.method === "GET" && jalur === "/api/status") {
    kirimJson(res, 200, {
      penyimpanan: infoPenyimpanan(),
      daftar_zona: DAFTAR_PILIHAN_ZONA.map((kode) => terjemahkanKodeZona(kode)),
    });
    return;
  }

  if (req.method === "GET" && jalur === "/api/piket") {
    if (urlObj.searchParams.get("simulasi") === "galat") {
      kirimJson(res, 503, {
        pesan: "Layanan pembacaan jadwal piket sedang mengalami gangguan koneksi.",
      });
      return;
    }

    const daftar = await ambilSemuaJadwal({
      hari: urlObj.searchParams.get("hari") || "",
      giliran: urlObj.searchParams.get("giliran") || "",
      status: urlObj.searchParams.get("status") || "",
    });

    kirimJson(res, 200, {
      penyimpanan: infoPenyimpanan(),
      data: daftar.map(lampirkanDetailZona),
    });
    return;
  }

  if (req.method === "POST" && jalur === "/api/piket") {
    try {
      const body = await bacaBodyJson(req);
      const hasilValidasi = validasiPayloadJadwal(body);
      if (hasilValidasi.galat) {
        kirimJson(res, 422, { pesan: hasilValidasi.galat });
        return;
      }

      const tersimpan = await tambahJadwal(hasilValidasi.nilai);
      kirimJson(res, 201, {
        pesan: "Jadwal piket petugas baru berhasil ditambahkan.",
        data: lampirkanDetailZona(tersimpan),
      });
    } catch (err) {
      kirimJson(res, 400, { pesan: err.message || "Permintaan tidak dapat diproses." });
    }
    return;
  }

  const cocokStatus = jalur.match(/^\/api\/piket\/(\d+)\/status$/);
  if (req.method === "PATCH" && cocokStatus) {
    try {
      const body = await bacaBodyJson(req);
      const diperbarui = await perbaruiStatusSelesai(
        cocokStatus[1],
        Boolean(body.selesai_harian),
        body.catatan_pemeriksa
      );

      if (!diperbarui) {
        kirimJson(res, 404, { pesan: "Data jadwal piket dengan ID tersebut tidak ditemukan." });
        return;
      }

      kirimJson(res, 200, {
        pesan: "Checklist penyelesaian piket harian diperbarui.",
        data: lampirkanDetailZona(diperbarui),
      });
    } catch (err) {
      kirimJson(res, 400, { pesan: err.message || "Gagal memperbarui status piket." });
    }
    return;
  }

  const cocokHapus = jalur.match(/^\/api\/piket\/(\d+)$/);
  if (req.method === "DELETE" && cocokHapus) {
    const terhapus = await hapusJadwal(cocokHapus[1]);
    if (!terhapus) {
      kirimJson(res, 404, { pesan: "Jadwal piket tidak ditemukan atau sudah dihapus." });
      return;
    }

    kirimJson(res, 200, { pesan: "Jadwal piket berhasil dihapus dari daftar." });
    return;
  }

  kirimJson(res, 404, { pesan: "Endpoint REST API tidak terdaftar." });
}

async function mulaiServer() {
  const mode = await inisialisasiPenyimpanan();
  const server = http.createServer((req, res) => {
    tanganiPermintaan(req, res).catch(() => {
      kirimJson(res, 500, {
        pesan: "Terjadi kesalahan internal pada server jadwal piket.",
      });
    });
  });

  server.listen(PORT, () => {
    console.log(
      `Server Jadwal Piket berjalan di http://localhost:${PORT} (mode penyimpanan: ${mode})`
    );
  });

  return server;
}

if (require.main === module) {
  mulaiServer();
}

module.exports = { mulaiServer };
