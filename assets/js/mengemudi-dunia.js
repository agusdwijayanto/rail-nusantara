"use strict";
/* ================================================================
   DUNIA MENGEMUDI (irisan C) — POV tegak dari atas.

   Jalurnya sambungan rel asli OpenStreetMap rute terpilih,
   dipadatkan menurut assets/data/skala.js (1 km asli = 90 m
   game) dan sudut-sudutnya dilengkungkan sedikit supaya kereta
   tidak patah di titik sederhanakan. Sungai, jalan besar, dan
   garis pantai yang kelihatan juga data asli yang sama dengan
   peta; yang hiasan cuma rumput, sawah, rumah atap merah, dan
   pohon Indonesia dari pemandangan.js, ditanam sekali per rute
   dengan benih tetap dan tidak pernah menimpa rel.
   Satuan kerja meter game, x ke timur, y ke selatan, s jarak
   sepanjang jalur dari titik stasiun awal.
   ================================================================ */

/* gambar pemandangan dan kereta lama berukuran piksel; di dunia
   ini 1 meter digambar sebagai 8 satuan gambar itu */
var GAMBAR_M = 8;
function kmKeM(p) { return [p[0] * SKALA.mPerKm, p[1] * SKALA.mPerKm]; }
function diSatuanGambar(c, x, y, sudut, gambar) {
  c.save();
  c.translate(x, y);
  if (sudut) c.rotate(sudut);
  c.scale(1 / GAMBAR_M, 1 / GAMBAR_M);
  var hasil = gambar();
  c.restore();
  return hasil;
}

