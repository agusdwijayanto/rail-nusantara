"use strict";
/* ================================================================
   KEMAJUAN PEMAIN (irisan E) — uang Rupiah, XP, level, kepemilikan
   lokomotif dan gerbong, dan zoom terakhir.
   Tersimpan di perangkat ini, tanpa akun, jadi muat ulang
   uang XP level dan zoomnya tetap. Level tidak disimpan
   terpisah, selalu dihitung dari XP supaya tidak bisa beda.

   Awal main: CC 201 dan empat model gerbong, jadi rute pertama
   langsung bisa bawa penumpang, sayur, peti, atau domba.
   Sisanya dibeli pakai uang hasil rute sesudah levelnya cukup.

   Mode Developer, kata Agus 13 Desember 2026: saklar di menu
   utama seperti Panduan dan Kredit. Nyala full akses, level
   max, uang tidak terbatas, semua lokomotif gerbong tujuan dan
   double heading terbuka tanpa beli, Mode Bebas bisa sekalian.
   Double heading itu gamepass uang asli keputusan Agus
   14 Desember 2026: tidak bisa dibeli uang dalam game, level
   berapa pun tetap terkunci, pembayaran Google Play-nya belum
   ada jalurnya, jadi developer satu-satunya jalan masuknya
   sekarang dan tidak ada kepemilikannya di simpanan normal.
   Saklarnya disimpan di kunci perangkat yang terpisah dan
   aksesnya dibuka di fungsi kepemilikan dan kunci di bawah,
   bukan dengan mengubah kemajuan: uang XP level dan
   kepemilikan normal tidak pernah disentuh selama developer
   nyala, hadiah rute developer tidak masuk simpanan, jadi
   dimatikan balik ke simpanan normal persis. Yang tetap
   tersimpan selama developer cuma zoom dan saklar Mode Bebas,
   dua-duanya pilihan tampilan pemain, bukan kemajuan.
   ================================================================ */

var KUNCI_SIMPAN = "rail-nusantara-kemajuan-v1";
var MILIK_AWAL = {
  lokomotif: { cc201: true },
  gerbong: { p2: true, g1: true, t2: true, n2: true }
};

function kemajuanBaru() {
  return {
    uang: 0, xp: 0,
    lokomotif: Object.assign({}, MILIK_AWAL.lokomotif),
    gerbong: Object.assign({}, MILIK_AWAL.gerbong),
    modeBebas: false,   /* standar realistis, Agus yang menyalakan */
    zoom: null
  };
}
function muatKemajuan() {
  var dasar = kemajuanBaru();
  try {
    var mentah = window.localStorage.getItem(KUNCI_SIMPAN);
    if (!mentah) return dasar;
    var s = JSON.parse(mentah);
    if (!s || typeof s !== "object") return dasar;
    dasar.uang = Math.max(0, Math.round(s.uang) || 0);
    dasar.xp = Math.max(0, Math.round(s.xp) || 0);
    /* simpanan lama yang sempat menulis doubleHeading diabaikan:
       gamepass tidak pernah jadi milik simpanan normal */
    dasar.modeBebas = !!s.modeBebas;
    dasar.zoom = typeof s.zoom === "number" && isFinite(s.zoom) ? s.zoom : null;
    /* milik awal tidak pernah hilang, id yang tidak dikenal dibuang */
    ENGINES.forEach(function (e) {
      if (s.lokomotif && s.lokomotif[e.id]) dasar.lokomotif[e.id] = true;
    });
    Object.keys(ALL_WAGONS).forEach(function (id) {
      if (s.gerbong && s.gerbong[id]) dasar.gerbong[id] = true;
    });
  } catch (err) { /* simpan rusak atau ditolak browser: main dari awal */ }
  return dasar;
}
var kemajuan = muatKemajuan();
state.zoomMengemudi = kemajuan.zoom;

/* ---------- Mode Developer ----------
   Kunci sendiri, terpisah dari simpanan normal, supaya nyala
   mati saklarnya tidak pernah menulis ulang kemajuan. Level
   max-nya 99 di belakang layar, jauh di atas kunci tertinggi
   game (Whoosh level 6); pilnya menulis LEVEL MAX. */
