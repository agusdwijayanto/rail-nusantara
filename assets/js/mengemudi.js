"use strict";
/* ================================================================
   MENGEMUDI (irisan C) — keadaan perjalanan, fisika sederhana,
   dan panel kontrol seperti screenshot Drive: slider throttle
   persen di kiri, jarum dan angka km/h di tengah, lampu dan
   klakson, slider brake persen di kanan.
   Dunianya di mengemudi-dunia.js, skalanya di data/skala.js.
   Nilai ketepatan, sinyal, bongkar muat, uang, dan XP itu
   irisan D dan E; di sini berhenti cukup terdeteksi sederhana.
   ================================================================ */

function bukaMengemudi() {
  var e = selectedEngine(), r = ruteSekarang();
  if (!e || !r) return;
  var dunia = buatDuniaMengemudi(r);
  state.mengemudi = {
    rute: r, dunia: dunia, kereta: e, gerbong: state.consist.slice(),
    /* lokomotif mulai di ujung peron, rangkaian muat di
       emplasemen stasiun awal, bukan di penahan ujung */
    posisi: 32, kecepatan: 0, throttle: 0, brake: 0,
    lampu: true, jeda: false, selesai: false, waktu: 0,
    klaksonPada: -9999, klaksonKe: 0, kameraPx: null,
    berhentiDi: r.awal, tampil: {},
    beban: consistWeight(),
    rasioBeban: e.cat === "dmu" ? 0 : clamp(consistWeight() / e.pull, 0, 1),
    panjang: consistLength()
  };
  $("#btnLampu").setAttribute("aria-pressed", "true");
  $("#btnLampu").classList.add("nyala");
  showScreen("mengemudi");
  tampilTulisanStasiun("Berhenti di " + dunia.jalur.stasiun[0].name);
  sinkronPanelKemudi(true);
}
function keluarMengemudi() {
  berhentiKlakson();
  $("#jedaModal").classList.remove("open");
  $("#sampaiModal").classList.remove("open");
  state.mengemudi = null;
  tombolDitahan = {};
  showScreen("rute");
  renderRute();
}

/* ---------- fisika: tarik, meluncur, rem, batas lokomotif ---------- */
function langkahFisika(m, dt) {
  var f = SKALA.fisika, vmax = m.kereta.speed, v = m.kecepatan;
  var tarik = f.tarik[m.kereta.cat] * (1 - f.bebanTarik * m.rasioBeban) *
    (m.throttle / 100) * (1 - .5 * Math.pow(v / vmax, 1.5));
  var seret = v > 0 ? f.seretDasar + v * f.seretKecepatan : 0;
  var rem = f.rem * (1 - f.bebanRem * m.rasioBeban) * (m.brake / 100);
  v += (tarik - seret - rem) * dt;
  /* rem dan seretan menghentikan penuh, tidak pernah mundur */
  if (v < .12 && tarik <= seret + rem) v = 0;
  m.kecepatan = clamp(v, 0, vmax);
  m.posisi += m.kecepatan / 3.6 * dt;
  var penahan = m.dunia.jalur.total + SKALA.relDepan - 2.5 - m.kereta.length / 2;
  if (m.posisi >= penahan) { m.posisi = penahan; m.kecepatan = 0; }
}