/* ---------- jalur rute: rel asli, dilengkungkan, diukur ---------- */
function sambunganAntara(a, b) {
  return SAMBUNGAN.filter(function (s) {
    return (s.a === a && s.b === b) || (s.a === b && s.b === a);
  })[0];
}
function buatJalur(r) {
  /* titik sudut rel asli rute ini, urut dari awal ke tujuan */
  var sudut = [], idxStasiun = [0], terpakai = [];
  for (var i = 0; i < r.stasiun.length - 1; i++) {
    var s = sambunganAntara(r.stasiun[i], r.stasiun[i + 1]);
    terpakai.push(s);
    var pts = (s.a === r.stasiun[i] ? s.pts : s.pts.slice().reverse()).map(kmKeM);
    pts.forEach(function (p, j) { if (j || !sudut.length) sudut.push(p); });
    idxStasiun.push(sudut.length - 1);
  }
  /* buang titik yang nyaris menempel, titik stasiun selalu tinggal */
  var penting = {};
  idxStasiun.forEach(function (j) { penting[j] = true; });
  var bersih = [], petaIdx = {};
  sudut.forEach(function (p, j) {
    var terakhir = bersih[bersih.length - 1];
    if (penting[j] || !terakhir || Math.hypot(p[0] - terakhir[0], p[1] - terakhir[1]) >= 5) {
      petaIdx[j] = bersih.length;
      bersih.push(p);
    }
  });
  idxStasiun = idxStasiun.map(function (j) { return petaIdx[j]; });
  var stasiunDi = {};
  idxStasiun.forEach(function (j, n) { stasiunDi[j] = n; });

  /* tiap sudut dipotong jadi lengkung; di stasiun potongannya
     pendek supaya titik berhentinya tetap di titik aslinya */
  var pts = [], idxTitikStasiun = {};
  function tambah(x, y) {
    var t = pts[pts.length - 1];
    if (!t || Math.hypot(x - t.x, y - t.y) > .35) pts.push({ x: x, y: y });
  }
  function garisKe(x, y) {
    var t = pts[pts.length - 1], d = Math.hypot(x - t.x, y - t.y);
    var n = Math.max(1, Math.round(d / 2.3));
    for (var j = 1; j <= n; j++) tambah(lerp(t.x, x, j / n), lerp(t.y, y, j / n));
  }
  tambah(bersih[0][0], bersih[0][1]);
  idxTitikStasiun[0] = 0;
  for (var v = 1; v < bersih.length - 1; v++) {
    var a = bersih[v - 1], b = bersih[v], d2 = bersih[v + 1];
    var dA = Math.hypot(b[0] - a[0], b[1] - a[1]), dB = Math.hypot(d2[0] - b[0], d2[1] - b[1]);
    var potong = Math.min(stasiunDi[v] != null ? 10 : 26, dA * .42, dB * .42);
    var pA = [b[0] - (b[0] - a[0]) / dA * potong, b[1] - (b[1] - a[1]) / dA * potong];
    var pB = [b[0] + (d2[0] - b[0]) / dB * potong, b[1] + (d2[1] - b[1]) / dB * potong];
    garisKe(pA[0], pA[1]);
    var langkah = Math.max(2, Math.round(potong * 2 / 2.3));
    for (var j2 = 1; j2 <= langkah; j2++) {
      var t2 = j2 / langkah, u = 1 - t2;
      tambah(u * u * pA[0] + 2 * u * t2 * b[0] + t2 * t2 * pB[0],
             u * u * pA[1] + 2 * u * t2 * b[1] + t2 * t2 * pB[1]);
      if (stasiunDi[v] != null && j2 === Math.round(langkah / 2))
        idxTitikStasiun[stasiunDi[v]] = pts.length - 1;
    }
  }
  garisKe(bersih[bersih.length - 1][0], bersih[bersih.length - 1][1]);
  idxTitikStasiun[r.stasiun.length - 1] = pts.length - 1;

  /* rel diteruskan lurus sedikit: ke belakang supaya rangkaian
     panjang muat di stasiun awal, ke depan sampai penahan ujung */
  function arah(p, q) {
    var d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return [(q.x - p.x) / d, (q.y - p.y) / d];
  }
  var mundur = arah(pts[Math.min(8, pts.length - 1)], pts[0]);
  var depan = [];
  for (var m = Math.round(SKALA.relBelakang / 2.3); m >= 1; m--)
    depan.push({ x: pts[0].x + mundur[0] * m * 2.3, y: pts[0].y + mundur[1] * m * 2.3 });
  var geser = depan.length;
  pts = depan.concat(pts);
  var maju = arah(pts[pts.length - 1 - Math.min(8, pts.length - 1)], pts[pts.length - 1]);
  var ujung = pts[pts.length - 1];
  for (var n2 = 1; n2 <= Math.round(SKALA.relDepan / 2.3); n2++)
    pts.push({ x: ujung.x + maju[0] * n2 * 2.3, y: ujung.y + maju[1] * n2 * 2.3 });

  var jalan = 0;
  pts.forEach(function (p, j) {
    if (j) jalan += Math.hypot(p.x - pts[j - 1].x, p.y - pts[j - 1].y);
    p.s = jalan;
  });
  var nol = pts[geser].s;
  pts.forEach(function (p, j) {
    p.s -= nol;
    var a2 = pts[Math.max(0, j - 1)], b2 = pts[Math.min(pts.length - 1, j + 1)];
    p.a = Math.atan2(b2.y - a2.y, b2.x - a2.x);
  });
  return {
    pts: pts, terpakai: terpakai,
    sMin: pts[0].s, sMax: pts[pts.length - 1].s,
    total: pts[geser + idxTitikStasiun[r.stasiun.length - 1]].s,
    stasiun: r.stasiun.map(function (id, n) {
      return { id: id, name: stasiunById(id).name, s: pts[geser + idxTitikStasiun[n]].s };
    })
  };
}
function titikJalur(jalur, s) {
  var pts = jalur.pts;
  s = clamp(s, jalur.sMin, jalur.sMax);
  var lo = 0, hi = pts.length - 1;
  while (lo < hi - 1) {
    var tengah = (lo + hi) >> 1;
    if (pts[tengah].s <= s) lo = tengah; else hi = tengah;
  }
  var a = pts[lo], b = pts[hi], d = b.s - a.s;
  var t = d ? (s - a.s) / d : 0;
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), a: Math.atan2(b.y - a.y, b.x - a.x) };
}

