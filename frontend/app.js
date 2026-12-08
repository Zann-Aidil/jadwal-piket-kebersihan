"use strict";

(function () {
  const pitaMode = document.getElementById("pita-mode-simpan");
  const angkaTotal = document.getElementById("angka-total");
  const angkaSelesai = document.getElementById("angka-selesai");
  const angkaBelum = document.getElementById("angka-belum");

  const formTambah = document.getElementById("form-tambah-piket");
  const tombolSimpan = document.getElementById("tombol-simpan-piket");
  const pesanForm = document.getElementById("pesan-form");

  const filterHari = document.getElementById("filter_hari");
  const filterGiliran = document.getElementById("filter_giliran");
  const filterStatus = document.getElementById("filter_status");
  const tombolReset = document.getElementById("tombol-reset-saringan");
  const tombolSegarkan = document.getElementById("tombol-segarkan");
  const tombolCobaLagi = document.getElementById("tombol-coba-lagi");

  const statusMemuat = document.getElementById("status-memuat");
  const statusGalat = document.getElementById("status-galat");
  const teksGalat = document.getElementById("teks-galat");
  const statusKosong = document.getElementById("status-kosong");
  const wadahTabel = document.getElementById("wadah-tabel-piket");
  const isiTabelPiket = document.getElementById("isi-tabel-piket");
  const isiTabelZona = document.getElementById("isi-tabel-zona");

  function tampilkanPesanForm(jenis, teks) {
    pesanForm.hidden = false;
    pesanForm.className =
      "kotak-status " + (jenis === "sukses" ? "status-sukses" : "status-galat");
    pesanForm.textContent = teks;
  }

  function perbaruiRingkasan(daftar) {
    const total = daftar.length;
    const selesai = daftar.filter((item) => item.selesai_harian).length;
    const belum = total - selesai;

    angkaTotal.textContent = total + " jadwal";
    angkaSelesai.textContent = selesai + " jadwal";
    angkaBelum.textContent = belum + " jadwal";
  }

  function buatBarisTabel(item) {
    const tr = document.createElement("tr");

    const tdWaktu = document.createElement("td");
    const hariKu = document.createElement("strong");
    hariKu.textContent = item.hari_piket;
    const giliranDiv = document.createElement("div");
    giliranDiv.className = "rincian-kecil";
    giliranDiv.textContent = item.giliran_waktu;
    tdWaktu.appendChild(hariKu);
    tdWaktu.appendChild(giliranDiv);

    const tdPetugas = document.createElement("td");
    const namaKu = document.createElement("strong");
    namaKu.textContent = item.nama_petugas;
    const nimDiv = document.createElement("div");
    nimDiv.className = "rincian-kecil";
    nimDiv.textContent = "ID: " + item.nim_atau_nip;
    tdPetugas.appendChild(namaKu);
    tdPetugas.appendChild(nimDiv);
    if (item.catatan_pemeriksa) {
      const catDiv = document.createElement("div");
      catDiv.className = "rincian-kecil";
      catDiv.textContent = "Catatan: " + item.catatan_pemeriksa;
      tdPetugas.appendChild(catDiv);
    }

    const tdZona = document.createElement("td");
    const lencanaKode = document.createElement("span");
    lencanaKode.className = "kode-zona-label";
    lencanaKode.textContent = item.kode_zona;
    const lokasiDiv = document.createElement("div");
    lokasiDiv.style.marginTop = "0.25rem";
    lokasiDiv.style.fontWeight = "600";
    lokasiDiv.textContent = item.detail_zona
      ? item.detail_zona.lokasi_lengkap
      : item.kode_zona;
    const alatDiv = document.createElement("div");
    alatDiv.className = "rincian-kecil";
    alatDiv.textContent = item.detail_zona
      ? "Alat: " + item.detail_zona.peralatan_wajib
      : "";
    tdZona.appendChild(lencanaKode);
    tdZona.appendChild(lokasiDiv);
    tdZona.appendChild(alatDiv);

    const tdChecklist = document.createElement("td");
    const labelCentang = document.createElement("label");
    labelCentang.className =
      "bungkus-centang" + (item.selesai_harian ? " centang-aktif" : "");
    const inputCentang = document.createElement("input");
    inputCentang.type = "checkbox";
    inputCentang.checked = Boolean(item.selesai_harian);
    inputCentang.setAttribute(
      "aria-label",
      "Tandai selesai piket " + item.nama_petugas
    );
    const teksCentang = document.createElement("span");
    teksCentang.textContent = item.selesai_harian
      ? "Sudah Selesai"
      : "Belum Dicek";

    inputCentang.addEventListener("change", function () {
      ubahStatusChecklist(item.id, inputCentang.checked, inputCentang);
    });

    labelCentang.appendChild(inputCentang);
    labelCentang.appendChild(teksCentang);
    tdChecklist.appendChild(labelCentang);

    const tdAksi = document.createElement("td");
    const tombolHapus = document.createElement("button");
    tombolHapus.type = "button";
    tombolHapus.className = "tombol-hapus";
    tombolHapus.textContent = "Hapus";
    tombolHapus.setAttribute(
      "aria-label",
      "Hapus jadwal piket " + item.nama_petugas
    );
    tombolHapus.addEventListener("click", function () {
      hapusBarisPiket(item.id, item.nama_petugas, tombolHapus);
    });
    tdAksi.appendChild(tombolHapus);

    tr.appendChild(tdWaktu);
    tr.appendChild(tdPetugas);
    tr.appendChild(tdZona);
    tr.appendChild(tdChecklist);
    tr.appendChild(tdAksi);

    return tr;
  }

  async function muatKamusZona() {
    try {
      const res = await fetch("/api/status");
      const json = await res.json();
      if (!res.ok) return;

      pitaMode.textContent =
        json.penyimpanan === "mysql"
          ? "Mode penyimpanan aktif: Database MySQL terhubung."
          : "Mode penyimpanan aktif: Cadangan memori lokal Node.js (MySQL belum dikonfigurasi, perubahan berlaku selama server berjalan).";

      isiTabelZona.textContent = "";
      (json.daftar_zona || []).forEach(function (z) {
        const tr = document.createElement("tr");

        const tdKode = document.createElement("td");
        const span = document.createElement("span");
        span.className = "kode-zona-label";
        span.textContent = z.kode_zona;
        tdKode.appendChild(span);

        const tdGedung = document.createElement("td");
        tdGedung.textContent = z.nama_gedung + " (" + z.nama_lantai + ")";

        const tdArea = document.createElement("td");
        tdArea.textContent = z.jenis_area;

        const tdAlat = document.createElement("td");
        tdAlat.textContent = z.peralatan_wajib;

        tr.appendChild(tdKode);
        tr.appendChild(tdGedung);
        tr.appendChild(tdArea);
        tr.appendChild(tdAlat);
        isiTabelZona.appendChild(tr);
      });
    } catch {
      pitaMode.textContent =
        "Tidak dapat memeriksa status penyimpanan server. Pastikan perintah node backend/server.js sedang dijalankan.";
    }
  }

  async function muatDaftarPiket() {
    statusMemuat.hidden = false;
    statusGalat.hidden = true;
    statusKosong.hidden = true;
    wadahTabel.hidden = true;

    const kueri = new URLSearchParams();
    if (filterHari.value) kueri.set("hari", filterHari.value);
    if (filterGiliran.value) kueri.set("giliran", filterGiliran.value);
    if (filterStatus.value) kueri.set("status", filterStatus.value);

    try {
      const res = await fetch("/api/piket?" + kueri.toString());
      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json.pesan || "Server mengembalikan galat saat membaca jadwal."
        );
      }

      const daftar = json.data || [];
      perbaruiRingkasan(daftar);
      isiTabelPiket.textContent = "";

      if (daftar.length === 0) {
        statusKosong.hidden = false;
      } else {
        daftar.forEach(function (item) {
          isiTabelPiket.appendChild(buatBarisTabel(item));
        });
        wadahTabel.hidden = false;
      }
    } catch (err) {
      teksGalat.textContent =
        "Gagal mengambil jadwal piket: " +
        (err.message || "Periksa apakah server Node.js aktif di port 4000.");
      statusGalat.hidden = false;
    } finally {
      statusMemuat.hidden = true;
    }
  }

  async function ubahStatusChecklist(id, nilaiBaru, elemenInput) {
    elemenInput.disabled = true;
    try {
      const res = await fetch("/api/piket/" + id + "/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selesai_harian: nilaiBaru }),
      });
      if (!res.ok) {
        const json = await res.json();
        throw new Error(json.pesan || "Gagal memperbarui checklist.");
      }
      await muatDaftarPiket();
    } catch (err) {
      elemenInput.checked = !nilaiBaru;
      tampilkanPesanForm("galat", err.message);
    } finally {
      elemenInput.disabled = false;
    }
  }

  async function hapusBarisPiket(id, namaPetugas, tombol) {
    const yakin = window.confirm(
      "Hapus giliran piket atas nama " + namaPetugas + "?"
    );
    if (!yakin) return;

    tombol.disabled = true;
    try {
      const res = await fetch("/api/piket/" + id, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.pesan || "Gagal menghapus jadwal piket.");
      }
      await muatDaftarPiket();
    } catch (err) {
      tampilkanPesanForm("galat", err.message);
      tombol.disabled = false;
    }
  }

  formTambah.addEventListener("submit", async function (e) {
    e.preventDefault();
    pesanForm.hidden = true;
    tombolSimpan.disabled = true;
    tombolSimpan.textContent = "Menyimpan Jadwal...";

    const muatan = {
      nama_petugas: document.getElementById("nama_petugas").value,
      nim_atau_nip: document.getElementById("nim_atau_nip").value,
      hari_piket: document.getElementById("hari_piket").value,
      giliran_waktu: document.getElementById("giliran_waktu").value,
      kode_zona: document.getElementById("kode_zona").value,
      catatan_pemeriksa: document.getElementById("catatan_pemeriksa").value,
    };

    try {
      const res = await fetch("/api/piket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(muatan),
      });
      const json = await res.json();

      if (!res.ok) {
        tampilkanPesanForm(
          "galat",
          json.pesan || "Isian jadwal belum memenuhi ketentuan validasi."
        );
        return;
      }

      formTambah.reset();
      tampilkanPesanForm(
        "sukses",
        "Giliran piket " + json.data.nama_petugas + " berhasil disimpan."
      );
      await muatDaftarPiket();
    } catch {
      tampilkanPesanForm(
        "galat",
        "Tidak dapat mengirim data ke /api/piket. Pastikan server Node.js berjalan."
      );
    } finally {
      tombolSimpan.disabled = false;
      tombolSimpan.textContent = "Simpan Jadwal Piket";
    }
  });

  [filterHari, filterGiliran, filterStatus].forEach(function (el) {
    el.addEventListener("change", muatDaftarPiket);
  });

  tombolReset.addEventListener("click", function () {
    filterHari.value = "";
    filterGiliran.value = "";
    filterStatus.value = "";
    muatDaftarPiket();
  });

  tombolSegarkan.addEventListener("click", muatDaftarPiket);
  tombolCobaLagi.addEventListener("click", muatDaftarPiket);

  muatKamusZona();
  muatDaftarPiket();
})();
