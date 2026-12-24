// Tes logika dashboard SMM. Jalanin: node test_logic.js
const L = require("./logic.js");
let pass = 0, fail = 0;
function eq(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  console.log((ok ? "LULUS " : "GAGAL ") + name + (ok ? "" : ` — dapat ${JSON.stringify(got)}, mau ${JSON.stringify(want)}`));
  ok ? pass++ : fail++;
}
const base = { id: 1, title: "Reels tips kopi", platform: "Instagram", format: "Reels/Video",
  pillar: "Edukasi", status: "Terjadwal", date: "2026-12-24", time: "19:00", pic: "Saya", caption: "halo" };

eq("item valid", L.isValidItem(base), true);
eq("judul kosong invalid", L.isValidItem({ ...base, title: " " }), false);
eq("platform asing invalid", L.isValidItem({ ...base, platform: "MySpace" }), false);
eq("tanggal 30 Feb invalid", L.isValidItem({ ...base, date: "2026-02-30" }), false);
eq("jam 24:00 invalid", L.isValidItem({ ...base, time: "24:00" }), false);
eq("terlambat: kemarin belum tayang", L.isOverdue({ ...base, date: "2026-12-23" }, "2026-12-24"), true);
eq("tayang tidak pernah terlambat", L.isOverdue({ ...base, date: "2026-12-20", status: "Tayang" }, "2026-12-24"), false);
eq("hari ini belum terlambat", L.isOverdue(base, "2026-12-24"), false);
eq("mepet: besok", L.isDueSoon({ ...base, date: "2026-12-25" }, "2026-12-24"), true);
eq("tidak mepet: 5 hari lagi", L.isDueSoon({ ...base, date: "2026-12-29" }, "2026-12-24"), false);
eq("tayang tidak mepet", L.isDueSoon({ ...base, status: "Tayang" }, "2026-12-24"), false);

const items = [
  base,
  { ...base, id: 2, title: "Promo akhir tahun", platform: "TikTok", pillar: "Promo", status: "Draft", date: "2026-12-26", time: "12:00" },
  { ...base, id: 3, title: "Sudah tayang", status: "Tayang", date: "2026-12-20" },
  { ...base, id: 4, title: "Ketinggalan", platform: "Facebook", status: "Review", date: "2026-12-22" },
];
eq("filter platform", L.filterItems(items, { platform: "TikTok" }).map(i => i.id), [2]);
eq("filter status", L.filterItems(items, { status: "Tayang" }).map(i => i.id), [3]);
eq("filter pilar", L.filterItems(items, { pillar: "Promo" }).map(i => i.id), [2]);
eq("cari judul case-insensitive", L.filterItems(items, { query: "PROMO" }).map(i => i.id), [2]);
eq("filter Semua = semua, urut tanggal", L.filterItems(items, { platform: "Semua" }).map(i => i.id), [3, 4, 1, 2]);

const s = L.stats(items, "2026-12-24");
eq("stats total", s.total, 4);
eq("stats terlambat", s.overdue, 1);
eq("stats terjadwal", s.scheduled, 1);
eq("stats tayang", s.published, 1);
eq("stats 7 hari ke depan", s.thisWeek, 2);
eq("stats per platform IG", s.byPlatform.Instagram, 2);
eq("stats per status Draft", s.byStatus.Draft, 1);
eq("upcoming urut + tanpa tayang/lewat", L.upcoming(items, "2026-12-24", 5).map(i => i.id), [1, 2]);
eq("upcoming limit", L.upcoming(items, "2026-12-24", 1).map(i => i.id), [1]);

// Desember 2026: 1 Des = Selasa, jadi Senin pertama kosong 1 sel. 31 hari.
const dec = L.calendarMatrix(2026, 11);
eq("kalender Des 2026 jumlah minggu", dec.length, 5);
eq("kalender Des 2026 sel pertama kosong", dec[0][0], null);
eq("kalender Des 2026 1 Des di Selasa", dec[0][1], "2026-12-01");
eq("kalender Des 2026 hari terakhir", dec[4][3], "2026-12-31");
// Februari 2026: 28 hari, 1 Feb = Minggu -> lead 6, total 34 -> 5 minggu.
const feb = L.calendarMatrix(2026, 1);
eq("kalender Feb 2026 minggu", feb.length, 5);
eq("kalender Feb 2026 1 Feb di Minggu", feb[0][6], "2026-02-01");
eq("itemsOnDate", L.itemsOnDate(items, "2026-12-24").map(i => i.id), [1]);

eq("csv escape koma", L.csvEscape("halo, dunia"), '"halo, dunia"');
eq("csv escape petik", L.csvEscape('kata "dia"'), '"kata ""dia"""');
const csv = L.toCSV([{ ...base, title: "Judul, pakai koma" }]);
eq("csv header", csv.split("\n")[0], "Judul,Platform,Format,Pilar,Status,Tanggal,Jam,PIC,Caption");
eq("csv baris ter-quote", csv.split("\n")[1].startsWith('"Judul, pakai koma",Instagram'), true);
eq("parseKey valid", L.toKey(L.parseKey("2026-12-24")), "2026-12-24");
eq("parseKey sampah", L.parseKey("bukan-tanggal"), null);

console.log(`\nHasil: ${pass} lulus, ${fail} gagal`);
process.exit(fail ? 1 : 0);
