# Dashboard Social Media Manager

Halo, saya Muhammad Aditiya Fieri Gunawan. Ini dashboard kalender konten buat
social media manager yang saya bikin sebagai proyek portofolio.

> **Proyek konsep, bukan klien berbayar.** Saya bikin ini berdasarkan brief
> Portolabs ["Template Notion untuk Social Media Manager"](https://portolabs.id/app/brief/template-notion-untuk-social-media-manager)
> (oleh Portolabs, terbit 25 Mei 2025). Isi brief-nya singkat: latihan bikin
> dashboard khusus buat social media manager. Brand di brief itu bukan klien
> saya, dan semua judul konten, nama PIC, dan caption di aplikasi ini data
> contoh yang saya karang buat demo.

Brief aslinya minta template Notion, jadi saya bikin dua-duanya:

- **`template-notion.md`** — struktur database Notion-nya (properti, pilihan
  status/platform/pilar, view kalender/board/terlambat, formula penanda),
  tinggal dibikin ulang di Notion.
- **Dashboard web (`index.html`)** — versi interaktif dari struktur yang
  sama, biar bisa langsung dicoba tanpa akun Notion.

## Fitur dashboard web

- Kalender bulanan (minggu mulai Senin), bisa navigasi bulan, klik tanggal
  buat ngisi form.
- Konten multi-platform: Instagram, TikTok, Facebook, Threads, YouTube —
  dengan format (Reels, Carousel, Story, Live, dll) dan pilar konten
  (Edukasi, Promo, Hiburan, Testimoni, Di Balik Layar).
- Alur status: Ide → Draft → Review → Terjadwal → Tayang, ada tombol
  "Tandai tayang".
- Penanda otomatis: merah kalau terlambat belum tayang, kuning kalau mepet
  (≤2 hari). Yang sudah tayang tidak pernah dihitung terlambat.
- Statistik ringkas + hitungan per platform dan per pilar, biar kelihatan
  kalau isinya promo semua.
- Tambah / edit / hapus konten, draft caption nempel di tiap konten.
- Cari + filter platform/status/pilar.
- Data tersimpan di localStorage browser, ada tombol reset data contoh.
- Ekspor CSV (bisa dibuka di Excel / Google Sheets).
- Responsif (di HP chip kalender jadi titik penanda) dan SEO dasar:
  meta description, Open Graph, JSON-LD, robots.txt, sitemap.xml.

Dibangun pakai HTML, CSS, dan JavaScript biasa tanpa framework. Logika
murninya saya pisah di `logic.js` supaya bisa dites otomatis.

## Cara jalanin

Tidak perlu install apa-apa. Clone repo ini lalu buka `index.html` di
browser, atau jalanin server lokal:

```bash
python3 -m http.server 8000
# lalu buka http://localhost:8000
```

## Tes

```bash
node test_logic.js
```

Hasil tes terakhir saya: **38 lulus, 0 gagal** — mencakup validasi item,
deteksi terlambat/mepet, filter, statistik, matriks kalender (Desember 2026
dan Februari 2026), dan ekspor CSV. Saya juga cek server lokal: semua file
(`index.html`, `styles.css`, `logic.js`, `app.js`, `template-notion.md`,
`robots.txt`, `sitemap.xml`) balas HTTP 200.

## File

| File | Isi |
|---|---|
| `index.html` | Halaman dashboard |
| `styles.css` | Tampilan, termasuk mode HP |
| `logic.js` | Logika murni (kalender, filter, statistik, CSV) |
| `app.js` | Interaksi halaman + localStorage |
| `test_logic.js` | Tes otomatis logika |
| `template-notion.md` | Struktur template Notion sesuai brief |
| `robots.txt`, `sitemap.xml` | SEO dasar |
