"use strict";
/* ================================================================
   MENGEMUDI (irisan C dan D) — keadaan perjalanan, fisika
   sederhana, kamera POV atas yang zoomnya dipegang pemain, dan
   panel kontrol seperti screenshot Drive: slider throttle
   persen di kiri, jarum dan angka km/h di tengah, lampu dan
   klakson, slider brake persen di kanan.
   Dunianya di mengemudi-dunia.js, skalanya di data/skala.js,
   sinyal per blok, garis kuning titik pas, nilai ketepatan, dan bongkar
   muat di sinyal-berhenti.js. Panel Rute Selesai irisan E di
   sini, uang XP level dan simpannya di simpan.js.
   ================================================================ */

function bukaMengemudi(rutePilihan, opsi) {
  var e = selectedEngine(), r = rutePilihan || ruteSekarang();
  if (!e || !r) return;
  opsi = opsi || {};
  var dunia = buatDuniaMengemudi(r);
  var d = buatSinyalBerhenti(dunia, keretaPenumpang(e, state.consist));
  var e2 = lokomotifKedua();
  state.mengemudi = {
    rute: r, dunia: dunia, kereta: e, keretaKedua: e2,
    /* paket standarnya penumpang saja, gerbong tertinggal tidak
       pernah ikut; Mode Bebas nyala gerbongnya beneran jalan */
    gerbong: bolehGerbong(e) ? state.consist.slice() : [],
    kecepatanMaks: kecepatanMaksRangkaian(),
    tarikFaktor: e2 ? 1.18 : 1,
    /* paket remnya lebih galak, Whoosh paling galak supaya
       180 km/jam masih bisa berhenti di garis kuning */
    remFaktor: { cepat: 1.55, mrt: 1.3, lrt: 1.3, krl: 1.2 }[e.cat] || 1,
    hadiah: null,
    /* lokomotif mulai di ujung peron, rangkaian muat di
       emplasemen stasiun awal, bukan di penahan ujung */
    posisi: 32, kecepatan: 0, throttle: 0, brake: 0,
    lampu: true, jeda: false, selesai: false, waktu: 0,
    klaksonPada: -9999, klaksonKe: 0, kameraPx: null,
    tampil: {}, pesan: null,
    /* irisan D: berhenti, sinyal blok, bongkar muat, nilainya.
       keretaLain kosong sampai multiplayer mengisinya. */
    berhenti: d.berhenti, sinyal: d.sinyal, keretaLain: [],
    bongkar: null, penandaLayar: null,
    nilaiSinyal: { total: 0, merah: 0, kuningKencang: 0 },
    lokMundur: !!opsi.lokMundur,
    beban: consistWeight(),
    rasioBeban: bolehGerbong(e) ? clamp(consistWeight() / tarikanTotal(), 0, 1) : 0,
    panjang: consistLength()
  };
  if (opsi.pesan) pesanKemudi(state.mengemudi, opsi.pesan, 3.4);
  ["#jedaModal", "#sampaiModal", "#balikModal"].forEach(function (s) {
    $(s).classList.remove("open");
  });
  $("#btnLampu").setAttribute("aria-pressed", "true");
  $("#btnLampu").classList.add("nyala");
  showScreen("mengemudi");
  sinkronPanelKemudi(true);
}
function tutupMengemudi() {
  berhentiKlakson();
  $("#jedaModal").classList.remove("open");
  $("#sampaiModal").classList.remove("open");
  $("#balikModal").classList.remove("open");
  $("#btnBongkar").classList.remove("tampil", "bar-jalan", "bisa-e");
  $("#panelKemudi").classList.remove("pintu-terbuka");
  state.mengemudi = null;
  tombolDitahan = {};
}
function keluarMengemudi() {
  tutupMengemudi();
  showScreen("rute");
  renderRute();
}

