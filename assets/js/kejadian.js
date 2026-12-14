"use strict";
/* ---------- kejadian ---------- */
$("#btnDrive").addEventListener("click", function () { showScreen("engine"); });
/* Saklar Mode Bebas, keputusan Agus 13 Desember 2026: tempatnya
   di layar pilih lokomotif, bukan menu utama. Standarnya
   mati dan realistis, paket penumpang saja. Agus menyalakan
   sendiri, semua paket termasuk Whoosh boleh bawa gerbong
   kategori apa saja. Dimatikan lagi gerbong paket dilepas.
   Pilihannya tersimpan di perangkat. */
$("#btnModeBebas").addEventListener("click", function () {
  kemajuan.modeBebas = !kemajuan.modeBebas;
  if (!kemajuan.modeBebas) pangkasRangkaian();
  simpanKemajuan();
  renderEngines();
});
/* Saklar Mode Developer, kata Agus 13 Desember 2026: di menu
   utama seperti Panduan dan Kredit. Nyala full akses level max
   tanpa menyentuh simpanan normal, mati balik persis dan
   pilihan yang cuma terbuka gara-gara developer dilepas
   (simpan.js). Pilihannya tersimpan di perangkat, kunci
   sendiri terpisah dari kemajuan. */
$("#btnModeDeveloper").addEventListener("click", function () {
  setModeDeveloper(!modeDeveloper());
  renderEngines();
});
$("#btnExplore").addEventListener("click", function () { showScreen("explore"); });
/* Panduan dan Kredit dari menu utama: panel di atas menu, tutup
   dari tombolnya, ketukan latar, atau Escape, fokusnya balik ke
   tombol yang membuka */
var infoTerakhir = null;
function bukaInfo(modal, tombol) {
  infoTerakhir = tombol;
  $(modal).classList.add("open");
  $(modal + " .info-tutup").focus();
}
function tutupInfo() {
  ["#panduanModal", "#kreditModal"].forEach(function (s) {
    $(s).classList.remove("open");
  });
  if (infoTerakhir) infoTerakhir.focus();
  infoTerakhir = null;
}
$("#btnPanduan").addEventListener("click", function () { bukaInfo("#panduanModal", this); });
$("#btnKredit").addEventListener("click", function () { bukaInfo("#kreditModal", this); });
$$("[data-tutup-info]").forEach(function (b) {
  b.addEventListener("click", tutupInfo);
});
["#panduanModal", "#kreditModal"].forEach(function (s) {
  $(s).addEventListener("click", function (ev) { if (ev.target === this) tutupInfo(); });
});
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape" && infoTerakhir) tutupInfo();
});
$$("[data-goto]").forEach(function (b) {
  b.addEventListener("click", function () { showScreen(b.dataset.goto); });
});
/* tab kereta dan langkah kereta kedua digambar antarmuka.js */

/* filter favorit dan cari di kiri baris kontrol */
function bindTools(kind, filterBtn, searchBtn, bar, input, closeBtn, render) {
  $(filterBtn).addEventListener("click", function () {
    state.favOnly[kind] = !state.favOnly[kind];
    render();
  });
  $(searchBtn).addEventListener("click", function () {
    var el = $(bar);
    el.classList.toggle("open");
    if (el.classList.contains("open")) $(input).focus();
  });
  $(input).addEventListener("input", function () {
    state.query[kind] = this.value;
    render();
  });
  $(closeBtn).addEventListener("click", function () {
    state.query[kind] = ""; $(input).value = "";
    $(bar).classList.remove("open");
    render();
  });
}
bindTools("engine", "#btnEngineFilter", "#btnEngineSearch", "#searchBarEngine", "#searchEngine", "#searchEngineClose", renderEngines);
bindTools("wagon", "#btnWagonFilter", "#btnWagonSearch", "#searchBarWagon", "#searchWagon", "#searchWagonClose", renderWagons);

