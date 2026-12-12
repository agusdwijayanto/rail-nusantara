"use strict";
/* ================================================================
   ANTARMUKA
   ================================================================ */
var ICON = {
  star: function (on) {
    return '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.6l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.5l-5.9 3.1 1.2-6.5L2.5 9.5l6.6-.9Z" ' +
      (on ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"') + '/></svg>';
  },
  check: '<svg width="15" height="12" viewBox="0 0 15 12" fill="none" aria-hidden="true"><path d="M1.5 6.5 5.5 10.5 13.5 1.5" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  plus: '<svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden="true"><path d="M7.5 1.5v12M1.5 7.5h12" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>',
  minus: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h12" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  x: '<svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true"><path d="M1.5 1.5l10 10M11.5 1.5l-10 10" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  left: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M12 2.5 5.5 9 12 15.5" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  right: '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M6 2.5 12.5 9 6 15.5" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
function showScreen(name) {
  state.screen = name;
  puffs = [];
  $$(".screen").forEach(function (s) { s.classList.toggle("active", s.id === "screen-" + name); });
  var el = $("#screen-" + name);
  if (el) el.scrollTop = 0;
  if (name === "wagon") { state.consistScale = null; renderWagons(); }
  if (name === "engine") renderEngines();
}
function statRow(label, value, pct, cls) {
  return '<div class="stat-row"><div class="stat-head"><span>' + label + '</span><b>' + value + '</b></div>' +
    '<div class="bar ' + (cls || "") + '"><i style="width:' + clamp(pct, 2, 100) + '%"></i></div></div>';
}

function matchesQuery(text, q) {
  return !q || text.toLowerCase().indexOf(q.toLowerCase().trim()) >= 0;
}
function emptyCards(message, kind) {
  return '<div class="cards-empty"><span>' + message + '</span>' +
    '<button type="button" data-clear-filter="' + kind + '">Tampilkan semua</button></div>';
}
function syncTools() {
  [["engine", "#btnEngineFilter"], ["wagon", "#btnWagonFilter"]].forEach(function (pair) {
    var b = $(pair[1]);
    b.classList.toggle("on", state.favOnly[pair[0]]);
    b.setAttribute("aria-pressed", state.favOnly[pair[0]] ? "true" : "false");
  });
  $("#btnTurnLeft").classList.toggle("on", state.turnDir < 0);
  $("#btnTurnRight").classList.toggle("on", state.turnDir > 0);
  $("#btnFlip").classList.toggle("on", state.flipped);
  var has = state.consist.length > 0;
  $("#btnConsistPrev").disabled = !has;
  $("#btnConsistNext").disabled = !has;
  $("#btnRemovePicked").disabled = !has;
  /* dadu gerbong membuka panel Kereta Acak (random.js), yang mengganti
     rangkaian utuh, jadi tetap bisa ditekan walau rangkaian sudah penuh */
  $("#btnWagonDice").disabled = !selectedEngine();
}
function bindClearFilter(root, kind, render) {
  $$("[data-clear-filter]", root).forEach(function (b) {
    b.addEventListener("click", function () {
      state.query[kind] = ""; state.favOnly[kind] = false;
      $(kind === "engine" ? "#searchEngine" : "#searchWagon").value = "";
      $(kind === "engine" ? "#searchBarEngine" : "#searchBarWagon").classList.remove("open");
      render();
    });
  });
}
function scrollCardIntoDock(dock, card) {
  if (!card) return;
  dock.scrollTo({ left: Math.max(0, card.offsetLeft - 16), behavior: reducedMotion ? "auto" : "smooth" });
}

/* ---------- pilih kereta ---------- */
function renderEngines() {
  $$("#engineTabs .tab").forEach(function (t) {
    var on = t.dataset.cat === state.engineCat;
    t.classList.toggle("active", on);
    t.setAttribute("aria-selected", on ? "true" : "false");
  });
  var list = (state.query.engine ? ENGINES : ENGINES.filter(function (e) { return e.cat === state.engineCat; }))
    .filter(function (e) {
      return matchesQuery(e.name + " " + e.sub + " " + ENGINE_CATS[e.cat], state.query.engine) &&
        (!state.favOnly.engine || state.favEngines[e.id]);
    });
  $("#engineCards").innerHTML = list.length ? list.map(function (e) {
    var fav = !!state.favEngines[e.id];
    var second = e.cat === "dmu" ? "<b>" + e.maxWagons + "</b> gerbong" : "<b>" + e.pull + "</b> ton";
    return '<article class="card' + (state.engineId === e.id ? " selected" : "") + '">' +
      '<span class="check-badge">' + ICON.check + '</span>' +
      '<button class="card-main" type="button" data-engine="' + e.id + '" aria-pressed="' + (state.engineId === e.id) + '" aria-label="Pilih ' + e.name + '">' +
        '<canvas class="thumb" width="520" height="150" data-thumb-engine="' + e.id + '" aria-hidden="true"></canvas>' +
        '<div class="card-name">' + e.name + '</div>' +
        '<div class="card-stats"><b>' + e.speed + '</b> km/jam &nbsp;&middot;&nbsp; ' + second + '</div>' +
      '</button>' +
      '<button class="star-btn' + (fav ? " on" : "") + '" type="button" data-fav-engine="' + e.id + '" aria-pressed="' + fav + '" aria-label="Favoritkan ' + e.name + '">' + ICON.star(fav) + '</button>' +
    '</article>';
  }).join("") : emptyCards(state.query.engine ? "Tidak ada kereta yang cocok." : "Belum ada kereta favorit di sini. Ketuk bintang di kartu.", "engine");
  bindClearFilter($("#engineCards"), "engine", renderEngines);
  $$("[data-thumb-engine]").forEach(function (cv) { drawThumb(cv, engineById(cv.dataset.thumbEngine), true); });
  $$("[data-engine]").forEach(function (b) {
    b.addEventListener("click", function () { selectEngine(b.dataset.engine); });
  });
  $$("[data-fav-engine]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.dataset.favEngine;
      state.favEngines[id] = !state.favEngines[id];
      renderEngines();
    });
  });
  renderEnginePanel();
  syncTools();
}
function selectEngine(id) {
  if (state.engineId !== id) {
    state.engineId = id;
    state.engineIntroAt = performance.now();
    puffs = [];
    /* rangkaian lama dipangkas kalau melebihi batas kereta baru */
    var e = selectedEngine();
    while (state.consist.length > e.maxWagons || consistWeight() > e.pull) state.consist.pop();
    state.pickedWagon = Math.min(state.pickedWagon, state.consist.length - 1);
  }
  renderEngines();
}
function renderEnginePanel() {
  var e = selectedEngine(), panel = $("#enginePanel");
  $("#btnToWagons").disabled = !e;
  /* DMU dan KRL unit tetap: tombolnya langsung Rute, tanpa gerbong bebas */
  $("#btnToWagonsLabel").textContent = e && e.cat === "dmu" ? "Rute" : "Gerbong";
  if (!e) {
    panel.innerHTML = "<h2>Pilih kereta</h2>" +
      '<p class="empty-text">Meja putarnya masih kosong. Ketuk salah satu kartu di bawah, keretanya akan masuk ke depo.</p>' +
      '<p class="empty-text">Tab di atas mengganti jenisnya: uap, diesel, atau DMU.</p>';
    return;
  }
  panel.innerHTML =
    '<span class="type-chip">' + ENGINE_CATS[e.cat] + "</span>" +
    "<h2>" + e.name + "</h2>" +
    '<p class="panel-sub">' + e.sub + "</p>" +
    '<p class="desc">' + e.desc + "</p>" +
    '<div class="stat-rows">' +
      statRow("Kecepatan", e.speed + " km/jam", e.speed / 130 * 100) +
      statRow("Daya tarik", e.pull + " ton", e.pull / 430 * 100, "amber") +
      statRow("Gerbong maks", e.maxWagons + " gerbong", e.maxWagons / 6 * 100, "green") +
    "</div>";
}