/* ---------- fisika: tarik, meluncur, rem, batas lokomotif ---------- */
function langkahFisika(m, dt) {
  var f = SKALA.fisika, vmax = m.kecepatanMaks, v = m.kecepatan;
  /* dua kepala: rasio bebannya dari tarikan gabungan dan
     tarikannya sendiri lebih galak, rangkaian berat yang sama
     beneran lebih ringan naiknya */
  var tarik = f.tarik[m.kereta.cat] * m.tarikFaktor *
    (1 - f.bebanTarik * m.rasioBeban) *
    (m.throttle / 100) * (1 - .5 * Math.pow(v / vmax, 1.5));
  var seret = v > 0 ? f.seretDasar + v * f.seretKecepatan : 0;
  var rem = f.rem * m.remFaktor * (1 - f.bebanRem * m.rasioBeban) * (m.brake / 100);
  v += (tarik - seret - rem) * dt;
  /* rem dan seretan menghentikan penuh, tidak pernah mundur.
     Di bawah 0,5 km/h dikunci 0, jadi berhenti di garis kuning
     tidak merayap nyaris diam tanpa pernah siap bongkar. */
  if (v < .5 && tarik <= seret + rem) v = 0;
  m.kecepatan = clamp(v, 0, vmax);
  m.posisi += m.kecepatan / 3.6 * dt;
  var penahan = m.dunia.jalur.total + SKALA.relDepan - 2.5 - m.kereta.length / 2;
  if (m.posisi >= penahan) { m.posisi = penahan; m.kecepatan = 0; }
}

function updateMengemudi(dt) {
  var m = state.mengemudi;
  if (!m || m.jeda || m.selesai) return;
  m.waktu += dt;
  /* selama bar pintu jalan kereta tidak bisa jalan: gas dikunci
     nol dan kereta berhenti di peron. Bar habis pintunya tutup
     sendiri di updateSinyalBerhenti, bingkai berikutnya gasnya
     bebas lagi. */
  if (m.bongkar) {
    m.throttle = 0; m.kecepatan = 0;
    updateSinyalBerhenti(m, m.posisi, dt);
    return;
  }
  if (tombolDitahan.naik) m.throttle = clamp(m.throttle + 65 * dt, 0, 100);
  if (tombolDitahan.turun) m.throttle = clamp(m.throttle - 65 * dt, 0, 100);
  var posisiSebelum = m.posisi;
  langkahFisika(m, dt);
  /* sinyal yang dilewati, berhenti yang terlewat, pesan layar */
  updateSinyalBerhenti(m, posisiSebelum, dt);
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
  /* ketepatan rata-rata semua berhenti, yang terlewat nol */
  var ketepatan = Math.round(m.berhenti.reduce(function (a, b) {
    return a + (b.nilai || 0);
  }, 0) / m.berhenti.length);
  var bonus = bonusSinyal(m), n = m.nilaiSinyal;
  /* hadiah masuk sekali saja, walau panelnya dibuka lagi dari
     dialog balik arah yang dibatalkan */
  if (!m.hadiah) {
    m.hadiah = hitungHadiahRute(r, m.berhenti, ketepatan, bonus);
    m.hadiah.level = terimaHadiah(m.hadiah);
  }
  var h = m.hadiah;
  $("#sampaiJudul").textContent = "Rute Selesai";
  $("#sampaiTeks").textContent =
    stasiunById(r.awal).name + " ke " + stasiunById(r.tujuan).name +
    " · " + formatKm(r.km) + " · " + menit + ":" + (detik < 10 ? "0" : "") + detik +
    " · " + e.name + (m.keretaKedua ? " + " + m.keretaKedua.name : "") +
    (m.gerbong.length ? " + " + m.gerbong.length + " gerbong" + (keretaPaket(e) ? " (Mode Bebas)" : "")
      : keretaPaket(e) ? " (paket penumpang)" : " tanpa gerbong");
  $("#sampaiRingkasan").innerHTML =
    '<div class="hasil-baris"><span>Berhenti selesai</span><b>' +
      h.selesai + " / " + h.total + "</b></div>" +
    '<div class="daftar-berhenti">' +
    m.berhenti.map(function (b) {
      return "<div><span>" + b.name + "</span> " +
        (b.status === "selesai"
          ? b.nilai + "%" + (b.jarakPas > 3 ? " (" + Math.round(b.jarakPas) + " m)" : " · Pas")
          : "terlewat") + "</div>";
    }).join("") + "</div>" +
    '<div class="hasil-baris"><span>Ketepatan berhenti</span><b>' + ketepatan + "%</b></div>" +
    '<div class="hasil-baris"><span>Bonus sinyal</span><b>' + bonus + "%</b></div>" +
    '<p class="hasil-catatan">' + (n.total - n.merah - n.kuningKencang) + " dari " + n.total +
      " sinyal dipatuhi" +
      (n.merah ? ", " + n.merah + " merah diterobos" : "") +
      (n.kuningKencang ? ", " + n.kuningKencang + " kuning terlalu kencang" : "") + ".</p>" +
    '<div class="hasil-total">' +
      "<div><span>Total uang</span><b>" + formatRp(h.uang) + "</b></div>" +
      "<div><span>XP</span><b>+" + h.xp.toLocaleString("id-ID") + "</b></div>" +
    "</div>" +
    (h.level.developer
      ? '<p class="hasil-catatan">Mode Developer nyala: hasil rute ini tidak masuk simpanan normal.</p>'
      : h.level.level > h.level.naikDari
        ? '<p class="naik-level">Naik ke level ' + h.level.level +
          ". Kereta, gerbong, dan tujuan baru bisa terbuka.</p>"
        : '<p class="hasil-catatan">Level ' + levelPemain() + " · " +
          kemajuan.xp.toLocaleString("id-ID") + " XP · uang " + formatRp(kemajuan.uang) + ".</p>");
  /* paket kabinnya dua ujung, tidak perlu diputar buat pulang */
  $("#btnSampaiBalik").textContent = keretaPaket(e)
    ? "Jalan pulang ke " + stasiunById(r.awal).name
    : "Putar balik & jalan pulang";
  drawRouteArt();
  $("#sampaiModal").classList.add("open");
  $("#btnSampaiLanjut").focus();
}
/* Lanjut: rute baru rangkaian yang sama, berangkat dari stasiun
   tujuan tadi. Keluar: menu utama. */
