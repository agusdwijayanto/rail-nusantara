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

/* ---------- pilih kereta ----------
   Tabnya Uap, Diesel, KRL, LRT, MRT, Kereta Cepat, digeser
   panah seperti kategori gerbong. Kartu yang belum dibeli tetap
   bisa dipratinjau di meja putar, tombol lanjutnya mati sampai
   dibeli. Langkah kedua itu double heading, gamepass uang asli
   keputusan Agus 14 Desember 2026: tampil terkunci bertanda
   Gamepass, tanpa tombol beli Rupiah, level berapa pun tetap
   terkunci. Mode Developer nyala baru bisa pilih kepala kedua
   uap atau diesel. Kereta paket tidak pakai kepala kedua. */
var IKON_GEMBOK_KARTU = '<svg width="11" height="13" viewBox="0 0 13 15" fill="none" aria-hidden="true"><rect x="1" y="6" width="11" height="8" rx="2.4" fill="currentColor"/><path d="M3.5 6V4.6a3 3 0 0 1 6 0V6" stroke="currentColor" stroke-width="2"/></svg>';
function kategoriKeretaTampil() {
  return state.langkahKereta === "kedua" ? ["uap", "diesel"] : URUTAN_KATEGORI_KERETA;
}
function setEngineCat(cat) {
  state.engineCat = cat;
  state.query.engine = ""; $("#searchEngine").value = "";
  $("#searchBarEngine").classList.remove("open");
  $("#engineDock").scrollLeft = 0;
  renderEngines();
}
function stepEngineCat(d) {
  var cats = kategoriKeretaTampil();
  var i = cats.indexOf(state.engineCat);
  setEngineCat(cats[(i < 0 ? 0 : i + d + cats.length) % cats.length]);
}
function renderEngineTabs() {
  var cats = kategoriKeretaTampil();
  if (cats.indexOf(state.engineCat) < 0) state.engineCat = "diesel";
  var n = cats.length, idx = cats.indexOf(state.engineCat);
  var prev = cats[(idx - 1 + n) % n], next = cats[(idx + 1) % n];
  /* langkah kereta kedua kategorinya cuma uap dan diesel,
     tetangganya jangan tampil dua kali */
  $("#engineTabs").innerHTML =
    '<button class="nav-arrow" type="button" id="engineCatPrev" aria-label="Kategori kereta sebelumnya, ' + ENGINE_CATS[prev] + '">' + ICON.left + "</button>" +
    (n > 2 ? '<button class="tab neighbor" type="button" data-engine-cat="' + prev + '">' + ENGINE_CATS[prev] + "</button>" : "") +
    '<button class="tab active" type="button" role="tab" aria-selected="true">' + ENGINE_CATS[state.engineCat] + "</button>" +
    '<button class="tab neighbor" type="button" data-engine-cat="' + next + '">' + ENGINE_CATS[next] + "</button>" +
    '<button class="nav-arrow" type="button" id="engineCatNext" aria-label="Kategori kereta berikutnya, ' + ENGINE_CATS[next] + '">' + ICON.right + "</button>";
  $("#engineCatPrev").addEventListener("click", function () { stepEngineCat(-1); });
  $("#engineCatNext").addEventListener("click", function () { stepEngineCat(1); });
  $$("[data-engine-cat]").forEach(function (b) {
    b.addEventListener("click", function () { setEngineCat(b.dataset.engineCat); });
  });
}
function renderLangkahKereta() {
  var e = selectedEngine(), e2 = lokomotifKedua();
  var kedua = state.langkahKereta === "kedua";
  $("#langkahKereta").innerHTML =
    '<button class="step' + (kedua ? "" : " active") + '" type="button" id="langkahUtama">Pilih kereta</button>' +
    '<button class="step' + (kedua ? " active" : "") +
      (punyaDoubleHeading() ? "" : " locked") + '" type="button" id="langkahKedua" aria-label="Kereta kedua, double heading' +
      (punyaDoubleHeading() ? "" : ", terkunci, gamepass") + '">' +
      (punyaDoubleHeading() ? "" : IKON_GEMBOK_KARTU) +
      '<span class="lock-label">Kereta kedua' +
      (e2 ? ' <span class="lock-word">' + e2.name + "</span>"
          : punyaDoubleHeading() ? "" : ' <span class="lock-word gamepass-kata">Gamepass</span>') +
      "</span></button>";
  $("#langkahUtama").addEventListener("click", function () {
    state.langkahKereta = "utama"; renderEngines();
  });
  $("#langkahKedua").addEventListener("click", function () {
    state.langkahKereta = "kedua";
    if (kategoriKeretaTampil().indexOf(state.engineCat) < 0) state.engineCat = "diesel";
    renderEngines();
  });
}
/* lencana harga atau kunci level di kartu yang belum dimiliki */
function lencanaBeli(harga, level, punya) {
  if (punya) return "";
  return '<span class="harga-pil' + (terkunciLevel(level) ? " terkunci" : "") + '">' +
    (terkunciLevel(level) ? IKON_GEMBOK_KARTU + " Lvl " + level : formatRpSingkat(harga)) + "</span>";
}
/* tombol beli di panel, alasannya ditulis kalau belum bisa */
function tombolBeliPanel(id, harga, level, label) {
  var kunci = terkunciLevel(level), kurang = kemajuan.uang < harga;
  return '<div class="beli-panel">' +
    '<button class="beli-btn" type="button" id="' + id + '"' +
      (kunci || kurang ? " disabled" : "") + ">" + label + " " + formatRp(harga) + "</button>" +
    '<p class="beli-alasan">' +
      (kunci ? "Terbuka di level " + level + ". Levelmu " + levelPemain() + "."
        : kurang ? "Uangmu " + formatRp(kemajuan.uang) + ", kurang " + formatRp(harga - kemajuan.uang) + "."
        : "Uangmu " + formatRp(kemajuan.uang) + ".") + "</p></div>";
}
function renderEngines() {
  renderEngineTabs();
  renderLangkahKereta();
  var kedua = state.langkahKereta === "kedua";
  var kolam = kedua ? ENGINES.filter(lokomotifPenarik) : ENGINES;
  var list = (state.query.engine ? kolam
      : kolam.filter(function (e) { return e.cat === state.engineCat; }))
    .filter(function (e) {
      return matchesQuery(e.name + " " + e.sub + " " + ENGINE_CATS[e.cat], state.query.engine) &&
        (!state.favOnly.engine || state.favEngines[e.id]);
    });
  var terpilih = kedua ? (state.keduaPilihanId || state.engine2Id) : state.engineId;
  $("#engineCards").innerHTML = list.length ? list.map(function (e) {
    var fav = !!state.favEngines[e.id];
    var second = keretaPaket(e)
      ? "<b>" + e.kapasitas + "</b> penumpang &middot; paket"
      : "<b>" + e.pull + "</b> ton";
    return '<article class="card' + (terpilih === e.id ? " selected" : "") +
      (punyaLokomotif(e) ? "" : " belum-punya") + '">' +
      '<span class="check-badge">' + ICON.check + '</span>' +
      lencanaBeli(e.harga, e.level, punyaLokomotif(e)) +
      '<button class="card-main" type="button" data-engine="' + e.id + '" aria-pressed="' + (terpilih === e.id) + '" aria-label="Pilih ' + e.name +
        (punyaLokomotif(e) ? "" : terkunciLevel(e.level) ? ", terkunci sampai level " + e.level : ", belum dibeli, " + formatRp(e.harga)) + '">' +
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
    b.addEventListener("click", function () {
      if (state.langkahKereta === "kedua") pilihKedua(b.dataset.engine);
      else selectEngine(b.dataset.engine);
    });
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
    /* paket standarnya penumpang saja: gerbong dan kepala
       kedua dilepas, Whoosh tidak bawa hasil ternak. Mode Bebas
       nyala gerbongnya tetap dan dipangkas ke tarikan paketnya.
       Kepala kedua tetap cuma uap dan diesel. */
    if (keretaPaket(selectedEngine())) { state.engine2Id = null; state.keduaPilihanId = null; }
    pangkasRangkaian();
  }
  renderEngines();
}
function pilihKedua(id) {
  var e2 = engineById(id);
  state.keduaPilihanId = id;
  /* kepala kedua langsung terpasang cuma kalau gamepassnya
     terbuka, sekarang berarti Mode Developer nyala, dan
     lokomotifnya dimiliki dan kepala utamanya penarik. Normal
     kartu di sini cuma pratinjau, tidak pernah terpasang. */
  if (punyaDoubleHeading() && lokomotifPenarik(selectedEngine()) &&
      punyaLokomotif(selectedEngine()) && punyaLokomotif(e2))
    state.engine2Id = id;
  renderEngines();
}
function statistikKereta(e) {
  if (keretaPaket(e)) return '<div class="stat-rows">' +
    statRow("Kecepatan", e.speed + " km/jam", e.speed / 180 * 100) +
    (modeBebas()
      ? statRow("Daya tarik bebas", e.pull + " ton", e.pull / 430 * 100, "amber")
      : statRow("Penumpang", e.kapasitas + " orang", e.kapasitas / 300 * 100, "green")) +
    "</div>";
  return '<div class="stat-rows">' +
    statRow("Kecepatan", e.speed + " km/jam", e.speed / 180 * 100) +
    statRow("Daya tarik", e.pull + " ton", e.pull / 430 * 100, "amber") +
    statRow("Gerbong maks", e.maxWagons + " gerbong", e.maxWagons / 6 * 100, "green") +
    "</div>";
}
function renderEnginePanel() {
  var e = selectedEngine(), panel = $("#enginePanel");
  /* Tombol hijau besar itu juga tombol belinya, jadi di HP
     miring yang panelnya pendek beli tetap kelihatan. Paket
     standarnya langsung Rute; Mode Bebas nyala layar gerbong
     terbuka buat paket juga. */
  if (e && !punyaLokomotif(e) && state.langkahKereta !== "kedua") {
    $("#btnToWagonsLabel").textContent = terkunciLevel(e.level)
      ? "Lvl " + e.level + " · " + formatRpSingkat(e.harga)
      : "Beli " + formatRpSingkat(e.harga);
    $("#btnToWagons").disabled = terkunciLevel(e.level) || kemajuan.uang < e.harga;
  } else {
    $("#btnToWagonsLabel").textContent =
      keretaPaket(e) && !modeBebas() ? "Rute" : "Gerbong";
    $("#btnToWagons").disabled = !e || !punyaLokomotif(e);
  }
  if (state.langkahKereta === "kedua") return renderPanelKedua(panel);
  if (!e) {
    var m = majuLevel();
    panel.innerHTML = "<h2>Pilih kereta</h2>" +
      '<p class="empty-text">Meja putarnya masih kosong. Ketuk salah satu kartu di bawah, keretanya akan masuk ke depo.</p>' +
      '<p class="empty-text">Tab di atas mengganti jenisnya: uap, diesel, KRL, LRT, MRT, kereta cepat. KRL sampai Whoosh itu paket penumpang, langsung rute.</p>' +
      (modeDeveloper()
        ? '<p class="empty-text">Mode Developer nyala: level max, semua kereta, gerbong, tujuan, dan double heading terbuka. Simpanan normal tidak berubah.</p>'
        : '<p class="empty-text">Level ' + m.level + " &middot; " + kemajuan.xp.toLocaleString("id-ID") +
          " XP, " + m.sisa.toLocaleString("id-ID") + " XP lagi ke level " + (m.level + 1) + ".</p>");
    return;
  }
  var e2 = lokomotifKedua();
  panel.innerHTML =
    '<span class="type-chip">' + ENGINE_CATS[e.cat] + (keretaPaket(e) ? " &middot; paket" : "") + "</span>" +
    "<h2>" + e.name + "</h2>" +
    '<p class="panel-sub">' + e.sub + "</p>" +
    '<p class="desc">' + e.desc + "</p>" +
    (keretaPaket(e)
      ? '<p class="paket-catatan">' + (modeBebas()
          ? "Mode Bebas nyala: boleh bawa gerbong apa saja."
          : "Paket penumpang, tanpa gerbong. Nyalakan Mode Bebas di layar ini.") + "</p>"
      : e2 ? '<p class="paket-catatan">Double heading dengan ' + e2.name + ": tarikan gabungan " +
          tarikanTotal() + " ton, maks " + gerbongMaksTotal() + " gerbong.</p>" : "") +
    statistikKereta(e) +
    (punyaLokomotif(e) ? "" : '<p class="beli-alasan">' +
      (terkunciLevel(e.level)
        ? "Terbuka di level " + e.level + ". Levelmu " + levelPemain() + ". Harga " + formatRp(e.harga) + "."
        : kemajuan.uang < e.harga
          ? "Harga " + formatRp(e.harga) + ", uangmu " + formatRp(kemajuan.uang) + "."
          : "Harga " + formatRp(e.harga) + ". Tombol hijau buat beli.") + "</p>");
}
/* langkah kereta kedua: terkunci gamepass, developer baru kepala keduanya */
function renderPanelKedua(panel) {
  var e = selectedEngine(), e2 = lokomotifKedua();
  var pilihan = state.keduaPilihanId ? engineById(state.keduaPilihanId) : e2;
  var kepala = "<h2>Kereta kedua</h2>" +
    '<p class="panel-sub">Double heading, dua lokomotif di depan</p>';
  /* terkunci ditampilkan duluan, sebelum urusan kepala utama,
     jadi tandanya selalu kelihatan: gembok, pil Gamepass, tanpa
     harga Rupiah dan tanpa tombol beli apa pun */
  if (!punyaDoubleHeading()) {
    panel.innerHTML = kepala +
      '<p class="gamepass-pil">' + IKON_GEMBOK_KARTU + ' Gamepass &middot; terkunci</p>' +
      '<p class="desc">Dua lokomotif berurutan di depan, tarikannya gabungan dan gerbongnya boleh ' +
      DOUBLE_HEADING.gerbongTambahan + ' lebih banyak, jadi rangkaian berat tetap ringan. Cuma uap dan diesel, kereta paket tidak pakai kepala kedua.</p>' +
      (e && lokomotifPenarik(e) && pilihan ? '<p class="paket-catatan">Contoh kepala kedua: ' + pilihan.name + ", tarikan gabungan " +
        (e.pull + pilihan.pull) + " ton.</p>" : "") +
      '<p class="gamepass-catatan">Tidak bisa dibeli pakai uang dalam game dan tidak terbuka dari level. Pembayaran uang asli nanti di Google Play, jalurnya belum ada.</p>';
    return;
  }
  if (!e || !lokomotifPenarik(e)) {
    panel.innerHTML = kepala +
      '<p class="empty-text">' + (keretaPaket(e)
        ? e.name + " itu kereta paket, tidak pakai kepala kedua dan tidak bawa gerbong. Pilih lokomotif uap atau diesel dulu di langkah Pilih kereta."
        : "Pilih lokomotif uap atau diesel dulu di langkah Pilih kereta.") + "</p>";
    return;
  }
  if (!punyaLokomotif(e)) {
    panel.innerHTML = kepala +
      '<p class="empty-text">' + e.name + " belum kamu beli. Beli kepala utamanya dulu di langkah Pilih kereta.</p>";
    return;
  }
  panel.innerHTML = kepala +
    '<p class="desc">Ketuk lokomotif uap atau diesel yang sudah kamu punya buat jadi kepala kedua ' + e.name +
    ". Model yang sama boleh. Kecepatan rangkaian ikut kepala yang lebih lambat.</p>" +
    (e2 ? '<p class="paket-catatan">' + e.name + " + " + e2.name + ": tarikan gabungan " + tarikanTotal() +
        " ton, maks " + gerbongMaksTotal() + " gerbong, maks " + kecepatanMaksRangkaian() + " km/jam.</p>"
      : '<p class="paket-catatan">Belum ada kepala kedua.</p>') +
    (pilihan && !punyaLokomotif(pilihan)
      ? '<p class="empty-text">' + pilihan.name + " belum kamu punya.</p>" +
        tombolBeliPanel("btnBeliKedua", pilihan.harga, pilihan.level, "Beli " + pilihan.name)
      : "") +
    (e2 ? '<button class="lepas-kedua" type="button" id="btnLepasKedua">Lepas kepala kedua</button>' : "");
  var beliBtn = $("#btnBeliKedua");
  if (beliBtn) beliBtn.addEventListener("click", function () {
    if (beliLokomotif(pilihan)) { state.engine2Id = pilihan.id; renderEngines(); }
  });
  var lepas = $("#btnLepasKedua");
  if (lepas) lepas.addEventListener("click", function () {
    state.engine2Id = null; state.keduaPilihanId = null;
    pangkasRangkaian();
    renderEngines();
  });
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
    /* belum dibeli: tombol belinya yang tampil, dengan alasan
       kalau level atau uangnya belum cukup. Dibeli sekali per
       model, sesudah itu Tambah seperti biasa. */
    var kontrol;
    if (!punyaGerbong(w)) {
      var kunci = terkunciLevel(w.level), kurang = kemajuan.uang < w.harga;
      kontrol = '<div class="wagon-controls">' +
        '<span class="beli-catatan">' + (kunci ? "Level " + w.level : kurang ? "Uang kurang" : "") + "</span>" +
        '<button class="add-btn beli-kartu" type="button" data-beli-wagon="' + w.id + '"' +
          (kunci || kurang ? " disabled" : "") +
          ' aria-label="Beli ' + w.name + " " + formatRp(w.harga) +
          (kunci ? ", terkunci sampai level " + w.level : kurang ? ", uang belum cukup" : "") + '">' +
          (kunci ? IKON_GEMBOK_KARTU + " " : "Beli ") + formatRpSingkat(w.harga) + "</button></div>";
    } else {
      kontrol = '<div class="wagon-controls">' +
          '<button class="minus-btn" type="button" data-remove-wagon="' + w.id + '"' + (count ? "" : " disabled") +
            ' aria-label="Kurangi ' + w.name + '">' + ICON.minus + "</button>" +
          '<span class="count-pill' + (count ? " has" : "") + '" aria-label="' + count + ' terpasang">' + count + "</span>" +
          '<button class="add-btn" type="button" data-add-wagon="' + w.id + '"' + (canAdd(w) ? "" : " disabled") +
            ' aria-label="Tambah ' + w.name + ' ke rangkaian">' + ICON.plus + "Tambah</button>" +
        "</div>";
    }
    return '<article class="card' + (punyaGerbong(w) ? "" : " belum-punya") + '">' +
      '<div class="wagon-body">' +
        '<canvas class="thumb" width="520" height="150" data-thumb-wagon="' + w.id + '" aria-hidden="true"></canvas>' +
        '<div class="card-name">' + w.name + "</div>" +
        '<div class="card-stats">' + w.load + ' &nbsp;&middot;&nbsp; <b>' + w.weight + "</b> ton</div>" +
        kontrol +
      "</div>" +
      '<button class="star-btn wagon-star' + (fav ? " on" : "") + '" type="button" data-fav-wagon="' + w.id + '" aria-pressed="' + fav + '" aria-label="Favoritkan ' + w.name + '">' + ICON.star(fav) + "</button>" +
    "</article>";
  }).join("") : emptyCards(state.query.wagon ? "Tidak ada gerbong yang cocok." : "Belum ada gerbong favorit di kategori ini. Ketuk bintang di kartu.", "wagon");
  $$("[data-beli-wagon]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (beliGerbong(ALL_WAGONS[b.dataset.beliWagon])) renderWagons();
    });
  });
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
  var tarik = tarikanTotal(), maks = gerbongMaksTotal(), e2 = lokomotifKedua();
  var note = "";
  if (count >= maks) note = "Batas " + maks + " gerbong tercapai untuk " + e.name + (e2 ? " + " + e2.name : "") + ".";
  else if (weight + 18 > tarik) note = "Beratnya sudah dekat batas tarik " + tarik + " ton.";
  $("#wagonStats").innerHTML =
    '<div class="stat-rows">' +
      statRow("Panjang", len.toFixed(1).replace(".", ",") + " m", len / 170 * 100) +
      statRow("Berat", weight + " / " + tarik + " t", weight / tarik * 100, weight / tarik > .88 ? "full" : "amber") +
      statRow("Gerbong", count + " / " + maks, count / maks * 100, count >= maks ? "full" : "green") +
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
    '<p class="panel-sub">' + e.name + (lokomotifKedua() ? " + " + lokomotifKedua().name : "") +
    " &middot; " + e.sub + "</p>" + body;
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
