"use strict";
/* ================================================================
   KERETA ACAK (irisan A) — panel dadu di layar gerbong,
   mengikuti screenshot referensi di Drive: kategori muatan
   dipilih dulu, gerbong khusus, gaya, Acak Lagi, Done, X.
   Rangkaiannya selalu satu kategori dan tidak pernah lewat
   batas jumlah gerbong maupun daya tarik lokomotif terpilih,
   tarikan gabungan kalau dua kepala. Sejak irisan E cuma
   gerbong yang sudah dibeli yang ikut diacak; kategori yang
   belum punya gerbong sama sekali pilnya mati.
   ================================================================ */
var GAYA_ACAK = [
  { id: "seragam", label: "Seragam" },
  { id: "campur", label: "Campur" },
  { id: "bahan", label: "Bahan sama" },
  { id: "berblok", label: "Berblok" },
  { id: "corak", label: "Corak sama" }
];
var acak = {
  cat: null,          /* id kategori muatan terpilih */
  gaya: "campur",
  khusus: false,      /* tambah satu gerbong khusus */
  sebelum: null       /* rangkaian sebelum panel dibuka, buat X */
};

function acakPilih(list) { return list[Math.floor(Math.random() * list.length)]; }
function acakAcakUrutan(list) {
  var a = list.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
/* Kelompok gerbong yang nilainya sama pada satu kolom data asli:
   "type" buat Bahan sama (jenis bodi gerbongnya: tangki, boks,
   bak terbuka, dan seterusnya), "body" buat Corak sama (warna
   bodinya persis sama). Tidak ada data karangan; kalau di satu
   kategori semua gerbongnya sejenis atau secorak, hasilnya ya
   memang seperti Campur di kategori itu. */
function acakKelompok(wagons, kolom) {
  var contoh = acakPilih(wagons);
  return wagons.filter(function (w) { return w[kolom] === contoh[kolom]; });
}
/* Gerbong khusus yang masuk akal buat kategorinya: rangkaian
   penumpang dapat kereta pembangkit atau gerbong bagasi,
   rangkaian barang dapat kereta kru atau gerbong derek. */
function gerbongMilikKategori(cat) { return cat.wagons.filter(punyaGerbong); }
function acakGerbongKhusus(catId) {
  var calon = catId === "penumpang" ? ["s3", "g4"].map(function (id) { return ALL_WAGONS[id]; })
    : catId === "khusus" ? WAGON_CATS.filter(function (c) { return c.id === "khusus"; })[0].wagons
    : ["s2", "s1"].map(function (id) { return ALL_WAGONS[id]; });
  calon = calon.filter(punyaGerbong);
  return calon.length ? acakPilih(calon) : null;
}

/* Urutan gerbong kategori sebanyak "jumlah" menurut gaya terpilih */
function acakUrutanGaya(wagons, jumlah) {
  var i, hasil = [];
  if (acak.gaya === "berblok") {
    /* gerbong sejenis berkelompok berurutan: dua sampai tiga blok */
    var model = acakAcakUrutan(wagons);
    var blok = Math.min(jumlah, model.length, 2 + Math.floor(Math.random() * 2));
    var sisa = jumlah;
    for (i = 0; i < blok; i++) {
      var ambil = i === blok - 1 ? sisa
        : 1 + Math.floor(Math.random() * (sisa - (blok - i - 1)));
      for (var k = 0; k < ambil; k++) hasil.push(model[i]);
      sisa -= ambil;
    }
    return hasil;
  }
  var kolam = wagons;
  if (acak.gaya === "seragam") kolam = [acakPilih(wagons)];
  else if (acak.gaya === "bahan") kolam = acakKelompok(wagons, "type");
  else if (acak.gaya === "corak") kolam = acakKelompok(wagons, "body");
  for (i = 0; i < jumlah; i++) hasil.push(acakPilih(kolam));
  return hasil;
}

/* Susun satu rangkaian utuh dari kategori terpilih, ganti yang sekarang */
function susunAcak() {
  var e = selectedEngine();
  if (!e) return;
  var cat = WAGON_CATS.filter(function (c) { return c.id === acak.cat; })[0] || WAGON_CATS[0];
  var milik = gerbongMilikKategori(cat);
  if (!milik.length || !bolehGerbong(e)) return;
  var maks = gerbongMaksTotal(), tarik = tarikanTotal();
  /* jumlah acak tapi masuk akal: condong penuh, paling sedikit dua */
  var jumlah = maks - Math.floor(Math.pow(Math.random(), 1.6) * (maks - 1));
  jumlah = clamp(jumlah, Math.min(2, maks), maks);

  var khusus = acak.khusus && jumlah >= 2 ? acakGerbongKhusus(cat.id) : null;
  var gerbong = acakUrutanGaya(milik, jumlah - (khusus ? 1 : 0));

  function berat() {
    return gerbong.reduce(function (a, w) { return a + w.weight; }, khusus ? khusus.weight : 0);
  }
  /* tidak pernah lewat daya tarik: pangkas dari belakang,
     gerbong khusus dilepas paling akhir kalau memang tidak muat */
  while (gerbong.length > 1 && berat() > tarik) gerbong.pop();
  if (khusus && berat() > tarik) khusus = null;

  state.consist = gerbong.map(function (w) { return w.id; });
  if (khusus) state.consist.push(khusus.id);
  state.pickedWagon = -1;
  state.lastAddedAt = performance.now();
  /* tab dan kartu di bawah ikut pindah ke kategori terpilih */
  state.wagonCat = WAGON_CATS.indexOf(cat);
  state.query.wagon = ""; state.favOnly.wagon = false;
  $("#searchWagon").value = ""; $("#searchBarWagon").classList.remove("open");
  $("#wagonDock").scrollLeft = 0;
  renderWagons();
}

/* ---------- panel ---------- */
var CENTANG = '<svg class="centang" width="15" height="12" viewBox="0 0 15 12" fill="none" aria-hidden="true"><path d="M1.5 6.5 5.5 10.5 13.5 1.5" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function pilAcak(label, attrs) {
  return '<button class="pil-acak" type="button" ' + attrs + ">" + CENTANG + "<span>" + label + "</span></button>";
}
$("#acakKategori").innerHTML = WAGON_CATS.map(function (cat) {
  return pilAcak(cat.label, 'data-acak-cat="' + cat.id + '"');
}).join("");
$("#acakGaya").innerHTML = GAYA_ACAK.map(function (g) {
  return pilAcak(g.label, 'data-acak-gaya="' + g.id + '"');
}).join("");