/* ---------- pilih gerbong ---------- */
function renderWagons() {
  var n = WAGON_CATS.length, idx = state.wagonCat;
  var prev = WAGON_CATS[(idx - 1 + n) % n], cur = WAGON_CATS[idx], next = WAGON_CATS[(idx + 1) % n];
  $("#wagonTabs").innerHTML =
    '<button class="nav-arrow" type="button" id="catPrev" aria-label="Kategori sebelumnya, ' + prev.label + '">' + ICON.left + "</button>" +
    '<button class="tab neighbor" type="button" data-cat-step="-1">' + prev.label + "</button>" +
    '<button class="tab active" type="button" aria-current="true">' + cur.label + "</button>" +
    '<button class="tab neighbor" type="button" data-cat-step="1">' + next.label + "</button>" +
    '<button class="nav-arrow" type="button" id="catNext" aria-label="Kategori berikutnya, ' + next.label + '">' + ICON.right + "</button>";
  function step(d) {
    state.wagonCat = (state.wagonCat + d + n) % n;
    state.query.wagon = ""; $("#searchWagon").value = "";
    $("#searchBarWagon").classList.remove("open");
    $("#wagonDock").scrollLeft = 0;
    renderWagons();
  }
  $("#catPrev").addEventListener("click", function () { step(-1); });
  $("#catNext").addEventListener("click", function () { step(1); });
  $$("[data-cat-step]").forEach(function (b) {
    b.addEventListener("click", function () { step(parseInt(b.dataset.catStep, 10)); });
  });

  var wagonList = (state.query.wagon
      ? Object.keys(ALL_WAGONS).map(function (id) { return ALL_WAGONS[id]; })
      : cur.wagons)
    .filter(function (w) {
      return matchesQuery(w.name + " " + w.load, state.query.wagon) &&
        (!state.favOnly.wagon || state.favWagons[w.id]);
    });
  $("#wagonCards").innerHTML = wagonList.length ? wagonList.map(function (w) {
    var count = state.consist.filter(function (id) { return id === w.id; }).length;
    var fav = !!state.favWagons[w.id];
    return '<article class="card">' +
      '<div class="wagon-body">' +
        '<canvas class="thumb" width="520" height="150" data-thumb-wagon="' + w.id + '" aria-hidden="true"></canvas>' +
        '<div class="card-name">' + w.name + "</div>" +
        '<div class="card-stats">' + w.load + ' &nbsp;&middot;&nbsp; <b>' + w.weight + "</b> ton</div>" +
        '<div class="wagon-controls">' +
          '<button class="minus-btn" type="button" data-remove-wagon="' + w.id + '"' + (count ? "" : " disabled") +
            ' aria-label="Kurangi ' + w.name + '">' + ICON.minus + "</button>" +
          '<span class="count-pill' + (count ? " has" : "") + '" aria-label="' + count + ' terpasang">' + count + "</span>" +
          '<button class="add-btn" type="button" data-add-wagon="' + w.id + '"' + (canAdd(w) ? "" : " disabled") +
            ' aria-label="Tambah ' + w.name + ' ke rangkaian">' + ICON.plus + "Tambah</button>" +
        "</div>" +
      "</div>" +
      '<button class="star-btn wagon-star' + (fav ? " on" : "") + '" type="button" data-fav-wagon="' + w.id + '" aria-pressed="' + fav + '" aria-label="Favoritkan ' + w.name + '">' + ICON.star(fav) + "</button>" +
    "</article>";
  }).join("") : emptyCards(state.query.wagon ? "Tidak ada gerbong yang cocok." : "Belum ada gerbong favorit di kategori ini. Ketuk bintang di kartu.", "wagon");
  bindClearFilter($("#wagonCards"), "wagon", renderWagons);
  $$("[data-thumb-wagon]").forEach(function (cv) { drawThumb(cv, ALL_WAGONS[cv.dataset.thumbWagon], false); });
  $$("[data-add-wagon]").forEach(function (b) {
    b.addEventListener("click", function () {
      var w = ALL_WAGONS[b.dataset.addWagon];
      if (!canAdd(w)) return;
      state.consist.push(w.id);
      state.pickedWagon = state.consist.length - 1;
      state.lastAddedAt = performance.now();
      renderWagons();
    });
  });
  $$("[data-remove-wagon]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.dataset.removeWagon, at = state.consist.lastIndexOf(id);
      if (at >= 0) state.consist.splice(at, 1);
      state.pickedWagon = Math.min(state.pickedWagon, state.consist.length - 1);
      renderWagons();
    });
  });
  $$("[data-fav-wagon]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.dataset.favWagon;
      state.favWagons[id] = !state.favWagons[id];
      renderWagons();
    });
  });
  renderWagonStats();
  renderConsistPanel();
  syncTools();
}
function renderWagonStats() {
  var e = selectedEngine();
  if (!e) { $("#wagonStats").innerHTML = ""; return; }
  var count = state.consist.length, weight = consistWeight(), len = consistLength();
  var note = "";
  if (count >= e.maxWagons) note = "Batas " + e.maxWagons + " gerbong tercapai untuk " + e.name + ".";
  else if (weight + 18 > e.pull) note = "Beratnya sudah dekat batas tarik " + e.name + ".";
  $("#wagonStats").innerHTML =
    '<div class="stat-rows">' +
      statRow("Panjang", len.toFixed(1).replace(".", ",") + " m", len / 115 * 100) +
      statRow("Berat", weight + " / " + e.pull + " t", weight / e.pull * 100, weight / e.pull > .88 ? "full" : "amber") +
      statRow("Gerbong", count + " / " + e.maxWagons, count / e.maxWagons * 100, count >= e.maxWagons ? "full" : "green") +
    "</div>" +
    '<p class="limit-note' + (note ? " show" : "") + '">' + note + "</p>";
}
function renderConsistPanel() {
  var e = selectedEngine(), panel = $("#consistPanel");
  if (!e) { panel.innerHTML = "<h2>Pilih gerbong</h2>"; return; }
  var body;
  if (!state.consist.length) {
    body = '<p class="empty-text">Belum ada gerbong. Geser kategorinya dengan panah di atas, lalu tekan Tambah.</p>';
  } else {
    body = '<div class="consist-list">' + state.consist.map(function (id, i) {
      var w = ALL_WAGONS[id];
      return '<div class="consist-item' + (i === state.pickedWagon ? " picked" : "") + '" data-pick-index="' + i + '"><span class="num">' + (i + 1) + "</span>" +
        '<span class="cname">' + w.name + "<small>" + w.load + " &middot; " + w.weight + " ton</small></span>" +
        '<button class="remove-btn" type="button" data-remove-index="' + i + '" aria-label="Lepas ' + w.name + '">' + ICON.x + "</button></div>";
    }).join("") + "</div>";
  }
  panel.innerHTML = "<h2>Pilih gerbong</h2>" +
    '<p class="panel-sub">' + e.name + " &middot; " + e.sub + "</p>" + body;
  $$("[data-pick-index]", panel).forEach(function (item) {
    item.addEventListener("click", function () {
      state.pickedWagon = parseInt(item.dataset.pickIndex, 10);
      renderWagons();
    });
  });
  $$("[data-remove-index]", panel).forEach(function (b) {
    b.addEventListener("click", function (ev) {
      ev.stopPropagation();
      state.consist.splice(parseInt(b.dataset.removeIndex, 10), 1);
      state.pickedWagon = Math.min(state.pickedWagon, state.consist.length - 1);
      renderWagons();
    });
  });
}
