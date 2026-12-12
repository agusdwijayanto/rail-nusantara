"use strict";
/* ================================================================
   PILIH RUTE (irisan B) — Titik Awal lalu Tujuan, susunan
   screenshot 23 sampai 29 Drive. Jaringannya sambungan rel asli
   OpenStreetMap di assets/data/jabodetabek.js: jarak rute adalah
   panjang rel aslinya, garis rute menyala mengikuti rel itu.
   Waktu, bayaran, dan XP angka permainan yang diturunkan dari
   jarak asli, jumlah berhenti, kereta, dan jumlah gerbong.
   Mengemudi belum ada; Mulai membuka panel perjalanan siap.
   ================================================================ */

var LEVEL_PEMAIN = 1;

function formatRp(n) {
  return "Rp" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
function formatWaktu(mnt) {
  if (mnt < 60) return mnt + " mnt";
  var j = Math.floor(mnt / 60), s = mnt % 60;
  return s ? j + " j " + s + " mnt" : j + " jam";
}
function formatKm(km) { return km.toFixed(1).replace(".", ",") + " km"; }

/* DMU dan KRL unit tetap tanpa gerbong bebas; buat bayaran
   dihitung setara empat kereta dalam satu unit */
function gerbongEfektif() {
  var e = selectedEngine();
  return e && e.cat === "dmu" ? 4 : state.consist.length;
}

/* Rute terpendek di jaringan sambungan asli. Berhenti dihitung
   dari stasiun yang dilewati sesudah titik awal, tujuan ikut. */
function hitungRute(awal, tujuan) {
  if (!awal || !tujuan || awal === tujuan) return null;
  var jarak = {}, sebelum = {}, sisa = {};
  STASIUN.forEach(function (s) { jarak[s.id] = Infinity; sisa[s.id] = true; });
  jarak[awal] = 0;
  while (true) {
    var kini = null;
    Object.keys(sisa).forEach(function (id) {
      if (kini === null || jarak[id] < jarak[kini]) kini = id;
    });
    if (kini === null || jarak[kini] === Infinity) break;
    delete sisa[kini];
    if (kini === tujuan) break;
    SAMBUNGAN.forEach(function (s) {
      var lain = s.a === kini ? s.b : s.b === kini ? s.a : null;
      if (!lain || !sisa[lain]) return;
      if (jarak[kini] + s.km < jarak[lain]) {
        jarak[lain] = jarak[kini] + s.km;
        sebelum[lain] = { dari: kini, sambungan: s };
      }
    });
  }
  if (jarak[tujuan] === Infinity) return null;

  var urut = [tujuan], segmen = [], at = tujuan;
  while (at !== awal) {
    var p = sebelum[at];
    segmen.unshift({ sambungan: p.sambungan, dari: p.dari });
    at = p.dari;
    urut.unshift(at);
  }
  var jalur = [];
  segmen.forEach(function (sg) {
    var pts = sg.sambungan.a === sg.dari ? sg.sambungan.pts : sg.sambungan.pts.slice().reverse();
    pts.forEach(function (q, i) { if (i || !jalur.length) jalur.push(q); });
  });

  var km = jarak[tujuan], berhenti = urut.length - 1, gerbong = gerbongEfektif();
  var e = selectedEngine();
  /* kecepatan jelajah di bawah batas lokomotif, plus dua menit tiap berhenti */
  var jelajah = (e ? e.speed : 90) * .62;
  return {
    awal: awal, tujuan: tujuan, stasiun: urut, jalur: jalur,
    km: km, berhenti: berhenti,
    waktu: Math.max(3, Math.round(km / jelajah * 60 + berhenti * 2)),
    bayaran: Math.round((240000 + km * 17500 * (1 + .16 * gerbong)) / 500) * 500,
    xp: Math.round(km * 24 + berhenti * 70 + gerbong * 45)
  };
}
function ruteTerkunci(id) { return (stasiunById(id).level || 1) > LEVEL_PEMAIN; }

function bukaRute(dari) {
  state.rute.dari = dari;
  state.rute.mode = "awal";
  showScreen("rute");
  renderRute();
}
function ruteSekarang() {
  return state.rute.mode === "tujuan" ? hitungRute(state.rute.awal, state.rute.tujuan) : null;
}
/* yang digambar kanvas.js di kotak peta */
function pilihanPetaRute() {
  var r = ruteSekarang();
  return {
    awal: state.rute.awal,
    tujuan: r ? state.rute.tujuan : null,
    jalur: r ? r.jalur : null,
    berhenti: r ? r.stasiun : []
  };
}

var IKON_GEMBOK = '<svg width="13" height="15" viewBox="0 0 13 15" fill="none" aria-hidden="true"><rect x="1" y="6" width="11" height="8" rx="2.4" fill="currentColor"/><path d="M3.5 6V4.6a3 3 0 0 1 6 0V6" stroke="currentColor" stroke-width="2"/></svg>';
var IKON_PANAH = '<svg width="22" height="17" viewBox="0 0 22 17" fill="none" aria-hidden="true"><path d="M1.5 8.5h18M14 2l6.5 6.5L14 15" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function renderRingkasan(r) {
  function sel(label, nilai) {
    return '<div class="sel"><span>' + label + '</span><b' + (nilai ? "" : ' class="kosong"') + ">" +
      (nilai || "&mdash;") + "</b></div>";
  }
  $("#ruteRingkasan").innerHTML =
    sel("Waktu", r && formatWaktu(r.waktu)) +
    sel("Berhenti", r && String(r.berhenti)) +
    sel("Bayaran", r && formatRp(r.bayaran)) +
    sel("XP", r && r.xp.toLocaleString("id-ID"));
}