var KUNCI_DEVELOPER = "rail-nusantara-mode-developer-v1";
var LEVEL_MAKS_DEVELOPER = 99;
var developerNyala = false;
try { developerNyala = window.localStorage.getItem(KUNCI_DEVELOPER) === "1"; }
catch (err) { /* simpan ditolak browser: developer mati, main normal */ }
function modeDeveloper() { return developerNyala; }
function setModeDeveloper(nyala) {
  developerNyala = !!nyala;
  try { window.localStorage.setItem(KUNCI_DEVELOPER, developerNyala ? "1" : "0"); }
  catch (err) { /* mode pribadi: pilihan hidup selama game terbuka */ }
  /* dimatikan: pilihan yang cuma terbuka gara-gara developer
     dilepas, jadi gerbong dan kepala kedua yang belum dibeli
     tidak ikut jalan di main normal. Lokomotif yang belum
     dibeli tetap boleh dipratinjau seperti biasa, tombol
     hijaunya balik jadi tombol beli. Tujuan terkunci yang
     sempat dipilih tombol Mulainya mati sendiri di rute.js. */
  if (!developerNyala) rapikanPilihanNormal();
  sinkronHud();
  sinkronModeDeveloper();
}
function rapikanPilihanNormal() {
  if (!punyaDoubleHeading() ||
      (state.engine2Id && !punyaLokomotif(engineById(state.engine2Id)))) {
    state.engine2Id = null; state.keduaPilihanId = null;
  }
  state.consist = state.consist.filter(function (id) {
    return punyaGerbong(ALL_WAGONS[id]);
  });
  state.pickedWagon = Math.min(state.pickedWagon, state.consist.length - 1);
  pangkasRangkaian();
}

function simpanKemajuan() {
  kemajuan.zoom = state.zoomMengemudi;
  try { window.localStorage.setItem(KUNCI_SIMPAN, JSON.stringify(kemajuan)); }
  catch (err) { /* mode pribadi dan sejenisnya: kemajuan hidup selama game terbuka */ }
  sinkronHud();
  sinkronModeBebas();
}

/* ---------- uang ---------- */
function formatRp(n) {
  return "Rp" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}
/* pil kanan atas ruangnya sempit di HP, jadi jutaan disingkat
   di situ saja; harga dan hasil rute tetap angka penuh */
function formatRpSingkat(n) {
  if (n < 1000000) return formatRp(n);
  var jt = Math.round(n / 10000) / 100;
  return "Rp" + jt.toFixed(2).replace(/0+$/, "").replace(/\.$/, "").replace(".", ",") + " jt";
}

/* ---------- level dari XP ----------
   Level 2 di 1.500 XP, tiap level berikutnya 500 XP lebih jauh
   dari yang sebelumnya: 3 di 3.500, 4 di 6.000, 5 di 9.000,
   6 di 12.500. Rute Bogor penumpang yang rapi sekitar 3.400 XP,
   rute pendek sekitar 500 sampai 900. */
function xpKumulatif(level) {
  var n = Math.max(0, level - 1);
  return 1500 * n + 500 * n * (n - 1) / 2;
}
function levelPemain() {
  if (modeDeveloper()) return LEVEL_MAKS_DEVELOPER;
  var l = 1;
  while (kemajuan.xp >= xpKumulatif(l + 1)) l++;
  return l;
}
function majuLevel() {
  if (modeDeveloper())
    return { level: LEVEL_MAKS_DEVELOPER, persen: 100, sisa: 0 };
  var l = levelPemain(), dari = xpKumulatif(l), ke = xpKumulatif(l + 1);
  return { level: l, persen: clamp((kemajuan.xp - dari) / (ke - dari) * 100, 0, 100),
           sisa: ke - kemajuan.xp };
}

/* ---------- kepemilikan dan beli ----------
   Developer nyala semuanya terbuka di sini, satu tempat buat
   kartu kereta, kartu gerbong, Kereta Acak, dadu, langkah
   kereta kedua, dan kunci tujuan. Kemajuannya sendiri tidak
   diubah, jadi tidak ada yang kebeli beneran. */
function punyaLokomotif(e) { return !!e && (modeDeveloper() || !!kemajuan.lokomotif[e.id]); }
function punyaGerbong(w) { return !!w && (modeDeveloper() || !!kemajuan.gerbong[w.id]); }
/* gamepass: uang dan level dalam game tidak pernah membukanya */
function punyaDoubleHeading() { return modeDeveloper(); }
function terkunciLevel(level) { return !modeDeveloper() && (level || 1) > levelPemain(); }
/* beli cuma jalan kalau levelnya cukup dan uangnya cukup;
   yang memanggil menampilkan alasannya kalau tidak. Developer
   nyala tidak ada yang perlu dibeli dan uang normal tidak
   pernah berkurang. */
