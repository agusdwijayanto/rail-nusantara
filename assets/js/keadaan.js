"use strict";
/* ---------- keadaan ---------- */
var state = {
  screen: "menu",
  engineCat: "diesel",
  engineId: null,
  /* kepala kedua double heading, id lokomotif uap atau diesel.
     Gamepass uang asli, jalurnya belum ada, jadi cuma ada kalau
     Mode Developer nyala dan kepala utamanya penarik; kereta
     paket tidak pernah punya. */
  engine2Id: null,
  keduaPilihanId: null,  /* kartu yang dipratinjau di langkah kereta kedua */
  langkahKereta: "utama",   /* "utama" atau "kedua" di layar pilih kereta */
  favEngines: {},
  favWagons: {},
  /* layar gerbong tetap dibuka di Penumpang walau urutan
     kategorinya mengikuti referensi Drive */
  wagonCat: WAGON_CATS.map(function (c) { return c.id; }).indexOf("penumpang"),
  consist: [],           /* daftar id gerbong, urut dari lokomotif */
  engineIntroAt: 0,
  lastAddedAt: 0,
  consistScale: null,
  turnAngle: 0,
  turnDir: 0,
  flipped: false,
  pickedWagon: -1,
  favOnly: { engine: false, wagon: false },
  query: { engine: "", wagon: "" },
  pan: { x: 1010, y: 880 },
  exploreZoom: 1,
  /* pilih rute (rute.js): langkah, stasiun, layar asal, pandangan peta */
  rute: { mode: "awal", awal: null, tujuan: null, dari: "wagon", view: null },
  /* perjalanan yang sedang jalan (mengemudi.js), null di luar layar itu */
  mengemudi: null,
  /* zoom POV atas mengemudi pilihan pemain, piksel per meter di
     layar acuan; null berarti standar dekat. Tersimpan di
     perangkat sejak irisan E (simpan.js). */
  zoomMengemudi: null
};
function selectedEngine() { return state.engineId ? engineById(state.engineId) : null; }
/* Mode Bebas saklar Agus di layar pilih lokomotif, tersimpan di perangkat
   (simpan.js). Mati itu standarnya: paket penumpang saja.
   Nyala: paket boleh bawa gerbong kategori apa saja. */
function modeBebas() { return typeof kemajuan !== "undefined" && !!kemajuan.modeBebas; }
function paketBebas(e) { return keretaPaket(e) && modeBebas(); }
function bolehGerbong(e) { return lokomotifPenarik(e) || paketBebas(e); }
function lokomotifKedua() {
  var e = selectedEngine(), e2 = state.engine2Id ? engineById(state.engine2Id) : null;
  return lokomotifPenarik(e) && lokomotifPenarik(e2) ? e2 : null;
}
/* tarikan gabungan dua kepala, batas gerbong ikut naik sedikit
   tapi tidak dua kali lipat, rangkaian panjang tetap muat di
   emplasemen stasiun awal */
function tarikanTotal() {
  var e = selectedEngine(), e2 = lokomotifKedua();
  return e ? (e.pull || 0) + (e2 ? e2.pull : 0) : 0;
}
function gerbongMaksTotal() {
  var e = selectedEngine();
  if (!bolehGerbong(e)) return 0;
  return e.maxWagons + (lokomotifKedua() ? DOUBLE_HEADING.gerbongTambahan : 0);
}
/* rangkaian dua kepala tidak lebih kencang dari kepala terlambatnya */
function kecepatanMaksRangkaian() {
  var e = selectedEngine(), e2 = lokomotifKedua();
  return e ? Math.min(e.speed, e2 ? e2.speed : e.speed) : 0;
}
function consistWeight() { return state.consist.reduce(function (a, id) { return a + ALL_WAGONS[id].weight; }, 0); }
function consistLength() {
  var e = selectedEngine(), e2 = lokomotifKedua();
  return (e ? e.length : 0) + (e2 ? e2.length + .9 : 0) +
    state.consist.reduce(function (a, id) { return a + ALL_WAGONS[id].length + .9; }, 0);
}
function canAdd(w) {
  var e = selectedEngine();
  if (!bolehGerbong(e)) return false;
  return state.consist.length < gerbongMaksTotal() && consistWeight() + w.weight <= tarikanTotal();
}
/* rangkaian dipangkas ke batas yang sekarang, dipakai sesudah
   ganti lokomotif atau lepas kepala kedua */
function pangkasRangkaian() {
  var e = selectedEngine();
  if (!bolehGerbong(e)) { state.consist = []; state.pickedWagon = -1; return; }
  while (state.consist.length > gerbongMaksTotal() || consistWeight() > tarikanTotal())
    state.consist.pop();
  state.pickedWagon = Math.min(state.pickedWagon, state.consist.length - 1);
}
