/* ============================================================
   LAJU — Halaman Detail Unit
   Render galeri + spesifikasi + harga sesuai ?id=
   ============================================================ */

document.addEventListener("DOMContentLoaded", () => {
  const qs = new URLSearchParams(location.search);
  const id = qs.get("id");
  const u = ARMADA.find((x) => x.id === id);

  const wrap = document.getElementById("detail-root");

  // unit tidak ditemukan → tampilkan pesan ramah
  if (!u) {
    wrap.innerHTML = `
      <div class="empty-state" style="grid-column:1/-1">
        <h3 style="margin-bottom:10px">Unit tidak ditemukan</h3>
        <p>Unit yang kamu cari mungkin sudah tidak tersedia.</p>
        <a href="armada.html" class="btn btn-primary" style="margin-top:18px;display:inline-flex">Lihat Armada Lain →</a>
      </div>`;
    return;
  }

  document.title = `${u.nama} — LAJU Rental Yogyakarta`;
  // ambil 2 foto suasana sebagai foto tambahan galeri
  const gal = [
    u.fotoAlt,
    u.kategori === "mobil" ? UNSPLASH.mobilSport : UNSPLASH.motor1,
    UNSPLASH.detil,
  ];

  wrap.innerHTML = `
    <div class="detail-wrap">
      <div class="detail-gallery">
        <img class="main-img" id="main-img" src="${gal[0]}" alt="${u.nama}" />
        <div class="thumbs" id="thumbs">
          ${gal.map((g, i) => `<img src="${g}" data-i="${i}" class="${i === 0 ? "active" : ""}" alt="Foto ${i + 1}" loading="lazy" />`).join("")}
        </div>
      </div>
      <div class="detail-info">
        <span class="tipe-tag">${u.tipe} · ${u.kategori}</span>
        <h1>${u.nama}</h1>
        <p class="desc">${u.deskripsi}</p>
        <table class="spec-table">
          ${u.spesifikasi.map((s) => `<tr><td>${s[0]}</td><td>${s[1]}</td></tr>`).join("")}
        </table>
        <div class="price-box">
          <div class="price-row">
            <span class="lbl">Sewa 12 jam</span>
            <span class="val">${rupiah(u.tarif12)}</span>
          </div>
          <div class="price-row">
            <span class="lbl">Sewa 24 jam</span>
            <span class="val">${rupiah(u.tarif24)}</span>
          </div>
          <p class="price-note">✔ Termasuk asuransi all-risk · ✔ Helm 2 buah (motor) · ✔ Antar-jemput area kota</p>
          <a class="btn btn-primary" href="booking.html?id=${u.id}" style="justify-content:center">Booking Unit Ini →</a>
        </div>
      </div>
    </div>

    <div class="unit-lainnya">
      <div class="section-head">
        <div class="section-kicker">Alternatif</div>
        <h2 class="section-title">Unit <span class="thin">Lainnya</span></h2>
      </div>
      <div class="grid-unit" id="lainnya"></div>
    </div>`;

  // ganti foto utama saat thumbnail diklik
  const main = document.getElementById("main-img");
  document.querySelectorAll("#thumbs img").forEach((t) =>
    t.addEventListener("click", () => {
      main.src = gal[parseInt(t.dataset.i, 10)];
      document.querySelectorAll("#thumbs img").forEach((x) => x.classList.remove("active"));
      t.classList.add("active");
    })
  );

  // render 4 unit lain dari kategori yang sama
  const lain = ARMADA.filter((x) => x.kategori === u.kategori && x.id !== u.id).slice(0, 4);
  document.getElementById("lainnya").innerHTML = lain
    .map(
      (x) => `
      <article class="unit-card reveal visible">
        <div class="unit-media">
          ${x.badge ? `<span class="badge badge-${x.badge}">${x.badge}</span>` : ""}
          <span class="unit-cat">${x.kategori}</span>
          <img src="${x.foto}" alt="${x.nama}" loading="lazy" />
        </div>
        <div class="unit-body">
          <h3>${x.nama}</h3>
          <div class="unit-meta">
            <span>👥 ${x.kursi} orang</span>
            <span>⚙ ${x.transmisi}</span>
            <span>⛽ ${x.bahanBakar}</span>
          </div>
          <div class="unit-harga">
            <span class="harga">${rupiah(x.tarif12)}</span>
            <span class="per">/ 12 jam</span>
          </div>
        </div>
        <div class="unit-foot">
          <a class="btn-detail" href="unit.html?id=${x.id}">Detail</a>
          <a class="btn-book" href="booking.html?id=${x.id}">Booking</a>
        </div>
      </article>`
    )
    .join("");
});