function sinkronPanelAcak() {
  $$("[data-acak-cat]").forEach(function (b) {
    var on = b.dataset.acakCat === acak.cat;
    var cat = WAGON_CATS.filter(function (c) { return c.id === b.dataset.acakCat; })[0];
    var ada = gerbongMilikKategori(cat).length > 0;
    b.disabled = !ada;
    b.title = ada ? "" : "Belum punya gerbong " + cat.label;
    b.classList.toggle("terpilih", on && ada);
    b.setAttribute("aria-pressed", on && ada ? "true" : "false");
  });
  $$("[data-acak-gaya]").forEach(function (b) {
    var on = b.dataset.acakGaya === acak.gaya;
    b.classList.toggle("terpilih", on);
    b.setAttribute("aria-pressed", on ? "true" : "false");
  });
  var khususBtn = $("#btnAcakKhusus");
  khususBtn.classList.toggle("terpilih", acak.khusus);
  khususBtn.setAttribute("aria-pressed", acak.khusus ? "true" : "false");
}
$$("[data-acak-cat]").forEach(function (b) {
  b.addEventListener("click", function () {
    acak.cat = b.dataset.acakCat;
    sinkronPanelAcak();
    susunAcak();
  });
});
$$("[data-acak-gaya]").forEach(function (b) {
  b.addEventListener("click", function () {
    acak.gaya = b.dataset.acakGaya;
    sinkronPanelAcak();
    susunAcak();
  });
});
$("#btnAcakKhusus").addEventListener("click", function () {
  acak.khusus = !acak.khusus;
  sinkronPanelAcak();
  susunAcak();
});
$("#btnAcakLagi").addEventListener("click", susunAcak);

function bukaPanelAcak() {
  if (!selectedEngine()) return;
  acak.sebelum = {
    consist: state.consist.slice(),
    pickedWagon: state.pickedWagon,
    wagonCat: state.wagonCat
  };
  acak.cat = WAGON_CATS[state.wagonCat].id;
  /* kategori layar ini belum punya gerbong: buka di kategori
     pertama yang sudah punya, panelnya tidak kosong diam */
  if (!gerbongMilikKategori(WAGON_CATS[state.wagonCat]).length) {
    var punya = WAGON_CATS.filter(function (c) { return gerbongMilikKategori(c).length; })[0];
    if (punya) acak.cat = punya.id;
  }
  $("#panelAcak").classList.add("open");
  sinkronPanelAcak();
  /* seperti referensi: panel dibuka, rangkaian acaknya langsung jadi */
  susunAcak();
  $("#btnAcakLagi").focus();
}
function tutupPanelAcak() {
  $("#panelAcak").classList.remove("open");
  acak.sebelum = null;
}
$("#btnWagonDice").addEventListener("click", bukaPanelAcak);
$("#btnAcakDone").addEventListener("click", tutupPanelAcak);
$("#btnAcakTutup").addEventListener("click", function () {
  /* X: rangkaian balik seperti sebelum panel dibuka */
  if (acak.sebelum) {
    state.consist = acak.sebelum.consist;
    state.pickedWagon = acak.sebelum.pickedWagon;
    state.wagonCat = acak.sebelum.wagonCat;
  }
  tutupPanelAcak();
  renderWagons();
});
document.addEventListener("keydown", function (ev) {
  if (ev.key === "Escape" && $("#panelAcak").classList.contains("open")) $("#btnAcakTutup").click();
});