/* ---------- lapisan asli OpenStreetMap dalam meter game ---------- */
var LAPISAN_M = null;
function lapisanM() {
  if (LAPISAN_M) return LAPISAN_M;
  function garis(ptsKm) {
    var pts = ptsKm.map(kmKeM), k = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
    pts.forEach(function (p) {
      k.x0 = Math.min(k.x0, p[0]); k.y0 = Math.min(k.y0, p[1]);
      k.x1 = Math.max(k.x1, p[0]); k.y1 = Math.max(k.y1, p[1]);
    });
    return { pts: pts, k: k };
  }
  LAPISAN_M = {
    sungai: SUNGAI_KM.map(garis),
    jalan: JALAN_KM.map(garis),
    pantai: garis(PANTAI_KM)
  };
  return LAPISAN_M;
}
function kotakKena(k, v) { return k.x1 >= v.x0 && k.x0 <= v.x1 && k.y1 >= v.y0 && k.y0 <= v.y1; }

/* ---------- tanam pemandangan di sepanjang rute ---------- */
function buatDuniaMengemudi(r) {
  var jalur = buatJalur(r);
  var benih = 20261213;
  (r.awal + ">" + r.tujuan).split("").forEach(function (ch) {
    benih = (benih * 31 + ch.charCodeAt(0)) | 0;
  });
  var rnd = mulberry(benih);

  /* petak titik jalur supaya cek "jangan menimpa rel" tetap cepat */
  var petak = {};
  jalur.pts.forEach(function (p) {
    var k = Math.floor(p.x / 24) + ":" + Math.floor(p.y / 24);
    (petak[k] = petak[k] || []).push(p);
  });
  function dekatRel(x, y, batas) {
    var gx = Math.floor(x / 24), gy = Math.floor(y / 24), jangkau = Math.ceil(batas / 24);
    for (var i = gx - jangkau; i <= gx + jangkau; i++)
      for (var j = gy - jangkau; j <= gy + jangkau; j++) {
        var isi = petak[i + ":" + j] || [];
        for (var n = 0; n < isi.length; n++)
          if (Math.hypot(isi[n].x - x, isi[n].y - y) < batas) return true;
      }
    return false;
  }
  function diSisi(s, sisi, jauh) {
    var p = titikJalur(jalur, s);
    return { x: p.x - Math.sin(p.a) * sisi * jauh, y: p.y + Math.cos(p.a) * sisi * jauh, a: p.a };
  }
  function dekatStasiun(s, d) {
    return jalur.stasiun.some(function (st) { return Math.abs(st.s - s) < d; });
  }

  /* sungai dan jalan asli di dekat rute jadi rintangan, supaya
     rumah dan pohon hiasan tidak berdiri di air atau di aspal */
  var rintangan = {}, kotakRute = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
  jalur.pts.forEach(function (p) {
    kotakRute.x0 = Math.min(kotakRute.x0, p.x - 120); kotakRute.y0 = Math.min(kotakRute.y0, p.y - 120);
    kotakRute.x1 = Math.max(kotakRute.x1, p.x + 120); kotakRute.y1 = Math.max(kotakRute.y1, p.y + 120);
  });
  [lapisanM().sungai, lapisanM().jalan].forEach(function (lapisan) {
    lapisan.forEach(function (g) {
      if (!kotakKena(g.k, kotakRute)) return;
      for (var i = 1; i < g.pts.length; i++) {
        var a = g.pts[i - 1], b = g.pts[i];
        var d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(d / 7));
        for (var j = 0; j <= n; j++) {
          var x = lerp(a[0], b[0], j / n), y = lerp(a[1], b[1], j / n);
          if (!dekatRel(x, y, 95)) continue;
          var k = Math.floor(x / 24) + ":" + Math.floor(y / 24);
          (rintangan[k] = rintangan[k] || []).push([x, y]);
        }
      }
    });
  });
  function dekatRintangan(x, y, batas) {
    var gx = Math.floor(x / 24), gy = Math.floor(y / 24);
    for (var i = gx - 1; i <= gx + 1; i++)
      for (var j = gy - 1; j <= gy + 1; j++) {
        var isi = rintangan[i + ":" + j] || [];
        for (var n = 0; n < isi.length; n++)
          if (Math.hypot(isi[n][0] - x, isi[n][1] - y) < batas) return true;
      }
    return false;
  }

  var ladang = [], tegak = [], rumah = [];
  var atap = ["#a84a3a", "#96402f", "#c47f3a", "#b85c42", "#8a4a34", "#7d5a48"];
  var nomor = 0;

  /* sawah dan kebun petak besar, jarang di dekat stasiun */
  for (var s = -120; s < jalur.total + 60; s += 42 + rnd() * 40) {
    [-1, 1].forEach(function (sisi) {
      if (rnd() < .26 || (dekatStasiun(s, 85) && rnd() < .75)) return;
      var p = diSisi(s + (rnd() - .5) * 30, sisi, 38 + rnd() * 18);
      if (dekatRel(p.x, p.y, 24)) return;
      ladang.push({
        jenis: rnd() < .62 ? "sawah" : "kebun", x: p.x, y: p.y,
        w: 56 + rnd() * 34, h: 34 + rnd() * 16,
        a: p.a + (rnd() - .5) * .24, seed: 7000 + (nomor++) * 37
      });
    });
  }

  /* rumah atap merah: rapat di sekitar stasiun, kampung di antaranya */
  function kampung(sTengah, jumlah, sebar) {
    for (var i = 0; i < jumlah; i++) {
      var s2 = sTengah + (rnd() + rnd() - 1) * sebar;
      var sisi = rnd() < .5 ? -1 : 1;
      var jauh = 15 + rnd() * 38;
      /* sisi peron dekat gedung stasiun dibiarkan kosong */
      if (sisi > 0 && dekatStasiun(s2, 42)) jauh = Math.max(jauh, 24);
      var p = diSisi(s2, sisi, jauh);
      if (dekatRel(p.x, p.y, 10.5) || dekatRintangan(p.x, p.y, 10)) continue;
      if (rumah.some(function (q) { return Math.hypot(q.x - p.x, q.y - p.y) < 10; })) continue;
      var h2 = {
        jenis: "rumah", x: p.x, y: p.y, w: 8.5 + rnd() * 5, h: 5.5 + rnd() * 2.6,
        a: p.a + (rnd() - .5) * .55, warna: atap[Math.floor(rnd() * atap.length)],
        dormers: rnd() < .3, seed: 9000 + (nomor++) * 43
      };
      rumah.push(h2); tegak.push(h2);
    }
  }
  jalur.stasiun.forEach(function (st) { kampung(st.s, 22, 150); });
  for (var s3 = 130; s3 < jalur.total; s3 += 190 + rnd() * 170)
    if (!dekatStasiun(s3, 170)) kampung(s3, 6 + Math.floor(rnd() * 7), 80);

  /* pohon: kelapa dan daun lebar, pinus makin banyak ke Bogor */
  for (var s4 = -160; s4 < jalur.total + 70; s4 += 5 + rnd() * 7) {
    var n = rnd() < .6 ? 2 : 1;
    for (var i2 = 0; i2 < n; i2++) {
      var p2 = diSisi(s4 + (rnd() - .5) * 12, rnd() < .5 ? -1 : 1, 9.5 + Math.pow(rnd(), 1.5) * 52);
      if (dekatRel(p2.x, p2.y, 8.5) || dekatRintangan(p2.x, p2.y, 7)) continue;
      tegak.push({
        jenis: "pohon", x: p2.x, y: p2.y, r: 2.4 + rnd() * 2.2,
        kind: p2.y > 1350 && rnd() < .38 ? "pine" : rnd() < .3 ? "palm" : "broad",
        seed: 11000 + (nomor++) * 29
      });
    }
  }
  tegak.sort(function (a, b) { return a.y - b.y; });

  /* sambungan rel asli lain yang bercabang dari stasiun rute ini */
  var relLain = SAMBUNGAN.filter(function (x) { return jalur.terpakai.indexOf(x) < 0; })
    .map(function (x) {
      var pts = x.pts.map(kmKeM), k = { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 };
      pts.forEach(function (p) {
        k.x0 = Math.min(k.x0, p[0]); k.y0 = Math.min(k.y0, p[1]);
        k.x1 = Math.max(k.x1, p[0]); k.y1 = Math.max(k.y1, p[1]);
      });
      return { pts: pts, k: k };
    });

  return { jalur: jalur, ladang: ladang, tegak: tegak, relLain: relLain };
}

