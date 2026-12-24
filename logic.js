// Logika murni dashboard social media manager — tanpa DOM, jadi bisa dites di Node.
(function (global) {
  "use strict";
  var PLATFORMS = ["Instagram", "TikTok", "Facebook", "Threads", "YouTube"];
  var STATUSES = ["Ide", "Draft", "Review", "Terjadwal", "Tayang"];
  var PILLARS = ["Edukasi", "Promo", "Hiburan", "Testimoni", "Di Balik Layar"];
  var FORMATS = ["Reels/Video", "Foto", "Carousel", "Story", "Teks", "Live"];

  function pad(n) { return String(n).padStart(2, "0"); }
  function toKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseKey(key) {
    var p = String(key || "").split("-").map(Number);
    if (p.length !== 3 || p.some(isNaN)) return null;
    var d = new Date(p[0], p[1] - 1, p[2]);
    return toKey(d) === key ? d : null;
  }
  function isValidItem(it) {
    return !!it && typeof it.title === "string" && it.title.trim().length > 0 &&
      PLATFORMS.indexOf(it.platform) >= 0 && STATUSES.indexOf(it.status) >= 0 &&
      PILLARS.indexOf(it.pillar) >= 0 && FORMATS.indexOf(it.format) >= 0 &&
      !!parseKey(it.date) && /^([01]\d|2[0-3]):[0-5]\d$/.test(it.time || "");
  }
  // Terlambat: tanggal sudah lewat tapi belum tayang. Tayang tidak pernah terlambat.
  function isOverdue(it, todayKey) { return it.status !== "Tayang" && it.date < todayKey; }
  function isDueSoon(it, todayKey) {
    if (it.status === "Tayang" || it.date < todayKey) return false;
    var a = parseKey(todayKey), b = parseKey(it.date);
    return (b - a) / 86400000 <= 2;
  }
  function sortByDateTime(items) {
    return items.slice().sort(function (a, b) {
      return (a.date + a.time).localeCompare(b.date + b.time);
    });
  }
  function filterItems(items, f) {
    f = f || {};
    var q = (f.query || "").trim().toLowerCase();
    return sortByDateTime(items.filter(function (it) {
      if (f.platform && f.platform !== "Semua" && it.platform !== f.platform) return false;
      if (f.status && f.status !== "Semua" && it.status !== f.status) return false;
      if (f.pillar && f.pillar !== "Semua" && it.pillar !== f.pillar) return false;
      if (q && (it.title + " " + (it.caption || "") + " " + (it.pic || "")).toLowerCase().indexOf(q) < 0) return false;
      return true;
    }));
  }
  function countBy(items, field, keys) {
    var out = {};
    keys.forEach(function (k) { out[k] = 0; });
    items.forEach(function (it) { if (out.hasOwnProperty(it[field])) out[it[field]]++; });
    return out;
  }
  function stats(items, todayKey) {
    var weekEnd = parseKey(todayKey); weekEnd.setDate(weekEnd.getDate() + 6);
    var weekEndKey = toKey(weekEnd);
    return {
      total: items.length,
      overdue: items.filter(function (it) { return isOverdue(it, todayKey); }).length,
      dueSoon: items.filter(function (it) { return isDueSoon(it, todayKey); }).length,
      scheduled: items.filter(function (it) { return it.status === "Terjadwal"; }).length,
      published: items.filter(function (it) { return it.status === "Tayang"; }).length,
      thisWeek: items.filter(function (it) { return it.date >= todayKey && it.date <= weekEndKey; }).length,
      byPlatform: countBy(items, "platform", PLATFORMS),
      byStatus: countBy(items, "status", STATUSES),
      byPillar: countBy(items, "pillar", PILLARS)
    };
  }
  function upcoming(items, todayKey, limit) {
    return sortByDateTime(items.filter(function (it) {
      return it.status !== "Tayang" && it.date >= todayKey;
    })).slice(0, limit || 5);
  }
  // Matriks kalender sebulan, minggu mulai Senin. Sel di luar bulan = null.
  function calendarMatrix(year, month) {
    var first = new Date(year, month, 1);
    var daysInMonth = new Date(year, month + 1, 0).getDate();
    var lead = (first.getDay() + 6) % 7; // Senin=0
    var cells = [];
    for (var i = 0; i < lead; i++) cells.push(null);
    for (var d = 1; d <= daysInMonth; d++) cells.push(toKey(new Date(year, month, d)));
    while (cells.length % 7 !== 0) cells.push(null);
    var weeks = [];
    for (var w = 0; w < cells.length; w += 7) weeks.push(cells.slice(w, w + 7));
    return weeks;
  }
  function itemsOnDate(items, key) {
    return sortByDateTime(items.filter(function (it) { return it.date === key; }));
  }
  function csvEscape(v) {
    var s = String(v == null ? "" : v);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function toCSV(items) {
    var head = ["Judul", "Platform", "Format", "Pilar", "Status", "Tanggal", "Jam", "PIC", "Caption"];
    var rows = sortByDateTime(items).map(function (it) {
      return [it.title, it.platform, it.format, it.pillar, it.status, it.date, it.time, it.pic || "", it.caption || ""]
        .map(csvEscape).join(",");
    });
    return [head.join(",")].concat(rows).join("\n") + "\n";
  }

  var api = { PLATFORMS: PLATFORMS, STATUSES: STATUSES, PILLARS: PILLARS, FORMATS: FORMATS,
    toKey: toKey, parseKey: parseKey, isValidItem: isValidItem, isOverdue: isOverdue,
    isDueSoon: isDueSoon, sortByDateTime: sortByDateTime, filterItems: filterItems,
    stats: stats, upcoming: upcoming, calendarMatrix: calendarMatrix,
    itemsOnDate: itemsOnDate, toCSV: toCSV, csvEscape: csvEscape };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.SMM = api;
})(typeof window !== "undefined" ? window : globalThis);
