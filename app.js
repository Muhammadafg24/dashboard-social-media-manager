// Dashboard SMM — state di localStorage, logika murni di logic.js (window.SMM).
(function () {
  "use strict";
  var L = window.SMM, KEY = "smm-dashboard-v1";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  function offset(days) { var d = new Date(); d.setDate(d.getDate() + days); return L.toKey(d); }
  function seed() {
    var rows = [
      ["Reels: 3 kesalahan menyeduh kopi di rumah", "Instagram", "Reels/Video", "Edukasi", "Terjadwal", 0, "19:00", "Rani (contoh)", "Seduh kopi enak itu bukan soal alat mahal… (draft contoh)"],
      ["Carousel menu musiman bulan ini", "Instagram", "Carousel", "Promo", "Review", 1, "12:00", "Rani (contoh)", "Menu musiman sudah datang ☕ (draft contoh)"],
      ["Video pendek suasana pagi di kedai", "TikTok", "Reels/Video", "Di Balik Layar", "Draft", 2, "07:30", "Dimas (contoh)", ""],
      ["Pengumuman jam buka akhir pekan", "Facebook", "Foto", "Promo", "Ide", 3, "09:00", "Dimas (contoh)", ""],
      ["Utas: cara kami memilih biji kopi", "Threads", "Teks", "Edukasi", "Terjadwal", 4, "20:00", "Rani (contoh)", "Utas contoh, 5 postingan."],
      ["Live tanya jawab barista", "YouTube", "Live", "Hiburan", "Ide", 6, "19:30", "Tim (contoh)", ""],
      ["Story polling menu favorit", "Instagram", "Story", "Hiburan", "Tayang", -1, "17:00", "Rani (contoh)", ""],
      ["Foto pelanggan minggu ini (izin dulu)", "Facebook", "Foto", "Testimoni", "Draft", -2, "10:00", "Dimas (contoh)", "Contoh konten yang ketinggalan jadwal."],
      ["Reels tutorial latte art pemula", "TikTok", "Reels/Video", "Edukasi", "Review", 8, "18:30", "Rani (contoh)", ""]
    ];
    return rows.map(function (r, i) {
      return { id: i + 1, title: r[0], platform: r[1], format: r[2], pillar: r[3],
        status: r[4], date: offset(r[5]), time: r[6], pic: r[7], caption: r[8] };
    });
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return JSON.parse(raw); } catch (e) {}
    return seed();
  }
  var items = load(), editingId = null;
  var view = new Date(); view.setDate(1);
  function save() { try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {} }

  function fillSelect(el, options, withAll) {
    el.innerHTML = (withAll ? '<option>Semua</option>' : "") +
      options.map(function (o) { return "<option>" + esc(o) + "</option>"; }).join("");
  }
  var form = $("itemForm");
  fillSelect(form.platform, L.PLATFORMS); fillSelect(form.format, L.FORMATS);
  fillSelect(form.pillar, L.PILLARS); fillSelect(form.status, L.STATUSES);
  fillSelect($("fPlatform"), L.PLATFORMS, true);
  fillSelect($("fStatus"), L.STATUSES, true);
  fillSelect($("fPillar"), L.PILLARS, true);
  form.date.value = offset(0);

  var MONTHS = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
  function render() {
    var today = offset(0), s = L.stats(items, today);
    $("stats").innerHTML = [
      [s.total, "total konten", ""], [s.thisWeek, "7 hari ke depan", ""],
      [s.scheduled, "sudah terjadwal", ""], [s.published, "sudah tayang", "ok"],
      [s.dueSoon, "mepet (≤2 hari)", s.dueSoon ? "warn" : ""],
      [s.overdue, "terlambat belum tayang", s.overdue ? "alert" : ""]
    ].map(function (c) {
      return '<div class="stat ' + c[2] + '"><b>' + c[0] + "</b><span>" + c[1] + "</span></div>";
    }).join("");

    $("monthLabel").textContent = MONTHS[view.getMonth()] + " " + view.getFullYear();
    $("calendar").innerHTML = L.calendarMatrix(view.getFullYear(), view.getMonth()).flat().map(function (key) {
      if (!key) return '<div class="day empty"></div>';
      var dayItems = L.itemsOnDate(items, key);
      var chips = dayItems.slice(0, 3).map(function (it) {
        var cls = it.status === "Tayang" ? "done" : L.isOverdue(it, today) ? "overdue" : L.isDueSoon(it, today) ? "soon" : "";
        return '<span class="chip ' + cls + '" title="' + esc(it.title) + '">' + esc(it.time + " " + it.platform + " · " + it.title) + "</span>";
      }).join("");
      var dots = dayItems.map(function () { return '<span class="dot"></span>'; }).join("");
      return '<div class="day' + (key === today ? " today" : "") + '" data-date="' + key + '">' +
        '<span class="num">' + Number(key.slice(8)) + "</span>" + chips +
        (dayItems.length > 3 ? '<span class="more">+' + (dayItems.length - 3) + " lagi</span>" : "") + dots + "</div>";
    }).join("");

    $("breakdown").innerHTML =
      L.PLATFORMS.map(function (p) { return '<span class="tag">' + p + ": <b>" + s.byPlatform[p] + "</b></span>"; }).join("") +
      L.PILLARS.map(function (p) { return '<span class="tag">' + p + ": <b>" + s.byPillar[p] + "</b></span>"; }).join("");

    var shown = L.filterItems(items, { query: $("q").value, platform: $("fPlatform").value,
      status: $("fStatus").value, pillar: $("fPillar").value });
    $("listMsg").textContent = "Menampilkan " + shown.length + " dari " + items.length + " konten.";
    $("list").innerHTML = shown.map(function (it) {
      var late = L.isOverdue(it, today);
      return '<li class="item' + (late ? " overdue" : "") + '"><h3>' + esc(it.title) + "</h3>" +
        '<div class="meta"><span class="badge ' + esc(it.status) + '">' + esc(it.status) + "</span>" +
        "<span>" + esc(it.platform) + " · " + esc(it.format) + " · " + esc(it.pillar) + "</span>" +
        "<span>🗓 " + esc(it.date) + " " + esc(it.time) + (late ? " — ⚠ terlambat" : "") + "</span>" +
        (it.pic ? "<span>PIC: " + esc(it.pic) + "</span>" : "") + "</div>" +
        (it.caption ? '<p class="caption">' + esc(it.caption) + "</p>" : "") +
        '<div class="ops"><button type="button" class="ghost" data-edit="' + it.id + '">Edit</button>' +
        (it.status !== "Tayang" ? '<button type="button" data-done="' + it.id + '">Tandai tayang</button>' : "") +
        '<button type="button" class="ghost" data-del="' + it.id + '">Hapus</button></div></li>';
    }).join("") || '<li class="item">Tidak ada konten yang cocok. Coba longgarkan filternya.</li>';
  }

  $("calendar").addEventListener("click", function (e) {
    var cell = e.target.closest(".day[data-date]");
    if (cell) { form.date.value = cell.dataset.date; form.title.focus(); }
  });
  $("prevMonth").onclick = function () { view.setMonth(view.getMonth() - 1); render(); };
  $("nextMonth").onclick = function () { view.setMonth(view.getMonth() + 1); render(); };
  $("todayBtn").onclick = function () { view = new Date(); view.setDate(1); render(); };
  ["q", "fPlatform", "fStatus", "fPillar"].forEach(function (id) {
    $(id).addEventListener("input", render); $(id).addEventListener("change", render);
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = { title: form.title.value.trim(), platform: form.platform.value,
      format: form.format.value, pillar: form.pillar.value, status: form.status.value,
      date: form.date.value, time: form.time.value, pic: form.pic.value.trim(),
      caption: form.caption.value.trim() };
    if (!L.isValidItem(data)) { $("formMsg").textContent = "Cek lagi isiannya — ada yang belum valid."; return; }
    if (editingId) {
      items = items.map(function (it) { return it.id === editingId ? Object.assign({}, it, data) : it; });
      $("formMsg").textContent = "Konten diperbarui.";
    } else {
      data.id = items.reduce(function (m, it) { return Math.max(m, it.id); }, 0) + 1;
      items.push(data); $("formMsg").textContent = "Konten ditambahkan.";
    }
    editingId = null; $("formTitle").textContent = "Tambah konten";
    $("submitBtn").textContent = "Simpan konten"; $("cancelEdit").hidden = true;
    form.reset(); form.date.value = offset(0); form.time.value = "19:00";
    save(); render();
  });
  $("cancelEdit").onclick = function () {
    editingId = null; $("formTitle").textContent = "Tambah konten";
    $("submitBtn").textContent = "Simpan konten"; $("cancelEdit").hidden = true;
    form.reset(); form.date.value = offset(0); form.time.value = "19:00";
  };
  $("list").addEventListener("click", function (e) {
    var edit = e.target.dataset.edit, del = e.target.dataset.del, done = e.target.dataset.done;
    if (edit) {
      var it = items.find(function (x) { return x.id === Number(edit); });
      if (!it) return;
      editingId = it.id;
      ["title","platform","format","pillar","status","date","time","pic","caption"]
        .forEach(function (k) { form[k].value = it[k] || ""; });
      $("formTitle").textContent = "Edit konten"; $("submitBtn").textContent = "Simpan perubahan";
      $("cancelEdit").hidden = false; form.title.focus();
    } else if (del) {
      items = items.filter(function (x) { return x.id !== Number(del); }); save(); render();
    } else if (done) {
      items = items.map(function (x) {
        return x.id === Number(done) ? Object.assign({}, x, { status: "Tayang" }) : x; });
      save(); render();
    }
  });
  $("btnExport").onclick = function () {
    var blob = new Blob(["\ufeff" + L.toCSV(items)], { type: "text/csv;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = "kalender-konten-sosmed.csv"; a.click();
    URL.revokeObjectURL(a.href);
  };
  $("btnReset").onclick = function () { items = seed(); save(); render(); };

  render();
})();
