/* ============================================================
   LAJU — Halaman Booking
   Form ringkas + ringkasan harga live + tombol kirim WhatsApp.
   URL mendukung ?id= untuk pre-select unit.
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const qs = new URLSearchParams(location.search);
  const preId = qs.get("id") || "";

  const selUnit = document.getElementById("f-unit");
  const fDurasi = document.getElementById("f-durasi");
  const fAmbil = document.getElementById("f-ambil");
  const fKembali = document.getElementById("f-kembali");
  const fNama = document.getElementById("f-nama");
  const fWa = document.getElementById("f-wa");
  const fLokasi = document.getElementById("f-lokasi");
  const fLayanan = document.getElementById("f-layanan");
  const fCatatan = document.getElementById("f-catatan");
  const btnKirim = document.getElementById("btn-kirim");

  /* ---------- isi dropdown unit dari data ---------- */
  const grupMobil = document.createElement("optgroup");
  grupMobil.label = "Mobil";
  const grupMotor = document.createElement("optgroup");
  grupMotor.label = "Motor";
  ARMADA.forEach((u) => {
    const o = document.createElement("option");
    o.value = u.id;
    // teks opsi dibuat pendek, harga tampil di catatan bawah select
    o.textContent = u.nama;
    (u.kategori === "mobil" ? grupMobil : grupMotor).appendChild(o);
  });
  selUnit.appendChild(grupMobil);
  selUnit.appendChild(grupMotor);
  if (preId && ARMADA.some((u) => u.id === preId)) selUnit.value = preId;

  /* ---------- hitung estimasi harga ---------- */
  function hitung() {
    const u = ARMADA.find((x) => x.id === selUnit.value);
    const box = document.getElementById("summary");

    if (!u) {
      box.style.display = "none";
      return;
    }
    box.style.display = "";

    // catatan harga unit terpilih
    const hint = document.getElementById("unit-hint");
    if (hint) hint.textContent = `${rupiah(u.tarif12)} / 12 jam · ${rupiah(u.tarif24)} / 24 jam · deposit ${rupiah(u.deposit)}`;

    // unit terpilih
    document.getElementById("sum-unit-img").src = u.fotoAlt;
    document.getElementById("sum-unit-nama").textContent = u.nama;
    document.getElementById("sum-unit-tipe").textContent = `${u.tipe} · ${u.transmisi} · ${u.kursi} orang`;

    // durasi
    const durasi = fDurasi.value; // "12" | "24" | "72"
    const jam = parseInt(durasi, 10);
    let tarif = durasi === "12" ? u.tarif12 : durasi === "24" ? u.tarif24 : u.tarif24 * 3;
    let lblDur = durasi === "12" ? "12 jam" : durasi === "24" ? "24 jam" : "3 hari";
    document.getElementById("sum-durasi").textContent = lblDur;
    document.getElementById("sum-tarif").textContent = rupiah(tarif);

    // antar-jemput
    const lokasi = fLokasi.value;
    let antar = 0;
    let lblAntar = "Gratis";
    if (lokasi === "yia") { antar = 75000; lblAntar = "Bandara YIA"; }
    else if (lokasi === "luar") { antar = 50000; lblAntar = "Luar kota"; }
    document.getElementById("sum-antar").textContent =
      antar ? rupiah(antar) : "Gratis";
    document.getElementById("sum-antar-lbl").textContent = "Antar-jemput" + (lblAntar !== "Gratis" ? ` (${lblAntar})` : "");

    // layanan: lepas kunci atau dengan sopir
    const hari = durasi === "72" ? 3 : 1;
    const sopir = fLayanan.value === "sopir" ? TARIF_TAMBAHAN.sopir * hari : 0;
    document.getElementById("sum-sopir").textContent = sopir
      ? `Dengan sopir (${rupiah(sopir)})`
      : "Lepas kunci";

    const total = tarif + antar + sopir;
    document.getElementById("sum-total").textContent = rupiah(total);
    document.getElementById("sum-dp").textContent = rupiah(Math.round(total * 0.3));

    return { u, jam, hari, tarif, antar, sopir, total };
  }

  /* ---------- validasi + kirim WhatsApp ---------- */
  function kirim() {
    const d = hitung();
    if (!d) { alert("Pilih unit dulu ya."); return; }

    // validasi wajib
    const wajib = [
      [fNama, "Nama lengkap"],
      [fWa, "Nomor WhatsApp"],
      [fAmbil, "Tanggal & jam ambil"],
      [fKembali, "Tanggal & jam kembali"],
    ];
    for (const [el, label] of wajib) {
      if (!el.value.trim()) {
        el.focus();
        alert(`${label} wajib diisi.`);
        return;
      }
    }
    const nomorWa = fWa.value.replace(/[^0-9]/g, "");
    if (nomorWa.length < 9) {
      fWa.focus();
      alert("Nomor WhatsApp sepertinya belum benar. Contoh: 0812xxxxxxx");
      return;
    }
    if (fKembali.value && fAmbil.value && fKembali.value < fAmbil.value) {
      fKembali.focus();
      alert("Jam kembali tidak boleh sebelum jam ambil.");
      return;
    }

    // format tanggal Indonesia singkat
    const fmt = (v) => {
      if (!v) return "-";
      const d = new Date(v);
      return d.toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
    };

    const pesan =
      `Halo LAJU Rental, saya mau booking:\n\n` +
      `• Unit: ${d.u.nama} (${d.u.tipe})\n` +
      `• Durasi: ${document.getElementById("sum-durasi").textContent}\n` +
      `• Ambil: ${fmt(fAmbil.value)}\n` +
      `• Kembali: ${fmt(fKembali.value)}\n` +
      `• Lokasi ambil: ${fLokasi.options[fLokasi.selectedIndex].text}\n` +
      `• Layanan: ${fLayanan.options[fLayanan.selectedIndex].text}\n` +
      `• Nama: ${fNama.value.trim()}\n` +
      `• WhatsApp: ${nomorWa}\n` +
      (fCatatan.value.trim() ? `• Catatan: ${fCatatan.value.trim()}\n` : "") +
      `\nEstimasi total: ${document.getElementById("sum-total").textContent}\n` +
      `(DP 30% = ${document.getElementById("sum-dp").textContent})\n\n` +
      `Mohon konfirmasi ketersediaannya. Terima kasih!`;

    simpan({
      id: Date.now(),
      unit: d.u.nama,
      unitId: d.u.id,
      foto: d.u.foto,
      durasi: document.getElementById("sum-durasi").textContent,
      ambil: fAmbil.value,
      kembali: fKembali.value,
      layanan: fLayanan.options[fLayanan.selectedIndex].text,
      total: d.total,
    });

    window.open(waLink(pesan), "_blank");
  }

  /* ---------- riwayat booking di perangkat ini ---------- */
  const KUNCI = "laju_booking";

  function bacaRiwayat() {
    try {
      return JSON.parse(localStorage.getItem(KUNCI) || "[]");
    } catch (e) {
      return [];
    }
  }

  function simpan(data) {
    const list = bacaRiwayat();
    list.unshift(data);
    localStorage.setItem(KUNCI, JSON.stringify(list.slice(0, 10)));
    renderTersimpan();
  }

  function renderTersimpan() {
    const list = bacaRiwayat();
    const sec = document.getElementById("sec-tersimpan");
    const wrap = document.getElementById("booking-tersimpan");
    if (!list.length) {
      sec.style.display = "none";
      return;
    }
    sec.style.display = "";
    const fmt = (v) =>
      v ? new Date(v).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "-";
    wrap.innerHTML = list
      .map(
        (b) => `
        <article class="booking-item">
          <img src="${b.foto}" alt="${b.unit}" loading="lazy" />
          <div class="bi-body">
            <strong>${b.unit}</strong>
            <div class="bi-meta">${b.durasi} · ${b.layanan}</div>
            <div class="bi-meta">Ambil ${fmt(b.ambil)}</div>
            <div class="bi-meta">Kembali ${fmt(b.kembali)}</div>
          </div>
          <div class="bi-total">${rupiah(b.total)}</div>
        </article>`
      )
      .join("");
  }

  const btnHapus = document.getElementById("hapus-tersimpan");
  if (btnHapus)
    btnHapus.addEventListener("click", () => {
      if (!confirm("Hapus semua riwayat booking di perangkat ini?")) return;
      localStorage.removeItem(KUNCI);
      renderTersimpan();
    });

  // default tanggal ambil = sekarang, kembali = sesuai durasi terpilih
  const toLocal = (d) => {
    const p = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  let kembaliDiubahManual = false;

  // samakan jam kembali dengan durasi supaya tidak beda 12 jam vs 24 jam
  const geserKembali = () => {
    if (!fAmbil.value) return;
    const jam = parseInt(fDurasi.value, 10);
    const mulai = new Date(fAmbil.value);
    if (isNaN(jam) || isNaN(mulai)) return;
    fKembali.value = toLocal(new Date(mulai.getTime() + jam * 3600 * 1000));
  };

  /* ---------- pasang listener ---------- */
  [selUnit, fLokasi, fLayanan].forEach((el) => el.addEventListener("change", hitung));
  fDurasi.addEventListener("change", () => {
    if (!kembaliDiubahManual) geserKembali();
    hitung();
  });
  fAmbil.addEventListener("change", () => {
    if (!kembaliDiubahManual) geserKembali();
    hitung();
  });
  fKembali.addEventListener("input", () => {
    kembaliDiubahManual = true;
  });
  btnKirim.addEventListener("click", kirim);

  const now = new Date();
  fAmbil.value = toLocal(now);
  geserKembali();

  renderTersimpan();
  hitung();
});
