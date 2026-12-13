"use strict";
/* ---------- keadaan ---------- */
var state = {
  screen: "menu",
  engineCat: "uap",
  engineId: null,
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
     layar acuan; null berarti standar dekat. Diingat antar
     perjalanan selama game terbuka, simpan tetap irisan E. */
  zoomMengemudi: null
};
function selectedEngine() { return state.engineId ? engineById(state.engineId) : null; }
function consistWeight() { return state.consist.reduce(function (a, id) { return a + ALL_WAGONS[id].weight; }, 0); }
function consistLength() {
  var e = selectedEngine();
  return (e ? e.length : 0) + state.consist.reduce(function (a, id) { return a + ALL_WAGONS[id].length + .8; }, 0);
}
function canAdd(w) {
  var e = selectedEngine();
  if (!e) return false;
  return state.consist.length < e.maxWagons && consistWeight() + w.weight <= e.pull;
}