$("#btnSampaiLanjut").addEventListener("click", function () {
  var m = state.mengemudi;
  if (!m) return;
  state.rute.awal = m.rute.tujuan;
  state.rute.tujuan = null;
  state.rute.mode = "tujuan";
  tutupMengemudi();
  showScreen("rute");
  renderRute();
});
$("#btnSampaiKeluar").addEventListener("click", function () {
  tutupMengemudi();
  showScreen("menu");
});

/* ---------- balik arah lokomotif di tujuan ----------
   Seperti screenshot Drive: dialog lokomotif diputar menghadap
   depan, atau jalan mundur tanpa diputar. Sesudahnya perjalanan
   pulang rute yang sama arah lawan, rangkaian utuh. */
function jalanPulang(mundur) {
  var m = state.mengemudi;
  if (!m) return;
  var r = hitungRute(m.rute.tujuan, m.rute.awal);
  if (!r) return;
  state.rute.awal = r.awal;
  state.rute.tujuan = r.tujuan;
  state.rute.mode = "tujuan";
  $("#sampaiModal").classList.remove("open");
  $("#balikModal").classList.remove("open");
  bukaMengemudi(r, {
    lokMundur: mundur,
    pesan: keretaPaket(m.kereta) ? "Kabin dua ujung · langsung jalan pulang"
      : mundur ? "Lokomotif jalan mundur tanpa diputar"
      : "Lokomotif sudah diputar, menghadap depan"
  });
}
$("#btnSampaiBalik").addEventListener("click", function () {
  var m = state.mengemudi;
  if (!m) return;
  if (keretaPaket(m.kereta)) return jalanPulang(false);
  $("#balikTeks").textContent =
    m.kereta.name + (m.keretaKedua ? " dan " + m.keretaKedua.name : "") +
    " di " + stasiunById(m.rute.tujuan).name +
    " menghadap penahan ujung. Putar lokomotifnya supaya menghadap depan " +
    "buat jalan pulang ke " + stasiunById(m.rute.awal).name +
    ", atau jalan mundur tanpa diputar.";
  $("#sampaiModal").classList.remove("open");
  $("#balikModal").classList.add("open");
  $("#btnBalikDepan").focus();
});
$("#btnBalikDepan").addEventListener("click", function () { jalanPulang(false); });
$("#btnBalikMundur").addEventListener("click", function () { jalanPulang(true); });
$("#btnBalikBatal").addEventListener("click", function () {
  $("#balikModal").classList.remove("open");
  $("#sampaiModal").classList.add("open");
});

/* ---------- kamera POV atas: zoom dipegang pemain ----------
   Kata Agus 13 Desember 2026: standar lebih dekat dari kamera
   lama, kereta tokoh utama dan detail relnya jelas; zoom roda
   mouse, cubit jari, dan tombol tambah kurang; batas dekat
   kereta memenuhi layar, batas jauh stasiun dan tikungan depan
   kelihatan; zoom terakhir diingat antar perjalanan; tanpa
   zoom otomatis ikut kecepatan, kamera tidak bergerak sendiri
   pas ngerem mau berhenti pas. Zoom disimpan sebagai piksel
   per meter di layar acuan, layar kecil menyesuaikan. */