function renderRute() {
  var mode = state.rute.mode, daftar = $("#ruteDaftar"), lanjut = $("#btnRuteLanjut");
  $("#ruteJudul").textContent = mode === "awal" ? "TITIK AWAL" : "TUJUAN";
  $("#ruteDari").classList.toggle("tampil", mode === "tujuan");
  if (mode === "tujuan" && state.rute.awal)
    $("#ruteDariNama").textContent = stasiunById(state.rute.awal).name;
  $("#btnRuteKembali").setAttribute("aria-label",
    mode === "tujuan" ? "Kembali ke titik awal"
      : state.rute.dari === "engine" ? "Kembali ke pilih kereta" : "Kembali ke pilih gerbong");

  if (mode === "awal") {
    /* perkiraan dari tujuan yang sudah terbuka: bayaran dan waktu
       terendah sampai tertinggi dari stasiun itu */
    daftar.innerHTML = STASIUN.map(function (st) {
      var rute = STASIUN.filter(function (s) { return s.id !== st.id && !ruteTerkunci(s.id); })
        .map(function (s) { return hitungRute(st.id, s.id); })
        .filter(Boolean);
      var bayar = rute.map(function (r) { return r.bayaran; });
      var waktu = rute.map(function (r) { return r.waktu; });
      return '<button class="rute-baris' + (state.rute.awal === st.id ? " terpilih" : "") +
        '" type="button" data-stasiun="' + st.id + '" aria-pressed="' + (state.rute.awal === st.id) + '">' +
        '<span class="st-isi"><span class="st-nama">' + st.name + "</span>" +
        '<span class="st-angka"><b>' + formatRp(Math.min.apply(null, bayar)) + " &ndash; " +
        formatRp(Math.max.apply(null, bayar)) + "</b><br>" +
        formatWaktu(Math.min.apply(null, waktu)) + " &ndash; " +
        formatWaktu(Math.max.apply(null, waktu)) + "</span></span></button>";
    }).join("");
    renderRingkasan(null);
    lanjut.innerHTML = "Pilih Tujuan";
    lanjut.disabled = !state.rute.awal;
  } else {
    var tujuan = STASIUN.filter(function (s) { return s.id !== state.rute.awal; })
      .map(function (s) { return { st: s, r: hitungRute(state.rute.awal, s.id) }; })
      .filter(function (x) { return x.r; })
      .sort(function (a, b) { return a.r.km - b.r.km; });
    daftar.innerHTML = tujuan.map(function (x) {
      var kunci = ruteTerkunci(x.st.id);
      return '<button class="rute-baris' + (state.rute.tujuan === x.st.id ? " terpilih" : "") +
        (kunci ? " terkunci" : "") + '" type="button" data-stasiun="' + x.st.id + '"' +
        (kunci ? " disabled" : "") + ' aria-pressed="' + (state.rute.tujuan === x.st.id) + '"' +
        (kunci ? ' aria-label="' + x.st.name + ", terkunci sampai level " + x.st.level + '"' : "") + ">" +
        '<span class="st-isi"><span class="st-nama">' + x.st.name + "</span>" +
        '<span class="st-angka"><b>' + formatRp(x.r.bayaran) + "</b> &nbsp;" +
        formatWaktu(x.r.waktu) + " &nbsp;" + x.r.berhenti + ' berhenti &nbsp;<span class="jarak">' +
        formatKm(x.r.km) + "</span></span></span>" +
        (kunci ? '<span class="kunci-pil">' + IKON_GEMBOK + "Lvl " + x.st.level + "</span>" : "") +
        "</button>";
    }).join("");
    var r = ruteSekarang();
    renderRingkasan(r);
    lanjut.innerHTML = "Mulai " + IKON_PANAH;
    lanjut.disabled = !r || ruteTerkunci(state.rute.tujuan);
  }

  $$("[data-stasiun]", daftar).forEach(function (b) {
    b.addEventListener("click", function () { pilihStasiunRute(b.dataset.stasiun); });
  });
}