function updateMengemudi(dt) {
  var m = state.mengemudi;
  if (!m || m.jeda || m.selesai) return;
  if (tombolDitahan.naik) m.throttle = clamp(m.throttle + 65 * dt, 0, 100);
  if (tombolDitahan.turun) m.throttle = clamp(m.throttle - 65 * dt, 0, 100);
  m.waktu += dt;
  langkahFisika(m, dt);

  /* berhenti penuh di dekat stasiun: tulis namanya; di tujuan,
     perjalanan selesai tanpa uang dan XP dulu */
  if (m.kecepatan === 0) {
    var terdekat = null;
    m.dunia.jalur.stasiun.forEach(function (st) {
      if (Math.abs(st.s - m.posisi) <= SKALA.radiusBerhenti &&
          (!terdekat || Math.abs(st.s - m.posisi) < Math.abs(terdekat.s - m.posisi)))
        terdekat = st;
    });
    if (terdekat && terdekat.id === m.rute.tujuan && m.posisi > 10) return sampaiTujuan(m);
    if (terdekat && m.berhentiDi !== terdekat.id) {
      m.berhentiDi = terdekat.id;
      tampilTulisanStasiun("Berhenti di " + terdekat.name);
    } else if (!terdekat && m.berhentiDi) {
      m.berhentiDi = null;
      tampilTulisanStasiun("");
    }
  } else if (m.berhentiDi) {
    m.berhentiDi = null;
    tampilTulisanStasiun("");
  }
}

function tampilTulisanStasiun(teks) {
  var el = $("#stasiunTulisan");
  el.textContent = teks;
  el.classList.toggle("tampil", !!teks);
}
function sampaiTujuan(m) {
  m.selesai = true;
  m.throttle = 0;
  var r = m.rute, e = m.kereta;
  var menit = Math.floor(m.waktu / 60), detik = Math.floor(m.waktu % 60);
  $("#sampaiJudul").textContent = "Sampai di " + stasiunById(r.tujuan).name;
  $("#sampaiTeks").textContent =
    stasiunById(r.awal).name + " ke " + stasiunById(r.tujuan).name + " selesai. " +
    "Rangkaian berhenti di peron tujuan.";
  $("#sampaiRingkasan").innerHTML =
    "<span>Rangkaian</span> &nbsp;" + e.name +
    (e.cat === "dmu" ? " (unit tetap)" :
      m.gerbong.length ? " + " + m.gerbong.length + " gerbong" : " tanpa gerbong") + "<br>" +
    "<span>Jarak rel</span> &nbsp;" + formatKm(r.km) + "<br>" +
    "<span>Stasiun dilewati</span> &nbsp;" +
    r.stasiun.map(function (id) { return stasiunById(id).name; }).join(", ") + "<br>" +
    "<span>Waktu mengemudi</span> &nbsp;" + menit + ":" + (detik < 10 ? "0" : "") + detik;
  drawRouteArt();
  $("#sampaiModal").classList.add("open");
  $("#btnSampaiKembali").focus();
}

/* ---------- kamera: di atas kereta, mundur sedikit saat kencang ---------- */
function drawMengemudi(c, w, h, time, dt) {
  var m = state.mengemudi;
  if (!m) { c.fillStyle = "#84b064"; c.fillRect(0, 0, w, h); return null; }
  var tegak = portraitLayout();
  var dasar = (10.5 - m.panjang * .052) *
    clamp(Math.min(w / 1150, h / 560), .62, 1.08);
  var mau = dasar * (1 - .34 * m.kecepatan / m.kereta.speed);
  m.kameraPx = m.kameraPx == null || reducedMotion
    ? mau : lerp(m.kameraPx, mau, clamp(dt * 1.7, 0, 1));
  /* titik pandang sedikit di depan lokomotif, makin jauh makin
     kencang, jadi kereta duduk di tengah agak bawah dan rel di
     depannya kelihatan */
  var fokus = titikJalur(m.dunia.jalur,
    m.posisi - m.panjang * .16 + 5 + m.kecepatan * .24);
  var kam = {
    x: fokus.x, y: fokus.y, px: m.kameraPx,
    ax: w * (tegak ? .5 : .43), ay: h * (tegak ? .44 : .53)
  };
  var asap = gambarDuniaMengemudi(c, w, h, m.dunia, kam, m, time);
  sinkronPanelKemudi(false);
  return asap;
}