/* meja putar: putar kiri, Stop, putar kanan */
function setTurn(dir) {
  if (reducedMotion && dir) {
    state.turnAngle += dir * .26;
    state.turnDir = 0;
  } else {
    state.turnDir = state.turnDir === dir ? 0 : dir;
  }
  syncTools();
}
$("#btnTurnLeft").addEventListener("click", function () { setTurn(-1); });
$("#btnTurnRight").addEventListener("click", function () { setTurn(1); });
$("#btnTurnStop").addEventListener("click", function () { state.turnDir = 0; syncTools(); });

/* dadu lokomotif: kereta acak yang sudah dimiliki di kategori
   ini, kalau belum ada yang dimiliki ya pratinjau acak saja.
   Dadu gerbong ada di random.js */
$("#btnEngineDice").addEventListener("click", function () {
  var semua = ENGINES.filter(function (e) { return e.cat === state.engineCat; });
  var milik = semua.filter(punyaLokomotif);
  var list = milik.length ? milik : semua;
  var pool = list.filter(function (e) { return e.id !== state.engineId; });
  var pick = pool[Math.floor(Math.random() * pool.length)] || list[0];
  if (!pick) return;
  state.langkahKereta = "utama";
  state.query.engine = ""; state.favOnly.engine = false;
  $("#searchEngine").value = ""; $("#searchBarEngine").classList.remove("open");
  selectEngine(pick.id);
  scrollCardIntoDock($("#engineDock"), $('[data-engine="' + pick.id + '"]'));
});
/* rangkaian: pilih gerbong dengan panah, Balik arah, Lepas yang terpilih */
function stepPicked(d) {
  if (!state.consist.length) return;
  var n = state.consist.length;
  state.pickedWagon = state.pickedWagon < 0 ? 0 : (state.pickedWagon + d + n) % n;
  renderWagons();
}
$("#btnConsistPrev").addEventListener("click", function () { stepPicked(-1); });
$("#btnConsistNext").addEventListener("click", function () { stepPicked(1); });
$("#btnFlip").addEventListener("click", function () {
  state.flipped = !state.flipped;
  syncTools();
});
$("#btnRemovePicked").addEventListener("click", function () {
  if (!state.consist.length) return;
  var at = state.pickedWagon >= 0 ? state.pickedWagon : state.consist.length - 1;
  state.consist.splice(at, 1);
  state.pickedWagon = Math.min(at, state.consist.length - 1);
  renderWagons();
});

/* gambar kartu digambar ulang sesudah layar berubah ukuran atau diputar */
var resizeTimer = 0;
window.addEventListener("resize", function () {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(function () {
    if (state.screen === "engine") renderEngines();
    if (state.screen === "wagon") renderWagons();
  }, 180);
});
$("#btnToWagons").addEventListener("click", function () {
  var e = selectedEngine();
  if (!e) return;
  if (!punyaLokomotif(e)) {
    /* tombol hijau besarnya tombol beli selama belum dimiliki */
    if (beliLokomotif(e)) renderEngines();
    return;
  }
  if (keretaPaket(e) && !modeBebas()) bukaRute("engine");
  else showScreen("wagon");
});
/* Barisan kartu bawah: di HP usap jari bawaan browser sudah jalan, di PC
   tidak ada cara menyeretnya, jadi mouse ditambah di sini. Cuma pointerType
   mouse yang diurus; sentuhan tidak disentuh sama sekali.
   Ada ambang gerak 6 piksel: di bawah itu tidak ada yang dicegah, klik
   biasa persis seperti semula. Begitu ambangnya lewat, gerakannya jadi
   seretan dan klik yang lahir di ujung seretan ditahan sekali, jadi tombol
   Tambah, kurang, bintang, atau kartu lokomotif tidak kepicu gara-gara
   menyeret. Tahanan itu dibuang di pointerdown berikutnya, jadi klik
   sesudah menyeret tidak ikut ketahan, dan klik papan ketik (detail 0)
   tidak pernah ditahan. */