/* ================================================================
   GAMBAR DUNIA — kamera {x, y, px, ax, ay}: titik dunia (x, y)
   diletakkan di piksel layar (ax, ay), px piksel per meter.
   Mengembalikan sumber asap dalam piksel layar, atau null.
   ================================================================ */
function gambarDuniaMengemudi(c, w, h, dunia, kam, m, time) {
  var jalur = dunia.jalur;
  var lihat = {
    x0: kam.x - kam.ax / kam.px - 34, y0: kam.y - kam.ay / kam.px - 34,
    x1: kam.x + (w - kam.ax) / kam.px + 34, y1: kam.y + (h - kam.ay) / kam.px + 34
  };
  c.fillStyle = "#84b064";
  c.fillRect(0, 0, w, h);
  c.save();
  c.translate(kam.ax, kam.ay);
  c.scale(kam.px, kam.px);
  c.translate(-kam.x, -kam.y);
  c.lineCap = "round"; c.lineJoin = "round";

  /* bercak dan rumpun rumput per petak, benihnya dari petaknya
     sendiri supaya tidak berubah saat dunia bergeser */
  var petakM = 32, gx, gy;
  for (gx = Math.floor(lihat.x0 / petakM); gx <= Math.floor(lihat.x1 / petakM); gx++)
    for (gy = Math.floor(lihat.y0 / petakM); gy <= Math.floor(lihat.y1 / petakM); gy++) {
      var r = mulberry((Math.imul(gx, 73856093) ^ Math.imul(gy, 19349663)) | 0);
      var i;
      for (i = 0; i < 3; i++) {
        c.fillStyle = ["rgba(168,198,110,.30)", "rgba(102,150,78,.26)", "rgba(190,205,128,.20)"][i % 3];
        ell(c, gx * petakM + r() * petakM, gy * petakM + r() * petakM,
          6 + r() * 11, 2.4 + r() * 4, (r() - .5) * .8);
        c.fill();
      }
      c.lineWidth = .16;
      for (i = 0; i < 9; i++) {
        var tx = gx * petakM + r() * petakM, ty = gy * petakM + r() * petakM, ts = .5 + r() * .6;
        c.strokeStyle = i % 3 ? "rgba(70,118,58,.55)" : "rgba(180,210,130,.6)";
        line(c, tx, ty, tx - ts * .5, ty - ts);
        line(c, tx, ty, tx + ts * .15, ty - ts * 1.15);
        line(c, tx, ty, tx + ts * .6, ty - ts * .85);
      }
    }

  dunia.ladang.forEach(function (f) {
    if (f.x < lihat.x0 - 50 || f.x > lihat.x1 + 50 || f.y < lihat.y0 - 50 || f.y > lihat.y1 + 50) return;
    diSatuanGambar(c, f.x, f.y, 0, function () {
      (f.jenis === "sawah" ? drawSawah : drawKebun)(
        c, 0, 0, f.w * GAMBAR_M, f.h * GAMBAR_M, f.a, f.seed);
    });
  });

  /* laut, sungai, jalan besar: data asli OpenStreetMap */
  var lap = lapisanM();
  function sapuGaris(pts, lebar, warna) {
    c.strokeStyle = warna; c.lineWidth = lebar;
    c.beginPath();
    pts.forEach(function (p, j) { if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.stroke();
  }
  if (lihat.y0 < lap.pantai.k.y1 + 60) {
    var pantai = lap.pantai.pts;
    sapuGaris(pantai, 7, "#e8d3a0");
    c.fillStyle = "#4b9bbd";
    c.beginPath();
    pantai.forEach(function (p, j) { if (j) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
    c.lineTo(pantai[pantai.length - 1][0] + 3000, lihat.y0 - 600);
    c.lineTo(pantai[0][0] - 3000, lihat.y0 - 600);
    c.closePath(); c.fill();
    sapuGaris(pantai, 1.1, "rgba(255,255,255,.95)");
  }
  lap.sungai.forEach(function (g) {
    if (!kotakKena(g.k, lihat)) return;
    sapuGaris(g.pts, 10.5, "#c9b183");
    sapuGaris(g.pts, 8, "#6fb3cc");
    sapuGaris(g.pts, 2.2, "rgba(190,228,242,.8)");
  });
  lap.jalan.forEach(function (g) {
    if (!kotakKena(g.k, lihat)) return;
    sapuGaris(g.pts, 8.6, "rgba(150,140,118,.9)");
    sapuGaris(g.pts, 7.4, "#7e7c74");
  });
  c.save();
  c.setLineDash([3.2, 3.2]);
  lap.jalan.forEach(function (g) { if (kotakKena(g.k, lihat)) sapuGaris(g.pts, .32, "rgba(244,227,188,.9)"); });
  c.restore();

  /* rel cabang lain, lebih polos dari jalur yang dijalani */
  dunia.relLain.forEach(function (g) {
    if (!kotakKena(g.k, lihat)) return;
    sapuGaris(g.pts, 6.4, "rgba(80,96,66,.40)");
    sapuGaris(g.pts, 5.2, "#a89a82");
    [-1.2, 1.2].forEach(function (o) {
      c.strokeStyle = "#5a4f42"; c.lineWidth = .34;
      c.beginPath();
      g.pts.forEach(function (p, j) {
        var a = g.pts[Math.max(0, j - 1)], b = g.pts[Math.min(g.pts.length - 1, j + 1)];
        var d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        var x = p[0] - (b[1] - a[1]) / d * o, y = p[1] + (b[0] - a[0]) / d * o;
        if (j) c.lineTo(x, y); else c.moveTo(x, y);
      });
      c.stroke();
    });
  });

  /* ---------- stasiun: peron, kanopi, gedung ---------- */
  var sisiPeron = 1;
  function pitaJalur(s0, s1, jauh0, jauh1, warna) {
    c.fillStyle = warna;
    for (var s = s0; s < s1; s += 4.6) {
      var a = titikJalur(jalur, s), b = titikJalur(jalur, Math.min(s1, s + 4.9));
      function tepi(p, jauh) {
        return [p.x - Math.sin(p.a) * sisiPeron * jauh, p.y + Math.cos(p.a) * sisiPeron * jauh];
      }
      poly(c, [tepi(a, jauh0), tepi(b, jauh0), tepi(b, jauh1), tepi(a, jauh1)]);
      c.fill();
    }
  }
  var papan = [];
  jalur.stasiun.forEach(function (st) {
    var tengah = titikJalur(jalur, st.s);
    if (tengah.x < lihat.x0 - 130 || tengah.x > lihat.x1 + 130 ||
        tengah.y < lihat.y0 - 130 || tengah.y > lihat.y1 + 130) return;
    pitaJalur(st.s - 64, st.s + 46, 3.4, 9.2, "rgba(40,70,42,.35)");
    pitaJalur(st.s - 64, st.s + 46, 3.7, 8.9, "#cfa06d");
    pitaJalur(st.s - 64, st.s + 46, 3.7, 4.35, "#f4e3bc");
    /* papan peron */
    c.strokeStyle = "rgba(122,84,48,.5)"; c.lineWidth = .18;
    for (var s = st.s - 62; s < st.s + 46; s += 3.4) {
      var p = titikJalur(jalur, s);
      line(c, p.x - Math.sin(p.a) * 4.5, p.y + Math.cos(p.a) * 4.5,
              p.x - Math.sin(p.a) * 8.7, p.y + Math.cos(p.a) * 8.7);
    }
    pitaJalur(st.s - 20, st.s + 16, 5.2, 10.6, "#2b6b57");
    pitaJalur(st.s - 20, st.s + 16, 5.2, 6.1, "rgba(220,240,220,.35)");
    var gedung = titikJalur(jalur, st.s - 2);
    diSatuanGambar(c,
      gedung.x - Math.sin(gedung.a) * 16.5, gedung.y + Math.cos(gedung.a) * 16.5, gedung.a,
      function () {
        drawRoof(c, 0, 0, 27 * GAMBAR_M, 10.5 * GAMBAR_M, 0, "#a84a3a",
          { seed: 5200 + st.s, dormers: true });
        drawRoof(c, 19 * GAMBAR_M, 1.5 * GAMBAR_M, 11 * GAMBAR_M, 8 * GAMBAR_M, 0, "#7d5a48",
          { seed: 5210 + st.s });
      });
    [-46, -26, 24, 42].forEach(function (d) {
      var lp = titikJalur(jalur, st.s + d);
      diSatuanGambar(c, lp.x - Math.sin(lp.a) * 7.6, lp.y + Math.cos(lp.a) * 7.6, 0,
        function () { drawLamp(c, 0, 0, 1.15); });
    });
    var pp = titikJalur(jalur, st.s + 15);
    papan.push({ name: st.name, x: pp.x - Math.sin(pp.a) * 6.4, y: pp.y + Math.cos(pp.a) * 6.4 });
  });

  /* ---------- jalur utama: balas, bantalan, dua rel baja ---------- */
  var terlihat = jalur.pts.map(function (p) {
    return p.x >= lihat.x0 && p.x <= lihat.x1 && p.y >= lihat.y0 && p.y <= lihat.y1;
  });
  function sapuJalur(lebar, warna, geser) {
    c.strokeStyle = warna; c.lineWidth = lebar;
    c.beginPath();
    var jalan = false;
    jalur.pts.forEach(function (p, j) {
      if (!terlihat[j]) { jalan = false; return; }
      var x = p.x - Math.sin(p.a) * (geser || 0), y = p.y + Math.cos(p.a) * (geser || 0);
      if (jalan) c.lineTo(x, y); else c.moveTo(x, y);
      jalan = true;
    });
    c.stroke();
  }
  sapuJalur(7.6, "rgba(80,96,66,.45)");
  sapuJalur(6.6, "#b0a48f");
  jalur.pts.forEach(function (p, j) {
    if (!terlihat[j]) return;
    var r = mulberry(31000 + j * 17);
    for (var i = 0; i < 3; i++) {
      var jauh = (r() - .5) * 6;
      c.fillStyle = ["rgba(130,118,96,.6)", "rgba(200,188,162,.7)", "rgba(105,98,82,.55)"][i % 3];
      circ(c, p.x - Math.sin(p.a) * jauh + (r() - .5) * 2,
              p.y + Math.cos(p.a) * jauh + (r() - .5) * 2, .14 + r() * .2);
      c.fill();
    }
    /* bantalan beton */
    c.save();
    c.translate(p.x, p.y); c.rotate(p.a);
    c.fillStyle = j % 2 ? "#96917f" : "#8a8574";
    rr(c, -.28, -2.05, .56, 4.1, .14); c.fill();
    c.restore();
  });
  [-1.2, 1.2].forEach(function (o) {
    sapuJalur(.42, "#4c4238", o);
    sapuJalur(.17, "#d6dde0", o);
  });
  var penahan = titikJalur(jalur, jalur.total + SKALA.relDepan - 2.5);
  diSatuanGambar(c, penahan.x, penahan.y, penahan.a, function () {
    drawBufferStop(c, 0, 0, 2.4 * GAMBAR_M, 0);
  });

  /* ---------- rumah dan pohon ---------- */
  dunia.tegak.forEach(function (f) {
    if (f.x < lihat.x0 - 8 || f.x > lihat.x1 + 8 || f.y < lihat.y0 - 8 || f.y > lihat.y1 + 8) return;
    if (f.jenis === "rumah")
      diSatuanGambar(c, f.x, f.y, f.a, function () {
        drawRoof(c, 0, 0, f.w * GAMBAR_M, f.h * GAMBAR_M, 0, f.warna,
          { seed: f.seed, dormers: f.dormers });
      });
    else
      diSatuanGambar(c, f.x, f.y, 0, function () {
        drawTree(c, 0, 0, f.r * GAMBAR_M, f.seed, f.kind);
      });
  });

  /* ---------- rangkaian utuh mengikuti lengkung ---------- */
  var e = m.kereta;
  var kendaraan = [{ data: e, lok: true, s: m.posisi, L: e.length }];
  var kursor = m.posisi - e.length / 2;
  m.gerbong.forEach(function (id) {
    var wg = ALL_WAGONS[id];
    kursor -= SKALA.jarakGerbong;
    kendaraan.push({ data: wg, lok: false, s: kursor - wg.length / 2, L: wg.length });
    kursor -= wg.length;
  });
  kendaraan.forEach(function (k) {
    /* arah badan dari dua bogienya, jadi gerbong ikut melengkung */
    var a = titikJalur(jalur, k.s - k.L * .36), b = titikJalur(jalur, k.s + k.L * .36);
    k.x = (a.x + b.x) / 2; k.y = (a.y + b.y) / 2;
    k.a = Math.atan2(b.y - a.y, b.x - a.x);
  });
  var lok = kendaraan[0];

  if (m.lampu) {
    var hidung = { x: lok.x + Math.cos(lok.a) * e.length / 2, y: lok.y + Math.sin(lok.a) * e.length / 2 };
    var grad = c.createRadialGradient(hidung.x, hidung.y, 1, hidung.x, hidung.y, 36);
    grad.addColorStop(0, "rgba(255,232,170,.55)");
    grad.addColorStop(1, "rgba(255,232,170,0)");
    c.fillStyle = grad;
    c.beginPath();
    c.moveTo(hidung.x, hidung.y);
    c.arc(hidung.x, hidung.y, 36, lok.a - .30, lok.a + .30);
    c.closePath(); c.fill();
  }

  c.strokeStyle = "#20272d"; c.lineWidth = .34;
  for (var ci = 1; ci < kendaraan.length; ci++) {
    var depanK = kendaraan[ci - 1], belakangK = kendaraan[ci];
    line(c,
      belakangK.x + Math.cos(belakangK.a) * belakangK.L / 2,
      belakangK.y + Math.sin(belakangK.a) * belakangK.L / 2,
      depanK.x - Math.cos(depanK.a) * depanK.L / 2,
      depanK.y - Math.sin(depanK.a) * depanK.L / 2);
  }
  var cerobongM = 0;
  kendaraan.slice().reverse().forEach(function (k) {
    var hasil = diSatuanGambar(c, k.x, k.y, k.a, function () {
      return k.lok
        ? drawEngine(c, k.data, k.L * GAMBAR_M, 4.2 * GAMBAR_M)
        : drawWagon(c, k.data, k.L * GAMBAR_M, 4.05 * GAMBAR_M);
    });
    if (k.lok && hasil && hasil.chimneyX) cerobongM = hasil.chimneyX / GAMBAR_M;
  });

  /* gelombang klakson dari hidung lokomotif */
  var sejakKlakson = time - (m.klaksonPada || -9999);
  if (sejakKlakson >= 0 && sejakKlakson < 780 && !reducedMotion) {
    var hx = lok.x + Math.cos(lok.a) * (e.length / 2 + 1.5);
    var hy = lok.y + Math.sin(lok.a) * (e.length / 2 + 1.5);
    for (var ri = 0; ri < 3; ri++) {
      var t = sejakKlakson / 780 - ri * .16;
      if (t <= 0 || t >= 1) continue;
      c.strokeStyle = "rgba(255,255,255," + (.85 * (1 - t)) + ")";
      c.lineWidth = .55;
      c.beginPath();
      c.arc(hx, hy, 3 + t * 17, lok.a - .85, lok.a + .85);
      c.stroke();
    }
  }

  /* papan nama stasiun tegak, di atas segalanya supaya terbaca */
  papan.forEach(function (p) {
    c.font = "800 3.1px 'Baloo 2', 'Nunito', sans-serif";
    var lebar = c.measureText(p.name).width + 4.6;
    c.fillStyle = "rgba(30,60,40,.4)";
    rr(c, p.x - lebar / 2 + .25, p.y - 2.2 + .45, lebar, 4.4, 1.3); c.fill();
    c.fillStyle = "#ffffff";
    rr(c, p.x - lebar / 2, p.y - 2.2, lebar, 4.4, 1.3); c.fill();
    c.fillStyle = "#d6453a"; circ(c, p.x - lebar / 2 + 1.7, p.y, .72); c.fill();
    c.fillStyle = "#fff"; circ(c, p.x - lebar / 2 + 1.7, p.y, .32); c.fill();
    c.fillStyle = "#1d2b26"; c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(p.name, p.x - lebar / 2 + 3.1, p.y + .12);
  });

  c.restore();

  if (e.cat === "dmu") return null;
  if (e.kind !== "steam" && m.throttle < 3 && m.kecepatan < 2) return null;
  var ax = lok.x + Math.cos(lok.a) * cerobongM;
  var ay = lok.y + Math.sin(lok.a) * cerobongM;
  return {
    x: kam.ax + (ax - kam.x) * kam.px,
    y: kam.ay + (ay - kam.y) * kam.px,
    kind: e.kind, scale: kam.px / 7
  };
}