var ZOOM_STANDAR = 11.5, ZOOM_JAUH = 3;
function zoomDekatMaks(m) {
  /* rangkaian pendek boleh lebih dekat, yang panjang tetap
     memenuhi layar di batasnya */
  return m ? clamp(1200 / m.panjang, 18, 34) : 34;
}
function zoomSekarang() {
  if (state.zoomMengemudi == null) state.zoomMengemudi = ZOOM_STANDAR;
  return state.zoomMengemudi;
}
var zoomSimpanTimer = 0;
function ubahZoomMengemudi(faktor) {
  state.zoomMengemudi = clamp(zoomSekarang() * faktor,
    ZOOM_JAUH, zoomDekatMaks(state.mengemudi));
  clearTimeout(zoomSimpanTimer);
  zoomSimpanTimer = setTimeout(simpanKemajuan, 250);
}
function drawMengemudi(c, w, h, time, dt) {
  var m = state.mengemudi;
  if (!m) { c.fillStyle = "#84b064"; c.fillRect(0, 0, w, h); return null; }
  var tegak = portraitLayout();
  var mau = clamp(zoomSekarang(), ZOOM_JAUH, zoomDekatMaks(m)) *
    clamp(Math.min(w / 1150, h / 560), .62, 1.08);
  m.kameraPx = m.kameraPx == null || reducedMotion
    ? mau : lerp(m.kameraPx, mau, clamp(dt * 8, 0, 1));
  /* titik pandang sedikit di depan lokomotif supaya rel di
     depannya kelihatan; makin dekat zoomnya makin kecil
     gesernya, kereta tidak pernah terdorong ke tepi layar.
     Yang bergeser cuma titik pandang, zoomnya tetap pilihan
     pemain dan tidak ikut kecepatan. */
  var fokus = titikJalur(m.dunia.jalur,
    m.posisi - m.panjang * .14 +
    Math.min(4 + m.kecepatan * .16, 160 / m.kameraPx));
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
  /* penanda berhenti berikutnya dan jarak ke titik pasnya */
  var berikut = berhentiBerikut(m) || m.berhenti[m.berhenti.length - 1];
  var jarak = Math.round(berikut.sPas - m.posisi);
  var kunci = berikut.id + ":" + jarak + ":" + berikut.status;
  if (paksa || t.target !== kunci) {
    t.target = kunci;
    $("#targetNama").textContent = berikut.name;
    $("#targetJarak").textContent = berikut.status === "selesai" ? "selesai"
      : jarak > 0 ? jarak.toLocaleString("id-ID") + " m"
      : jarak < 0 ? "lewat " + (-jarak) + " m" : "pas";
  }
  /* pil sinyal berikutnya: aspeknya dan jaraknya, sama dengan
     sinyal di dunia, terbaca walau zoomnya dekat */
  var iSig = sinyalBerikut(m);
  var aspek = iSig < 0 ? "ujung" : aspekSinyal(m, iSig);
  var jarakSig = iSig < 0 ? 0
    : Math.max(0, Math.round(m.sinyal[iSig].s - ujungKereta(m, m.posisi).depan));
  var kunciSig = iSig + ":" + aspek + ":" + jarakSig;
  if (paksa || t.sinyal !== kunciSig) {
    t.sinyal = kunciSig;
    var pil = $("#sinyalPil");
    pil.dataset.aspek = aspek;
    $("#sinyalTeks").textContent = iSig < 0 ? "Ujung jalur"
      : { merah: "Merah", kuning: "Kuning", hijau: "Hijau" }[aspek] +
        " · " + jarakSig.toLocaleString("id-ID") + " m";
  }
  /* tulisan tengah atas dan tombol bongkar muat */
  var tulisan = tulisanKemudi(m);
  if (paksa || t.tulisan !== tulisan) {
    t.tulisan = tulisan;
    tampilTulisanStasiun(tulisan);
  }
  sinkronTombolBongkar(m, paksa);
}
/* Tombol pintu di atas panel kontrol cuma nongol kalau sudah
   berhenti di stasiun dan siap, hijau saja, atas kata Agus
   13 Desember 2026 sesudah lihat screenshotnya sendiri: pil
   gelap mendekat sekian meter ke garis kuning dihapus, selama
   mendekat, masih jalan di toleransi, atau jalan langsung
   barang, tidak ada pil itu. Hijau Buka pintu saat siap seperti
   ketuk bongkar screenshot Drive 40, bar hitung mundur berangka
   selama pintu terbuka seperti screenshot 35, bar habis
   pintunya tutup sendiri dan tombolnya hilang lagi sampai
   berhenti berikutnya siap. Petunjuk tombol dan legenda garis
   kuning tidak di layar ini lagi atas kata Agus di hari yang
   sama, tempatnya Panduan di menu utama; atribusi
   OpenStreetMap di Kredit menu utama. Keadaannya dari
   keadaanBongkar di sinyal-berhenti.js, alasannya sama dengan
   ketukan pin dan tombol E. */
