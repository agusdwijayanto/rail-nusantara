"use strict";
/* ---------- kejadian ---------- */
$("#btnDrive").addEventListener("click", function () { showScreen("engine"); });
$("#btnExplore").addEventListener("click", function () { showScreen("explore"); });
$$("[data-goto]").forEach(function (b) {
  b.addEventListener("click", function () { showScreen(b.dataset.goto); });
});
$$("#engineTabs .tab").forEach(function (t) {
  t.addEventListener("click", function () { setEngineCat(t.dataset.cat); });
});
/* tab kereta dengan panah kiri kanan seperti referensi */
function setEngineCat(cat) {
  state.engineCat = cat;
  state.query.engine = ""; $("#searchEngine").value = "";
  $("#searchBarEngine").classList.remove("open");
  $("#engineDock").scrollLeft = 0;
  renderEngines();
}
function stepEngineCat(d) {
  var cats = ["uap", "diesel", "dmu"];
  setEngineCat(cats[(cats.indexOf(state.engineCat) + d + cats.length) % cats.length]);
}
$("#engineCatPrev").addEventListener("click", function () { stepEngineCat(-1); });
$("#engineCatNext").addEventListener("click", function () { stepEngineCat(1); });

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

/* dadu lokomotif: kereta acak. Dadu gerbong ada di random.js */
$("#btnEngineDice").addEventListener("click", function () {
  var list = ENGINES.filter(function (e) { return e.cat === state.engineCat; });
  var pool = list.filter(function (e) { return e.id !== state.engineId; });
  var pick = pool[Math.floor(Math.random() * pool.length)] || list[0];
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
  if (selectedEngine()) showScreen("wagon");
});
$("#btnRoute").addEventListener("click", function () {
  var e = selectedEngine();
  if (!e) return;
  var names = state.consist.map(function (id) { return ALL_WAGONS[id].name; });
  $("#routeSummary").innerHTML =
    "<span>Kereta</span> &nbsp;" + e.name + " (" + ENGINE_CATS[e.cat] + ")<br>" +
    "<span>Gerbong</span> &nbsp;" + (names.length ? names.length + " &middot; " + names.join(", ") : "tanpa gerbong") + "<br>" +
    "<span>Total</span> &nbsp;" + consistWeight() + " ton &middot; " +
    consistLength().toFixed(1).replace(".", ",") + " m";
  drawRouteArt();
  $("#routeModal").classList.add("open");
  $("#btnCloseRoute").focus();
});
$("#btnCloseRoute").addEventListener("click", function () { $("#routeModal").classList.remove("open"); });
$("#routeModal").addEventListener("click", function (ev) {
  if (ev.target === this) this.classList.remove("open");
});
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape") $("#routeModal").classList.remove("open");
});

/* geser peta jelajahi */
(function () {
  var canvas = $("#exploreCanvas"), drag = null;
  canvas.addEventListener("pointerdown", function (ev) {
    drag = { x: ev.clientX, y: ev.clientY };
    canvas.setPointerCapture(ev.pointerId);
    canvas.classList.add("dragging");
  });
  canvas.addEventListener("pointermove", function (ev) {
    if (!drag) return;
    var rect = canvas.getBoundingClientRect();
    var s = exploreScale(rect.width, rect.height);
    state.pan.x -= (ev.clientX - drag.x) / s;
    state.pan.y -= (ev.clientY - drag.y) / s;
    drag = { x: ev.clientX, y: ev.clientY };
    clampPan(rect.width, rect.height);
  });
  function end() { drag = null; canvas.classList.remove("dragging"); }
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
})();

drawMenuArt();
renderEngines();
requestAnimationFrame(loop);
