/**
 * RSVP undangan -> Google Sheets
 *
 * Cara pasang (sekali aja, ~5 menit):
 * 1. Buat Google Sheet baru (misal "RSVP Undangan"), lalu buka menu Ekstensi > Apps Script.
 * 2. Hapus isi Code.gs, tempel seluruh file ini, klik Simpan.
 * 3. Klik Terapkan (Deploy) > Deployment baru > pilih jenis "Aplikasi web".
 *      - Jalankan sebagai: Saya
 *      - Yang memiliki akses: Siapa saja (Anyone)
 *    Klik Terapkan, izinkan akses akun Google lo.
 * 4. Salin URL aplikasi web (berakhiran /exec), tempel ke SHEET_URL di index.html.
 * 5. Bagikan Sheet ke panitia (Bagikan > email panitia, akses Lihat atau Edit).
 *    Mau Excel? File > Download > Microsoft Excel (.xlsx).
 *
 * Kalau script ini diubah, wajib Deploy ulang: Terapkan > Kelola deployment > edit > Versi baru.
 */

const SHEET_NAME = 'RSVP';
const HEADERS = ['Waktu', 'Acara', 'Nama', 'Kehadiran', 'Jumlah tamu', 'Ucapan & doa'];

function doPost(e) {
  const p = (e && e.parameter) || {};
  // honeypot: field tersembunyi "web" cuma diisi bot
  if (p.web) return json({ ok: true });
  if (!String(p.nama || '').trim()) return json({ ok: false, error: 'nama kosong' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // biar 2 tamu yang kirim barengan nggak saling timpa
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) {
      sh.appendRow(HEADERS);
      sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
      sh.setFrozenRows(1);
    }
    const jumlah = Math.min(10, Math.max(1, parseInt(p.jml, 10) || 1));
    sh.appendRow([new Date(), clean(p.acara), clean(p.nama), clean(p.hadir), jumlah, clean(p.ucapan)]);
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// batasi panjang + cegah formula injection (teks diawali = + - @ dianggap rumus oleh Sheets/Excel)
function clean(v) {
  return String(v || '').slice(0, 500).replace(/^[=+\-@]/, "'$&");
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
