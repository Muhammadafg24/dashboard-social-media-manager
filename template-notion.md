# Struktur Template Notion — Dashboard Social Media Manager

Brief aslinya minta template Notion. File ini struktur databasenya, jadi bisa
dibikin ulang di Notion dalam beberapa menit. Dashboard web di repo ini
(`index.html`) adalah versi interaktif dari struktur yang sama.

> Proyek konsep dari brief Portolabs
> ["Template Notion untuk Social Media Manager"](https://portolabs.id/app/brief/template-notion-untuk-social-media-manager),
> bukan klien berbayar. Semua contoh isi adalah data contoh.

## Database: Kalender Konten

| Properti | Tipe Notion | Isi / pilihan |
|---|---|---|
| Judul konten | Title | mis. "Reels: 3 kesalahan menyeduh kopi" (contoh) |
| Platform | Select | Instagram, TikTok, Facebook, Threads, YouTube |
| Format | Select | Reels/Video, Foto, Carousel, Story, Teks, Live |
| Pilar konten | Select | Edukasi, Promo, Hiburan, Testimoni, Di Balik Layar |
| Status | Status / Select | Ide → Draft → Review → Terjadwal → Tayang |
| Tanggal tayang | Date (dengan jam) | tanggal + jam posting |
| PIC | Person / Text | penanggung jawab |
| Draft caption | Text | draft caption sebelum posting |
| Link aset | URL | link file desain/video di Drive |
| Link postingan | URL | diisi setelah tayang |

## Views yang disarankan

1. **Kalender** — view Calendar berdasarkan *Tanggal tayang*, warna kartu per Platform.
2. **Board produksi** — view Board dikelompokkan per *Status*, buat lihat yang macet di Review.
3. **Minggu ini** — view Table, filter *Tanggal tayang* = minggu ini, urut tanggal.
4. **Terlambat** — view Table, filter *Tanggal tayang* < hari ini DAN *Status* ≠ Tayang.
   Ini view paling penting: yang ketinggalan jadwal langsung kelihatan.
5. **Per pilar** — view Board/Table dikelompokkan per *Pilar konten*, buat cek
   komposisi konten tidak promo semua.

## Formula bantu (opsional)

- **Hari lagi**: `dateBetween(prop("Tanggal tayang"), now(), "days")` —
  negatif berarti sudah lewat.
- **Penanda**: `if(prop("Status") == "Tayang", "✅", if(dateBetween(prop("Tanggal tayang"), now(), "days") < 0, "⚠ terlambat", if(dateBetween(prop("Tanggal tayang"), now(), "days") <= 2, "⏰ mepet", "")))`

Catatan jujur: formula Notion di atas saya tulis dari struktur propertinya,
belum saya uji di workspace Notion beneran — cek lagi nama properti persisnya
waktu bikin, karena formula Notion sensitif nama.