/* ---------- panel: dua slider persen, jarum, angka km/h ---------- */
function sinkronPanelKemudi(paksa) {
  var m = state.mengemudi;
  if (!m) return;
  var t = m.tampil;
  [["throttle", "#tuasGas", "#gasAngka"], ["brake", "#tuasRem", "#remAngka"]]
    .forEach(function (x) {
      var nilai = Math.round(m[x[0]]);
      if (!paksa && t[x[0]] === nilai) return;
      t[x[0]] = nilai;
      var jalur = $(x[1]);
      jalur.style.setProperty("--v", nilai);
      jalur.setAttribute("aria-valuenow", nilai);
      $(x[2]).textContent = nilai + "%";
    });
  var angka = Math.round(m.kecepatan);
  if (paksa || t.angka !== angka) {
    t.angka = angka;
    $("#kecepatanAngka").textContent = angka;
  }
  if (paksa || Math.abs((t.jarum || 0) - m.kecepatan) > .08) {
    t.jarum = m.kecepatan;
    gambarJarum(m);
  }
  var berikut = m.dunia.jalur.stasiun.slice(1).filter(function (st) {
    return st.s >= m.posisi - 4;
  })[0] || m.dunia.jalur.stasiun[m.dunia.jalur.stasiun.length - 1];
  var jarak = Math.max(0, Math.round(berikut.s - m.posisi));
  var kunci = berikut.id + ":" + jarak;
  if (paksa || t.target !== kunci) {
    t.target = kunci;
    $("#targetNama").textContent = berikut.name;
    $("#targetJarak").textContent = jarak.toLocaleString("id-ID") + " m";
  }
}
function gambarJarum(m) {
  var canvas = $("#jarumCanvas"), c = canvas.getContext("2d");
  var w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h);
  var vmax = m.kereta.speed;
  var skalaMaks = Math.ceil((vmax + 10) / 20) * 20;
  /* lengkung 240 derajat muat utuh: angka 0 dan tertinggi tidak kepotong */
  var rad = Math.min(w * .44, (h - 26) / 1.5), cx = w / 2, cy = 13 + rad;
  function sudut(v) { return (150 + 240 * clamp(v, 0, skalaMaks) / skalaMaks) * Math.PI / 180; }
  /* lengkung merah lewat batas lokomotif */
  c.strokeStyle = "#e05a4a"; c.lineWidth = 7; c.lineCap = "round";
  c.beginPath(); c.arc(cx, cy, rad, sudut(vmax), sudut(skalaMaks)); c.stroke();
  for (var v = 0; v <= skalaMaks; v += 10) {
    var a = sudut(v), besar = v % 20 === 0;
    c.strokeStyle = besar ? "#ffffff" : "rgba(255,255,255,.55)";
    c.lineWidth = besar ? 5 : 3.4;
    line(c, cx + Math.cos(a) * (rad - (besar ? 15 : 10)), cy + Math.sin(a) * (rad - (besar ? 15 : 10)),
            cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
    if (besar) {
      c.fillStyle = "rgba(255,255,255,.88)";
      c.font = "800 25px 'Nunito', sans-serif";
      c.textAlign = "center"; c.textBaseline = "middle";
      c.fillText(v, cx + Math.cos(a) * (rad - 36), cy + Math.sin(a) * (rad - 36));
    }
  }
  var na = sudut(m.kecepatan);
  c.strokeStyle = "#ffffff"; c.lineWidth = 8; c.lineCap = "round";
  line(c, cx - Math.cos(na) * 22, cy - Math.sin(na) * 22,
          cx + Math.cos(na) * (rad - 8), cy + Math.sin(na) * (rad - 8));
  c.fillStyle = "#161d1a"; circ(c, cx, cy, 15); c.fill();
  c.strokeStyle = "#ffffff"; c.lineWidth = 4; circ(c, cx, cy, 15); c.stroke();
}

/* slider tegak yang bisa diseret mouse dan jari, dan digeser
   panah kalau sedang terfokus */
