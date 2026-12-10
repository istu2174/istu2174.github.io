/* ============================================================
   LAJU — Perilaku umum semua halaman
   (header, menu mobile, reveal, FAQ, counter, footer)
   ============================================================ */

/* Nomor WhatsApp & identitas bisnis (satu tempat, gampang diganti) */
const BISNIS = {
  nama: "LAJU Rental",
  kota: "Yogyakarta",
  wa: "6281234567890", // ganti dengan nomor asli
  telp: "+62 812-3456-7890",
  alamat: "Jl. Kaliurang KM 5, Sleman, Yogyakarta 55281",
  ig: "https://instagram.com/lajurental",
  fb: "https://facebook.com/lajurental",
  tiktok: "https://tiktok.com/@lajurental",
};

/* Link WhatsApp dengan teks otomatis */
function waLink(teks) {
  return `https://wa.me/${BISNIS.wa}?text=${encodeURIComponent(teks)}`;
}

document.addEventListener("DOMContentLoaded", () => {
  /* ---------- Header efek scroll ---------- */
  const header = document.querySelector(".header");
  const onScroll = () => header && header.classList.toggle("scrolled", window.scrollY > 30);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Menu mobile ---------- */
  const burger = document.querySelector(".hamburger");
  const nav = document.querySelector(".nav");
  if (burger && nav) {
    burger.addEventListener("click", () => {
      burger.classList.toggle("open");
      nav.classList.toggle("open");
      document.body.style.overflow = nav.classList.contains("open") ? "hidden" : "";
    });
    // tutup menu saat link diklik
    nav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        burger.classList.remove("open");
        nav.classList.remove("open");
        document.body.style.overflow = "";
      })
    );
  }

  /* ---------- Tandai nav aktif sesuai nama file ---------- */
  const file = (location.pathname.split("/").pop() || "index.html").split("?")[0];
  document.querySelectorAll(".nav a").forEach((a) => {
    const href = a.getAttribute("href") || "";
    if (href === file) a.classList.add("active");
  });

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
          io.unobserve(e.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  /* ---------- Counter angka statistik ---------- */
  const fmt = (n) => n.toLocaleString("id-ID");
  const counterIO = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        counterIO.unobserve(el);
        const target = parseInt(el.dataset.count, 10);
        const dur = 1400;
        const t0 = performance.now();
        const tick = (t) => {
          const p = Math.min((t - t0) / dur, 1);
          const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
          el.firstChild.nodeValue = fmt(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
    },
    { threshold: 0.4 }
  );
  document.querySelectorAll("[data-count]").forEach((el) => counterIO.observe(el));

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq-item").forEach((item) => {
    const q = item.querySelector(".faq-q");
    const a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", () => {
      const open = item.classList.contains("open");
      // tutup semua dulu
      document.querySelectorAll(".faq-item.open").forEach((o) => {
        o.classList.remove("open");
        o.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!open) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* ---------- Footer (di-inject agar konsisten) ---------- */
  const year = new Date().getFullYear();
  const foot = document.getElementById("footer");
  if (foot) {
    foot.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <div class="logo"><span class="logo-mark">L</span><span>LAJU<span>·</span>RENTAL</span></div>
            <p class="footer-desc">Penyewaan motor &amp; mobil terpercaya di ${BISNIS.kota} sejak 2016. Armada terawat, harga transparan, siap antar-jemput.</p>
            <div class="sosmed">
              <a href="${BISNIS.ig}" target="_blank" rel="noopener" aria-label="Instagram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.5" fill="currentColor"/></svg>
              </a>
              <a href="${BISNIS.fb}" target="_blank" rel="noopener" aria-label="Facebook">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 3h-3a4 4 0 0 0-4 4v3H5v4h3v7h4v-7h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>
              </a>
              <a href="${BISNIS.tiktok}" target="_blank" rel="noopener" aria-label="TikTok">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12a4 4 0 1 0 4 4V4c1 2.5 3 4 5 4.5"/></svg>
              </a>
            </div>
          </div>
          <div>
            <h4>Navigasi</h4>
            <ul>
              <li><a href="index.html">Beranda</a></li>
              <li><a href="armada.html">Armada</a></li>
              <li><a href="booking.html">Booking</a></li>
              <li><a href="index.html#faq">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4>Armada</h4>
            <ul>
              <li><a href="armada.html?kat=mobil">Sewa Mobil</a></li>
              <li><a href="armada.html?kat=motor">Sewa Motor</a></li>
              <li><a href="armada.html?badge=populer">Paling Laris</a></li>
              <li><a href="armada.html?badge=premium">Premium</a></li>
            </ul>
          </div>
          <div>
            <h4>Kontak</h4>
            <div class="kontak-item"><span class="ic">●</span>${BISNIS.alamat}</div>
            <div class="kontak-item"><span class="ic">☎</span>${BISNIS.telp}</div>
            <div class="kontak-item"><span class="ic">✉</span>halo@lajurental.id</div>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${year} ${BISNIS.nama}. Semua hak dilindungi.</span>
          <span>Dibuat di ${BISNIS.kota} · <a href="README.md">Dokumentasi</a></span>
        </div>
      </div>`;
  }

  /* ---------- Tombol WhatsApp mengambang ---------- */
  if (!document.getElementById("floating-wa")) {
    const fw = document.createElement("a");
    fw.className = "floating-wa";
    fw.id = "floating-wa";
    fw.href = waLink(`Halo ${BISNIS.nama}, saya mau tanya ketersediaan unit.`);
    fw.target = "_blank";
    fw.rel = "noopener";
    fw.setAttribute("aria-label", "Chat WhatsApp");
    fw.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.1 14c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1a13 13 0 0 1-5.7-4.9c-.6-.9-1-2-1-3 0-1.1.6-1.7.8-1.9.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.4l.9 2c.1.2.1.4 0 .6l-.4.6c-.2.2-.3.4-.1.7a10 10 0 0 0 4.3 3.7c.3.2.5.1.7-.1l.7-.9c.2-.2.4-.3.6-.2l2 1c.3.1.4.3.4.4 0 .1 0 .5-.1.8Z"/></svg>`;
    document.body.appendChild(fw);
  }
});