function sinkronTombolBongkar(m, paksa) {
  var tombol = $("#btnBongkar"), t = m.tampil;
  $("#panelKemudi").classList.toggle("pintu-terbuka", !!m.bongkar);
  if (m.bongkar) {
    var b = m.bongkar.berhenti;
    var persen = Math.round(clamp(m.bongkar.maju / m.bongkar.durasi, 0, 1) * 100);
    var sisa = Math.max(0, Math.ceil(m.bongkar.durasi - m.bongkar.maju));
    var kunci = "pintu:" + b.id + ":" + persen + ":" + sisa;
    if (!paksa && t.bongkar === kunci) return;
    t.bongkar = kunci;
    tombol.classList.add("tampil", "bar-jalan");
    tombol.classList.remove("bisa-e");
    tombol.disabled = true;
    tombol.style.setProperty("--maju", persen);
    $("#bongkarLabel").textContent = KATA_BONGKAR[m.bongkar.jenis];
    $("#bongkarSub").textContent = b.name + " · pintu terbuka";
    $("#bongkarAngka").textContent = sisa;
    return;
  }
  var k = keadaanBongkar(m);
  var siap = k && k.keadaan === "siap";
  var kunci2 = siap ? "siap:" + k.label + ":" + k.sub : "";
  if (!paksa && t.bongkar === kunci2) return;
  t.bongkar = kunci2;
  if (!siap) {
    tombol.classList.remove("tampil", "bar-jalan", "bisa-e");
    return;
  }
  tombol.classList.add("tampil", "bisa-e");
  tombol.classList.remove("bar-jalan");
  tombol.disabled = false;
  tombol.style.setProperty("--maju", 0);
  $("#bongkarLabel").textContent = k.label;
  $("#bongkarSub").textContent = k.sub;
}
$("#btnBongkar").addEventListener("click", function () {
  if (state.mengemudi) tekanPintu(state.mengemudi);
});