function pilihStasiunRute(id) {
  if (state.rute.mode === "awal") {
    state.rute.awal = id;
    if (state.rute.tujuan === id) state.rute.tujuan = null;
  } else {
    if (id === state.rute.awal || ruteTerkunci(id)) return;
    state.rute.tujuan = id;
  }
  renderRute();
  var baris = $('[data-stasiun="' + id + '"]', $("#ruteDaftar"));
  if (baris) baris.scrollIntoView({ block: "nearest" });
}

function bukaPanelSiap() {
  var e = selectedEngine(), r = ruteSekarang();
  if (!e || !r) return;
  var nama = state.consist.map(function (id) { return ALL_WAGONS[id].name; });
  var rangkaian = e.cat === "dmu"
    ? e.name + " (unit tetap)"
    : e.name + " (" + ENGINE_CATS[e.cat] + ")";
  var lewat = r.stasiun.slice(1, -1).map(function (id) { return stasiunById(id).name; });
  $("#routeTitle").textContent =
    stasiunById(r.awal).name + " ke " + stasiunById(r.tujuan).name;
  $("#routeSummary").innerHTML =
    "<span>Rangkaian</span> &nbsp;" + rangkaian + "<br>" +
    (e.cat === "dmu" ? "" :
      "<span>Gerbong</span> &nbsp;" + (nama.length ? nama.length + " &middot; " + nama.join(", ") : "tanpa gerbong") + "<br>") +
    "<span>Dari</span> &nbsp;" + stasiunById(r.awal).name + "<br>" +
    "<span>Tujuan</span> &nbsp;" + stasiunById(r.tujuan).name +
    (lewat.length ? " &middot; lewat " + lewat.join(", ") : "") + "<br>" +
    "<span>Jarak rel</span> &nbsp;" + formatKm(r.km) + "<br>" +
    "<span>Berhenti</span> &nbsp;" + r.berhenti + "<br>" +
    "<span>Waktu</span> &nbsp;" + formatWaktu(r.waktu) + "<br>" +
    "<span>Bayaran</span> &nbsp;" + formatRp(r.bayaran) + "<br>" +
    "<span>XP</span> &nbsp;" + r.xp.toLocaleString("id-ID");
  drawRouteArt();
  $("#routeModal").classList.add("open");
  $("#btnCloseRoute").focus();
}

/* ---------- tombol layar rute ---------- */
$("#btnRoute").addEventListener("click", function () {
  if (selectedEngine()) bukaRute("wagon");
});
$("#btnRuteLanjut").addEventListener("click", function () {
  if (state.rute.mode === "awal") {
    if (!state.rute.awal) return;
    state.rute.mode = "tujuan";
    renderRute();
    $("#ruteDaftar").scrollTop = 0;
  } else {
    bukaPanelSiap();
  }
});
$("#btnRuteGanti").addEventListener("click", function () {
  state.rute.mode = "awal";
  renderRute();
});
$("#btnRuteKembali").addEventListener("click", function () {
  if (state.rute.mode === "tujuan") {
    state.rute.mode = "awal";
    renderRute();
  } else {
    showScreen(state.rute.dari);
  }
});
$("#btnCloseRoute").addEventListener("click", function () { $("#routeModal").classList.remove("open"); });
$("#routeModal").addEventListener("click", function (ev) {
  if (ev.target === this) this.classList.remove("open");
});
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape") $("#routeModal").classList.remove("open");
});