function pasangTuas(el, kunci) {
  function dariKejadian(ev) {
    var m = state.mengemudi;
    if (!m || m.selesai) return;
    var kotak = el.getBoundingClientRect(), tepi = 15;
    var t = 1 - (ev.clientY - kotak.top - tepi) / Math.max(1, kotak.height - tepi * 2);
    m[kunci] = clamp(Math.round(t * 100), 0, 100);
    sinkronPanelKemudi(false);
  }
  var menyeret = false;
  el.addEventListener("pointerdown", function (ev) {
    menyeret = true;
    el.setPointerCapture(ev.pointerId);
    el.classList.add("diseret");
    dariKejadian(ev);
    ev.preventDefault();
  });
  el.addEventListener("pointermove", function (ev) { if (menyeret) dariKejadian(ev); });
  function lepas() { menyeret = false; el.classList.remove("diseret"); }
  el.addEventListener("pointerup", lepas);
  el.addEventListener("pointercancel", lepas);
  el.addEventListener("keydown", function (ev) {
    var m = state.mengemudi;
    if (!m) return;
    var langkah = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[ev.key];
    if (langkah) m[kunci] = clamp(m[kunci] + langkah, 0, 100);
    else if (ev.key === "Home") m[kunci] = 0;
    else if (ev.key === "End") m[kunci] = 100;
    else return;
    ev.preventDefault();
    ev.stopPropagation();
    sinkronPanelKemudi(false);
  });
}
pasangTuas($("#tuasGas"), "throttle");
pasangTuas($("#tuasRem"), "brake");

/* ---------- klakson lokomotif dan lampu ----------
   Klakson lokomotif Indonesia: dua nada rendah bersamaan,
   berat, bukan klakson mobil. Ditahan tombolnya atau tombol H
   bunyinya memanjang selama ditahan, dilepas berhenti dengan
   ekor pendek seperti anginnya habis. Sintesis WebAudio saja:
   dua corong 185 dan 233 Hz, naik sedikit di awal saat angin
   masuk, badan rendah satu oktaf di bawahnya, saringan rendah
   supaya tidak cempreng. */
var audioKemudi = null, klaksonSimpul = null;
function mulaiKlakson() {
  var m = state.mengemudi;
  if (!m || klaksonSimpul) return;
  m.klaksonPada = performance.now();
  m.klaksonKe++;
  m.klaksonNyala = true;
  m.klaksonBunyi = false;
  $("#btnKlakson").classList.add("bunyi");
  try {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!audioKemudi) audioKemudi = new AC();
    if (audioKemudi.state === "suspended") audioKemudi.resume();
    var t = audioKemudi.currentTime;
    var saring = audioKemudi.createBiquadFilter();
    saring.type = "lowpass"; saring.frequency.value = 950; saring.Q.value = .7;
    var keras = audioKemudi.createGain();
    keras.gain.setValueAtTime(0, t);
    keras.gain.linearRampToValueAtTime(.24, t + .075);
    keras.gain.setTargetAtTime(.215, t + .075, .18);
    saring.connect(keras); keras.connect(audioKemudi.destination);
    var osilator = [];
    [[185, .62], [233.1, .55], [92.5, .38], [116.5, .26]].forEach(function (nada, i) {
      var o = audioKemudi.createOscillator();
      o.type = i < 2 ? "sawtooth" : "sine";
      /* corong angin: nada masuk sedikit rendah lalu naik penuh */
      o.frequency.setValueAtTime(nada[0] * .965, t);
      o.frequency.setTargetAtTime(nada[0], t, .035);
      var g = audioKemudi.createGain();
      g.gain.value = nada[1];
      o.connect(g); g.connect(saring);
      o.start(t);
      osilator.push(o);
    });
    klaksonSimpul = { keras: keras, osilator: osilator };
    m.klaksonBunyi = true;
  } catch (err) { klaksonSimpul = null; }
}
function berhentiKlakson() {
  var m = state.mengemudi;
  if (m) { m.klaksonNyala = false; m.klaksonBerhenti = performance.now(); }
  $("#btnKlakson").classList.remove("bunyi");
  if (!klaksonSimpul || !audioKemudi) { klaksonSimpul = null; return; }
  var simpul = klaksonSimpul;
  klaksonSimpul = null;
  var t = audioKemudi.currentTime;
  simpul.keras.gain.cancelScheduledValues(t);
  simpul.keras.gain.setValueAtTime(simpul.keras.gain.value, t);
  simpul.keras.gain.exponentialRampToValueAtTime(.001, t + .24);
  simpul.osilator.forEach(function (o) { o.stop(t + .3); });
}
var klaksonPointerPada = 0;
(function () {
  var b = $("#btnKlakson");
  b.addEventListener("pointerdown", function (ev) {
    klaksonPointerPada = performance.now();
    try { b.setPointerCapture(ev.pointerId); } catch (err) {}
    mulaiKlakson();
    ev.preventDefault();
  });
  ["pointerup", "pointercancel"].forEach(function (nama) {
    b.addEventListener(nama, function () {
      klaksonPointerPada = performance.now();
      berhentiKlakson();
    });
  });
  /* Enter atau Spasi di tombol terfokus: satu bunyi pendek */
  b.addEventListener("click", function () {
    if (performance.now() - klaksonPointerPada < 600) return;
    mulaiKlakson();
    setTimeout(berhentiKlakson, 650);
  });
})();
$("#btnLampu").addEventListener("click", function () {
  var m = state.mengemudi;
  if (!m) return;
  m.lampu = !m.lampu;
  this.classList.toggle("nyala", m.lampu);
  this.setAttribute("aria-pressed", m.lampu);
});