/* ---------- zoom: roda mouse, cubit jari, tombol, ketuk pin ---------- */
$("#btnZoomBesar").addEventListener("click", function () { ubahZoomMengemudi(1.4); });
$("#btnZoomKecil").addEventListener("click", function () { ubahZoomMengemudi(1 / 1.4); });
(function () {
  var canvas = $("#mengemudiCanvas"), jari = {}, cubit = null, ketuk = null;
  function titik(ev) {
    var rect = canvas.getBoundingClientRect();
    return [ev.clientX - rect.left, ev.clientY - rect.top];
  }
  canvas.addEventListener("wheel", function (ev) {
    ev.preventDefault();
    /* roda dan trackpad: delta besar zoomnya lebih jauh,
       dibatasi supaya satu sentakan tidak melompat */
    ubahZoomMengemudi(Math.exp(-clamp(ev.deltaY, -240, 240) * .0016));
  }, { passive: false });
  canvas.addEventListener("pointerdown", function (ev) {
    try { canvas.setPointerCapture(ev.pointerId); } catch (err) {}
    jari[ev.pointerId] = titik(ev);
    var semua = Object.keys(jari);
    if (semua.length === 1) ketuk = { p: jari[ev.pointerId], pada: performance.now() };
    else if (semua.length === 2) {
      var a = jari[semua[0]], b = jari[semua[1]];
      cubit = Math.hypot(a[0] - b[0], a[1] - b[1]);
      ketuk = null;
    }
  });
  canvas.addEventListener("pointermove", function (ev) {
    if (!jari[ev.pointerId]) return;
    jari[ev.pointerId] = titik(ev);
    var semua = Object.keys(jari);
    if (semua.length === 2 && cubit) {
      var a = jari[semua[0]], b = jari[semua[1]];
      var jarak = Math.hypot(a[0] - b[0], a[1] - b[1]);
      if (cubit > 8 && jarak > 8) ubahZoomMengemudi(jarak / cubit);
      cubit = jarak;
    }
  });
  function lepas(ev) {
    var p = jari[ev.pointerId];
    var m = state.mengemudi;
    /* ketukan pendek di penanda berhenti sama seperti pilnya
       dan tombol E: buka pintu sekali, bar habis tutup sendiri.
       Pin kuning yang belum siap menampilkan alasannya. */
    if (ketuk && p && Object.keys(jari).length === 1 && m && m.penandaLayar &&
        performance.now() - ketuk.pada < 500 &&
        Math.hypot(p[0] - ketuk.p[0], p[1] - ketuk.p[1]) < 9 &&
        Math.hypot(p[0] - m.penandaLayar.x, p[1] - m.penandaLayar.y) < 52) {
      tekanPintu(m);
      sinkronPanelKemudi(false);
    }
    delete jari[ev.pointerId];
    if (Object.keys(jari).length < 2) cubit = null;
    if (!Object.keys(jari).length) ketuk = null;
  }
  canvas.addEventListener("pointerup", lepas);
  canvas.addEventListener("pointercancel", function (ev) {
    delete jari[ev.pointerId]; cubit = null; ketuk = null;
  });
})();
function gambarJarum(m) {
  var canvas = $("#jarumCanvas"), c = canvas.getContext("2d");
  var w = canvas.width, h = canvas.height;
  c.clearRect(0, 0, w, h);
  var vmax = m.kecepatanMaks;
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

/* gas dicoba waktu bar pintu masih jalan: tidak jalan,
   alasannya ditampilkan, bukan diam saja */
function pesanGasTerkunci(m) {
  pesanKemudi(m, "Gas terkunci · pintu terbuka, " +
    Math.ceil(m.bongkar.durasi - m.bongkar.maju) + " detik lagi", 2.6);
  sinkronPanelKemudi(false);
}

/* slider tegak yang bisa diseret mouse dan jari, dan digeser
   panah kalau sedang terfokus */
function pasangTuas(el, kunci) {
  function dariKejadian(ev) {
    var m = state.mengemudi;
    if (!m || m.selesai) return;
    if (kunci === "throttle" && m.bongkar) { pesanGasTerkunci(m); return; }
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
    if (kunci === "throttle" && m.bongkar &&
        (ev.key === "ArrowUp" || ev.key === "ArrowRight" || ev.key === "End")) {
      ev.preventDefault(); ev.stopPropagation(); pesanGasTerkunci(m); return;
    }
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
/* lampu lokomotif: tombol panel dan keyboard L satu gerakan */
function alihLampu(m) {
  m.lampu = !m.lampu;
  $("#btnLampu").classList.toggle("nyala", m.lampu);
  $("#btnLampu").setAttribute("aria-pressed", m.lampu);
}
$("#btnLampu").addEventListener("click", function () {
  if (state.mengemudi) alihLampu(state.mengemudi);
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

var tombolDitahan = {};
document.addEventListener("keydown", function (ev) {
  var m = state.mengemudi;
  if (state.screen !== "mengemudi" || !m) return;
  var k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (k === "w" || k === "ArrowUp") {
    ev.preventDefault();
    /* bar pintu jalan gasnya terkunci, W tidak menggerakkan apa pun */
    if (m.bongkar) { if (!ev.repeat) pesanGasTerkunci(m); }
    else tombolDitahan.naik = true;
  }
  else if (k === "e") {
    /* E pintu cukup sekali: buka waktu berhenti siap, bar habis
       pintunya tutup sendiri */
    if (ev.repeat || m.jeda || m.selesai) return;
    tekanPintu(m);
    sinkronPanelKemudi(false);
  }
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
  else if (k === "l") {
    /* L lampu lokomotif nyala mati, sama dengan tombol panel */
    if (!ev.repeat && !m.jeda && !m.selesai) alihLampu(m);
  }
  else if (k === "Escape") { if (m.jeda) tutupJeda(); else bukaJeda(); }
});
document.addEventListener("keyup", function (ev) {
  var k = ev.key.length === 1 ? ev.key.toLowerCase() : ev.key;
  if (k === "w" || k === "ArrowUp") tombolDitahan.naik = false;
  if (k === "s" || k === "ArrowDown") tombolDitahan.turun = false;
  if (k === "h") berhentiKlakson();
});
window.addEventListener("blur", function () { tombolDitahan = {}; berhentiKlakson(); });
