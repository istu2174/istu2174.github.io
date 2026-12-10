# LAJU Rental

Website statis rental motor & mobil untuk Yogyakarta dan sekitarnya.
Tema: dashboard gelap premium, aksen oranye `#ff7a1a` + kuning `#ffd23f`, judul Saira Condensed, body Inter.

## Cara Menjalankan

Cukup buka `index.html` di browser, atau jalankan server lokal:

```bash
python -m http.server 8123
# lalu buka http://127.0.0.1:8123
```

## Struktur

```
laju-rental/
├── index.html      Beranda: hero, kategori, unit unggulan, keunggulan, testimoni, FAQ, CTA
├── armada.html     Daftar armada + filter kategori (mobil/motor/populer/premium), tipe & urutan
├── unit.html       Detail unit: galeri, spesifikasi, harga 12/24 jam (?id=<unit>)
├── booking.html    Form booking: ringkasan harga live, opsi sopir, riwayat lokal, kirim WhatsApp
├── css/style.css   Seluruh styling (responsive 1024px / 768px)
├── js/data.js      Data armada (16 unit), tarif, spesifikasi, foto
├── js/app.js       Perilaku umum: header, menu mobile, reveal, FAQ, counter, footer, WA float
├── js/armada.js    Render grid + filter halaman armada
├── js/unit.js      Render detail unit + unit lainnya
├── js/booking.js   Kalkulasi harga + validasi + format pesan WhatsApp
└── README.md
```

## Data & Kustomisasi

- **Nomor WA & identitas bisnis**: ubah objek `BISNIS` di `js/app.js` (nomor WA default masih dummy `6281234567890`).
- **Armada & harga**: edit array `ARMADA` di `js/data.js`. Tarif tersimpan sebagai `tarif12` dan `tarif24` (rupiah, angka bulat).
- **Foto suasana**: konstanta `UNSPLASH` di `js/data.js` (hero, malam, sport, motor, detil).

## Catatan Harga Booking

- Durasi pilihan: 12 jam, 24 jam, atau 3 hari (tarif 24 jam × 3, dipromosikan hemat 15%).
- Antar-jemput: kota gratis, bandara YIA +Rp 75.000, luar kota +Rp 50.000.
- Layanan: lepas kunci (default) atau dengan sopir +Rp 150.000/hari.
- DP 30% dihitung otomatis dari total estimasi.
- Riwayat booking 10 terakhir disimpan di `localStorage` perangkat, tidak dikirim ke server.

## Kredit Foto

Foto unit (Wikimedia Commons; CC BY-SA 4.0 kecuali Innova Reborn CC0 dan XMAX CC BY 4.0):

| Unit | Sumber foto | Fotografer | Lisensi |
|---|---|---|---|
| Yamaha Aerox 155 | commons.wikimedia.org/wiki/File:2025_Yamaha_Aerox_155_ABS.jpg | Chanokchon | CC BY-SA 4.0 |
| Toyota Agya | commons.wikimedia.org/wiki/File:2023_Toyota_Agya_1.2_G,_Pakuwon_Mall,_West_Surabaya.jpg | Alex Neman | CC BY-SA 4.0 |
| Daihatsu Xenia | commons.wikimedia.org/wiki/File:2022_Daihatsu_Xenia_1.3_R_W100RG_(20220506).jpg | オーバードライブ83 | CC BY-SA 4.0 |
| Toyota Alphard | commons.wikimedia.org/wiki/File:2023_Toyota_Alphard_Hybrid_(AH40)_1.jpg | Benespit | CC BY-SA 4.0 |
| Toyota Avanza | commons.wikimedia.org/wiki/File:2022_Toyota_Avanza_1.5_G_Toyota_Safety_Sense_W101RE_(20220403).jpg | オーバードライブ83 | CC BY-SA 4.0 |
| Honda BeAT | commons.wikimedia.org/wiki/File:2020_Honda_BeAT_CBS_110_(20211007).jpg | オーバードライブ83 | CC BY-SA 4.0 |
| Honda Brio | commons.wikimedia.org/wiki/File:2018_Honda_Brio_Satya_1.2_E_hatchback_(DD1;_01-12-2019),_South_Tangerang_-_front.jpg | Wilzz99 | CC BY-SA 4.0 |
| Honda CRF150L | commons.wikimedia.org/wiki/File:Honda_CRF150L_left_side_at_Krafton_booth_20230716.jpg | Solomon203 | CC BY-SA 4.0 |
| Toyota Fortuner | commons.wikimedia.org/wiki/File:2022_Toyota_Fortuner_2.8_VRZ_GR_Sport_4x2_GUN166R_(20220428).jpg | オーバードライブ83 | CC BY-SA 4.0 |
| Honda HR-V | commons.wikimedia.org/wiki/File:Honda_HR-V_1.5_V_Turbo_2022.jpg | Captainmorlypogi1959 | CC BY-SA 4.0 |
| Innova Reborn | commons.wikimedia.org/wiki/File:Toyota_Innova_Reborn_2022.jpg | Candramawa99 | CC0 |
| Yamaha NMAX | commons.wikimedia.org/wiki/File:2025_Yamaha_NMAX_155_Standard.jpg | Chanokchon | CC BY-SA 4.0 |
| Honda PCX | commons.wikimedia.org/wiki/File:2025_Honda_PCX_160_Roadsync_Type.jpg | Chanokchon | CC BY-SA 4.0 |
| Honda Scoopy | commons.wikimedia.org/wiki/File:2026_Honda_Scoopy_Club_12.jpg | Chanokchon | CC BY-SA 4.0 |
| Honda Vario | commons.wikimedia.org/wiki/File:2025_Honda_Vario_160_CBS_(20251019).jpg | オーバードライブ83 | CC BY-SA 4.0 |
| Yamaha XMAX | commons.wikimedia.org/wiki/File:Yamaha_XMAX_250_(front)_parked_near_Masjid_Nurul_Ikhwaniyah_-_Jambi_City,_JA.jpg | Firzafp | CC BY 4.0 |

Foto suasana (hero, kategori, CTA): Unsplash (lisensi Unsplash, gratis dipakai komersial).
