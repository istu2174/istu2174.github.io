/* ============================================================
   LAJU — Halaman Armada
   Filter kategori (mobil/motor), sub-filter, dan render kartu.
   URL mendukung ?kat=mobil|motor&badge=populer|premium
   ============================================================ */

const state = { kat: "semua", badge: "", tipe: "" };

/* Ambil daftar tipe unik per kategori (untuk tombol sub-filter) */
function daftarTipe() {
  const pool = ARMADA.filter((u) =>
    state.kat === "semua" ? true : u.kategori === state.kat
  );
  return [...new Set(pool.map((u) => u.tipe))];
}

/* Render tombol sub-filter tipe */
function renderTipe() {
  const wrap = document.getElementById("sub-filter");
  const tipes = daftarTipe();
  if (!tipes.length || (tipes.length === 1 && state.kat === "semua")) {
    wrap.innerHTML = "";
    return;
  }
  wrap.innerHTML =
    `<button data-tipe="" class="${state.tipe === "" ? "active" : ""}">Semua Tipe</button>` +
    tipes
      .map(
        (t) =>
          `<button data-tipe="${t}" class="${state.tipe === t ? "active" : ""}">${t}</button>`
      )
      .join("");
  wrap.querySelectorAll("button").forEach((b) =>
    b.addEventListener("click", () => {
      state.tipe = b.dataset.tipe;
      renderTipe();
      renderArmada();
    })
  );
}

/* Render grid kartu unit sesuai filter */
function renderArmada() {
  const grid = document.getElementById("armada-grid");
  let list = ARMADA.filter((u) => {
    const okKat = state.kat === "semua" || u.kategori === state.kat;
    const okBadge = !state.badge || u.badge === state.badge;
    const okTipe = !state.tipe || u.tipe === state.tipe;
    return okKat && okBadge && okTipe;
  });

  // urutan
  const urut = (document.getElementById("urut") || {}).value || "populer";
  const urutFn = {
    populer: (a, b) => b.populer - a.populer,
    murah: (a, b) => a.tarif24 - b.tarif24,
    mahal: (a, b) => b.tarif24 - a.tarif24,
    nama: (a, b) => a.nama.localeCompare(b.nama, "id"),
  }[urut];
  list = [...list].sort(urutFn);

  document.getElementById("jumlah-unit").textContent = list.length;

  if (!list.length) {
    grid.innerHTML = `<div class="empty-state">Tidak ada unit yang cocok dengan filter.<br />Coba hapus salah satu filter.</div>`;
    return;
  }

  grid.innerHTML = list
    .map(
      (u) => `
      <article class="unit-card reveal visible">
        <div class="unit-media">
          ${u.badge ? `<span class="badge badge-${u.badge}">${u.badge}</span>` : ""}
          <span class="unit-cat">${u.kategori}</span>
          <img src="${u.foto}" alt="${u.nama}" loading="lazy" />
        </div>
        <div class="unit-body">
          <h3>${u.nama}</h3>
          <div class="unit-meta">
            <span>👥 ${u.kursi} orang</span>
            <span>⚙ ${u.transmisi}</span>
            <span>⛽ ${u.bahanBakar}</span>
          </div>
          <div class="unit-harga">
            <span class="harga">${rupiah(u.tarif12)}</span>
            <span class="per">/ 12 jam</span>
          </div>
        </div>
        <div class="unit-foot">
          <a class="btn-detail" href="unit.html?id=${u.id}">Detail</a>
          <a class="btn-book" href="booking.html?id=${u.id}">Booking</a>
        </div>
      </article>`
    )
    .join("");
}

/* Inisialisasi halaman */
document.addEventListener("DOMContentLoaded", () => {
  // baca parameter URL
  const qs = new URLSearchParams(location.search);
  if (qs.get("kat") === "mobil" || qs.get("kat") === "motor") state.kat = qs.get("kat");
  if (qs.get("badge")) state.badge = qs.get("badge");
  // ?tipe=<id kategori> dipakai kartu kategori di beranda
  const tipeParam = qs.get("tipe");
  if (tipeParam) {
    const k = KATEGORI.find((x) => x.id === tipeParam);
    if (k) state.tipe = k.nama;
  }

  // urutkan
  const selUrut = document.getElementById("urut");
  if (selUrut) selUrut.addEventListener("change", renderArmada);

  // tombol kategori utama
  document.querySelectorAll(".filter-btn[data-kat]").forEach((b) => {
    b.addEventListener("click", () => {
      state.kat = b.dataset.kat;
      state.tipe = ""; // reset tipe saat ganti kategori
      document.querySelectorAll(".filter-btn[data-kat]").forEach((x) => x.classList.remove("active"));
      b.classList.add("active");
      renderTipe();
      renderArmada();
    });
  });
  // tandai tombol aktif awal
  document.querySelectorAll(".filter-btn[data-kat]").forEach((b) => {
    if (b.dataset.kat === state.kat) b.classList.add("active");
  });

  renderTipe();
  renderArmada();
});