/* ---------- peta rute: geser, cubit, roda, ketuk stasiun ---------- */
function pandanganRute() {
  if (!state.rute.view) state.rute.view = petaPandanganAwal();
  return state.rute.view;
}
function batasiPandangan(v) {
  v.zoom = clamp(v.zoom, .8, 9);
  v.cx = clamp(v.cx, DUNIA.x0, DUNIA.x1);
  v.cy = clamp(v.cy, DUNIA.y0, DUNIA.y1);
}
function zoomPetaRute(faktor, px, py) {
  var v = pandanganRute(), canvas = $("#rutePeta"), rect = canvas.getBoundingClientRect();
  var sebelum = petaUbah(v, rect.width, rect.height).dari(
    px == null ? rect.width / 2 : px, py == null ? rect.height / 2 : py);
  v.zoom = clamp(v.zoom * faktor, .8, 9);
  var sesudah = petaUbah(v, rect.width, rect.height).dari(
    px == null ? rect.width / 2 : px, py == null ? rect.height / 2 : py);
  v.cx += sebelum[0] - sesudah[0];
  v.cy += sebelum[1] - sesudah[1];
  batasiPandangan(v);
}
$("#btnPetaBesar").addEventListener("click", function () { zoomPetaRute(1.45); });
$("#btnPetaKecil").addEventListener("click", function () { zoomPetaRute(1 / 1.45); });

(function () {
  var canvas = $("#rutePeta"), jari = {}, mulai = null, cubit = null;
  function titik(ev) {
    var rect = canvas.getBoundingClientRect();
    return [ev.clientX - rect.left, ev.clientY - rect.top];
  }
  canvas.addEventListener("pointerdown", function (ev) {
    canvas.setPointerCapture(ev.pointerId);
    jari[ev.pointerId] = titik(ev);
    var semua = Object.keys(jari);
    if (semua.length === 1) {
      mulai = { p: jari[ev.pointerId], geser: 0 };
      canvas.classList.add("dragging");
    } else if (semua.length === 2) {
      var a = jari[semua[0]], b = jari[semua[1]];
      cubit = { jarak: Math.hypot(a[0] - b[0], a[1] - b[1]), tengah: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] };
      mulai = null;
    }
  });
  canvas.addEventListener("pointermove", function (ev) {
    if (!jari[ev.pointerId]) return;
    var lama = jari[ev.pointerId];
    jari[ev.pointerId] = titik(ev);
    var semua = Object.keys(jari), v = pandanganRute();
    var rect = canvas.getBoundingClientRect();
    if (semua.length === 2 && cubit) {
      var a = jari[semua[0]], b = jari[semua[1]];
      var jarak = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (cubit.jarak > 8) zoomPetaRute(jarak / cubit.jarak, cubit.tengah[0], cubit.tengah[1]);
      cubit.jarak = jarak;
      cubit.tengah = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    } else if (semua.length === 1 && mulai) {
      var s = petaUbah(v, rect.width, rect.height).skala;
      v.cx -= (jari[ev.pointerId][0] - lama[0]) / s;
      v.cy -= (jari[ev.pointerId][1] - lama[1]) / s;
      batasiPandangan(v);
      mulai.geser = Math.max(mulai.geser,
        Math.hypot(jari[ev.pointerId][0] - mulai.p[0], jari[ev.pointerId][1] - mulai.p[1]));
    }
  });
  function lepas(ev) {
    var ketuk = mulai && mulai.geser < 7 && Object.keys(jari).length === 1;
    var p = jari[ev.pointerId];
    delete jari[ev.pointerId];
    if (!Object.keys(jari).length) { canvas.classList.remove("dragging"); cubit = null; }
    if (ketuk && p) {
      /* ketukan pendek memilih stasiun terdekat di peta */
      var rect = canvas.getBoundingClientRect();
      var u = petaUbah(pandanganRute(), rect.width, rect.height);
      var terbaik = null, bd = 34;
      STASIUN.forEach(function (st) {
        var q = u.ke([st.x, st.y]), d = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (d < bd) { bd = d; terbaik = st; }
      });
      if (terbaik) pilihStasiunRute(terbaik.id);
    }
    mulai = null;
  }
  canvas.addEventListener("pointerup", lepas);
  canvas.addEventListener("pointercancel", function (ev) {
    delete jari[ev.pointerId]; mulai = null; cubit = null;
    canvas.classList.remove("dragging");
  });
  canvas.addEventListener("wheel", function (ev) {
    ev.preventDefault();
    var p = titik(ev);
    zoomPetaRute(ev.deltaY < 0 ? 1.18 : 1 / 1.18, p[0], p[1]);
  }, { passive: false });
})();