function beli(harga, level, pakai) {
  if (modeDeveloper() || terkunciLevel(level) || kemajuan.uang < harga) return false;
  kemajuan.uang -= harga;
  pakai();
  simpanKemajuan();
  return true;
}
function beliLokomotif(e) {
  return !punyaLokomotif(e) && beli(e.harga, e.level, function () {
    kemajuan.lokomotif[e.id] = true;
  });
}
function beliGerbong(w) {
  return !punyaGerbong(w) && beli(w.harga, w.level, function () {
    kemajuan.gerbong[w.id] = true;
  });
}

/* ---------- hasil satu rute ----------
   Bayaran dan XP di layar rute itu angka penuhnya. Yang masuk
   dihitung dari berhenti yang selesai, ketepatan garis kuning,
   dan bonus sinyal, jadi melewatkan stasiun atau menerobos
   merah beneran mengurangi. Rapi semua dapat bonus sinyal
   15 persen uang dan 10 persen XP di atas angka layar rute. */
function hitungHadiahRute(rute, berhenti, ketepatan, bonus) {
  var total = Math.max(1, berhenti.length);
  var selesai = berhenti.filter(function (b) { return b.status === "selesai"; }).length;
  var porsi = selesai / total;
  var faktorUang = (.5 + .5 * porsi) * (.8 + .2 * ketepatan / 100) * (1 + .15 * bonus / 100);
  var faktorXp = (.6 + .4 * porsi) * (.85 + .15 * ketepatan / 100) * (1 + .10 * bonus / 100);
  return {
    selesai: selesai, total: total,
    uang: Math.round(rute.bayaran * faktorUang / 500) * 500,
    xp: Math.round(rute.xp * faktorXp)
  };
}
function terimaHadiah(hadiah) {
  /* developer: panel hasil tetap menunjukkan uang dan XP rute
     itu, tapi tidak masuk simpanan normal sama sekali */
  if (modeDeveloper())
    return { naikDari: levelPemain(), level: levelPemain(), developer: true };
  var sebelum = levelPemain();
  kemajuan.uang += hadiah.uang;
  kemajuan.xp += hadiah.xp;
  simpanKemajuan();
  return { naikDari: sebelum, level: levelPemain() };
}

/* ---------- pil Level dan uang di semua layar ----------
   Developer nyala pilnya bertanda DEV kuning di semua layar
   yang punya pil ini, menu utama tandanya saklarnya sendiri
   yang nyala kuning, jadi tidak ada layar yang diam-diam
   full akses. */
function sinkronHud() {
  var m = majuLevel(), dev = modeDeveloper();
  $$(".hud").forEach(function (hud) {
    hud.innerHTML =
      (dev ? '<span class="dev-pil">DEV</span>' : "") +
      '<span class="level"><span>LEVEL <b>' + (dev ? "MAX" : m.level) + "</b></span>" +
      '<i class="xp-bar" aria-hidden="true"><i style="width:' + Math.round(m.persen) + '%"></i></i></span>' +
      '<span class="money"><span class="coin">R</span>' +
      (dev ? "Rp&infin;" : formatRpSingkat(kemajuan.uang)) + "</span>";
    hud.title = dev
      ? "Mode Developer nyala · level max · uang tidak terbatas · simpanan normal tidak berubah"
      : "Level " + m.level + " · " + kemajuan.xp.toLocaleString("id-ID") +
        " XP, " + m.sisa.toLocaleString("id-ID") + " XP lagi ke level " + (m.level + 1) +
        " · " + formatRp(kemajuan.uang);
  });
}
/* saklar Mode Bebas di layar pilih lokomotif */
function sinkronModeBebas() {
  var b = $("#btnModeBebas");
  if (!b) return;
  b.classList.toggle("nyala", !!kemajuan.modeBebas);
  b.setAttribute("aria-pressed", kemajuan.modeBebas ? "true" : "false");
  $("#modeBebasKata").textContent = kemajuan.modeBebas ? "Nyala" : "Mati";
}
/* saklar Mode Developer di menu utama, kuning kalau nyala
   supaya beda dari Mode Bebas yang hijau */
function sinkronModeDeveloper() {
  document.body.classList.toggle("mode-developer", modeDeveloper());
  var b = $("#btnModeDeveloper");
  if (!b) return;
  b.classList.toggle("nyala", modeDeveloper());
  b.setAttribute("aria-pressed", modeDeveloper() ? "true" : "false");
  $("#modeDeveloperKata").textContent = modeDeveloper() ? "Nyala" : "Mati";
}
sinkronHud();
sinkronModeBebas();
sinkronModeDeveloper();