/* ---------- jeda, keluar, keyboard PC ---------- */
function bukaJeda() {
  var m = state.mengemudi;
  if (!m || m.selesai) return;
  m.jeda = true;
  $("#jedaTeks").textContent =
    stasiunById(m.rute.awal).name + " ke " + stasiunById(m.rute.tujuan).name +
    " · " + m.kereta.name +
    (m.gerbong.length ? " + " + m.gerbong.length + " gerbong" : "") +
    " · " + formatKm(m.rute.km);
  $("#jedaModal").classList.add("open");
  $("#btnJedaLanjut").focus();
}
function tutupJeda() {
  if (state.mengemudi) state.mengemudi.jeda = false;
  $("#jedaModal").classList.remove("open");
}
$("#btnJeda").addEventListener("click", bukaJeda);
$("#btnJedaLanjut").addEventListener("click", tutupJeda);
$("#btnJedaKeluar").addEventListener("click", keluarMengemudi);
$("#btnMengemudiKeluar").addEventListener("click", keluarMengemudi);
$("#btnSampaiKembali").addEventListener("click", keluarMengemudi);

var tombolDitahan = {};
document.addEventListener("keydown", function (ev) {
  var m = state.mengemudi;
  if (state.screen !== "mengemudi" || !m) return;
  var k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (k === "w" || k === "ArrowUp") { tombolDitahan.naik = true; ev.preventDefault(); }
  else if (k === "s" || k === "ArrowDown") { tombolDitahan.turun = true; ev.preventDefault(); }
  else if (k === " " || k === "Spacebar") {
    ev.preventDefault();
    if (ev.repeat || m.jeda || m.selesai) return;
    /* spasi: rem penuh sekalian throttle nol, spasi lagi melepas rem */
    if (m.brake >= 100) m.brake = 0;
    else { m.brake = 100; m.throttle = 0; }
    sinkronPanelKemudi(false);
  }
  else if (k === "h") { if (!ev.repeat) mulaiKlakson(); }
  else if (k === "Escape") { if (m.jeda) tutupJeda(); else bukaJeda(); }
});
document.addEventListener("keyup", function (ev) {
  var k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (k === "w" || k === "ArrowUp") tombolDitahan.naik = false;
  if (k === "s" || k === "ArrowDown") tombolDitahan.turun = false;
  if (k === "h") berhentiKlakson();
});
window.addEventListener("blur", function () { tombolDitahan = {}; berhentiKlakson(); });