function pasangSeretMouse(dock) {
  var awal = null, tahanKlik = false;
  function selesai() {
    if (awal && awal.menyeret) tahanKlik = true;
    awal = null;
    dock.classList.remove("dragging");
  }
  dock.addEventListener("pointerdown", function (ev) {
    tahanKlik = false;
    awal = null;
    if (ev.pointerType !== "mouse" || ev.button !== 0) return;
    if (dock.scrollWidth <= dock.clientWidth) return;
    awal = { id: ev.pointerId, x: ev.clientX, gulir: dock.scrollLeft, menyeret: false };
  });
  /* gerak dan lepas didengar di window supaya seretan yang keluar dari
     barisan kartu, atau dilepas di luar, tetap beres dan tidak nyangkut */
  window.addEventListener("pointermove", function (ev) {
    if (!awal || ev.pointerId !== awal.id) return;
    if (!(ev.buttons & 1)) { selesai(); return; }
    var dx = ev.clientX - awal.x;
    if (!awal.menyeret) {
      if (Math.abs(dx) < 6) return;
      awal.menyeret = true;
      dock.classList.add("dragging");
      var pilihan = window.getSelection();
      if (pilihan) pilihan.removeAllRanges();
    }
    ev.preventDefault();
    dock.scrollLeft = awal.gulir - dx;
  });
  window.addEventListener("pointerup", function (ev) {
    if (awal && ev.pointerId === awal.id) selesai();
  });
  window.addEventListener("pointercancel", function (ev) {
    if (awal && ev.pointerId === awal.id) selesai();
  });
  window.addEventListener("blur", selesai);
  dock.addEventListener("dragstart", function (ev) { if (awal) ev.preventDefault(); });
  dock.addEventListener("click", function (ev) {
    if (!tahanKlik || ev.detail === 0) return;
    tahanKlik = false;
    ev.preventDefault();
    ev.stopPropagation();
  }, true);
}
pasangSeretMouse($("#engineDock"));
pasangSeretMouse($("#wagonDock"));

/* tombol Rute, panel perjalanan siap, dan peta rute ada di rute.js */
/* peta jelajahi asli: geser, cubit, roda, tombol tambah kurang */
function zoomJelajahi(faktor) {
  state.exploreZoom = clamp(state.exploreZoom * faktor, .8, 4);
}
$("#btnJelajahiBesar").addEventListener("click", function () { zoomJelajahi(1.45); });
$("#btnJelajahiKecil").addEventListener("click", function () { zoomJelajahi(1 / 1.45); });
(function () {
  var canvas = $("#exploreCanvas"), jari = {}, cubit = null;
  canvas.addEventListener("pointerdown", function (ev) {
    canvas.setPointerCapture(ev.pointerId);
    jari[ev.pointerId] = [ev.clientX, ev.clientY];
    var semua = Object.keys(jari);
    if (semua.length === 1) canvas.classList.add("dragging");
    if (semua.length === 2) {
      var a = jari[semua[0]], b = jari[semua[1]];
      cubit = Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
  });
  canvas.addEventListener("pointermove", function (ev) {
    if (!jari[ev.pointerId]) return;
    var lama = jari[ev.pointerId];
    jari[ev.pointerId] = [ev.clientX, ev.clientY];
    var semua = Object.keys(jari), rect = canvas.getBoundingClientRect();
    if (semua.length === 2 && cubit) {
      var a = jari[semua[0]], b = jari[semua[1]];
      var jarak = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (cubit > 8) zoomJelajahi(jarak / cubit);
      cubit = jarak;
    } else if (semua.length === 1) {
      var s = exploreScale(rect.width, rect.height);
      state.pan.x -= (ev.clientX - lama[0]) / s;
      state.pan.y -= (ev.clientY - lama[1]) / s;
      clampPan(rect.width, rect.height);
    }
  });
  function lepas(ev) {
    delete jari[ev.pointerId];
    if (!Object.keys(jari).length) { canvas.classList.remove("dragging"); cubit = null; }
  }
  canvas.addEventListener("pointerup", lepas);
  canvas.addEventListener("pointercancel", lepas);
  canvas.addEventListener("wheel", function (ev) {
    ev.preventDefault();
    zoomJelajahi(ev.deltaY < 0 ? 1.18 : 1 / 1.18);
  }, { passive: false });
})();

drawMenuArt();
renderEngines();
requestAnimationFrame(loop);
