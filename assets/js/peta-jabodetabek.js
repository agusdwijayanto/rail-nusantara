"use strict";
/* ================================================================
   PETA JABODETABEK — data asli OpenStreetMap
   (assets/data/jabodetabek.js), POV tegak dari atas. Garis rel,
   titik 12 stasiun, pantai, sungai, dan jalan besar persis
   bentuk aslinya; yang hiasan cuma rumput, sawah, dan pohon di
   peta Jelajahi. Dua rupa dari data yang sama:
   - drawMap: peta tropis terang buat menu dan Jelajahi.
   - drawPetaRute: peta jaringan gelap tembus pandang buat layar
     Titik Awal dan Tujuan, seperti screenshot Drive.
   Koordinat kerja kilometer dari titik tengah Jabodetabek,
   x ke timur, y ke selatan.
   ================================================================ */
var PETA = { lon0: 106.85, lat0: -6.40, kx: 110.63, ky: 110.57 };
function kmDari(lon, lat) {
  return [(lon - PETA.lon0) * PETA.kx, (PETA.lat0 - lat) * PETA.ky];
}
function jalurKm(flat) {
  var out = [];
  for (var i = 0; i < flat.length; i += 2) out.push(kmDari(flat[i], flat[i + 1]));
  return out;
}
STASIUN.forEach(function (st) {
  var p = kmDari(st.lon, st.lat);
  st.x = p[0]; st.y = p[1];
});
function stasiunById(id) { return STASIUN.filter(function (s) { return s.id === id; })[0]; }
var REL_KM = REL_OSM.map(jalurKm);
var PANTAI_KM = jalurKm(PANTAI_OSM);
var SUNGAI_KM = SUNGAI_OSM.map(jalurKm);
var JALAN_KM = JALAN_OSM.map(jalurKm);
SAMBUNGAN.forEach(function (s) { s.pts = jalurKm(s.jalur); });

/* dunia peta Jelajahi: kilometer dijadikan piksel dunia */
var DUNIA = { x0: -37, y0: -35, x1: 43, y1: 35, skala: 26 };
var WORLD = {
  w: (DUNIA.x1 - DUNIA.x0) * DUNIA.skala,
  h: (DUNIA.y1 - DUNIA.y0) * DUNIA.skala
};
function duniaX(km) { return (km - DUNIA.x0) * DUNIA.skala; }
function duniaY(km) { return (km - DUNIA.y0) * DUNIA.skala; }

function garisDari(c, pts, ubah) {
  c.beginPath();
  pts.forEach(function (p, i) {
    var q = ubah(p);
    if (i === 0) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]);
  });
}
function sapu(c, pts, ubah, lebar, warna) {
  c.strokeStyle = warna; c.lineWidth = lebar; c.lineCap = "round"; c.lineJoin = "round";
  garisDari(c, pts, ubah); c.stroke();
}
/* satu lapisan utuh dalam satu sapuan, supaya peta rute tetap
   mulus digeser di HP walau garisnya ratusan */
function sapuLapisan(c, lapisan, ubah, lebar, warna) {
  c.strokeStyle = warna; c.lineWidth = lebar; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath();
  lapisan.forEach(function (pts) {
    pts.forEach(function (p, i) {
      var q = ubah(p);
      if (i === 0) c.moveTo(q[0], q[1]); else c.lineTo(q[0], q[1]);
    });
  });
  c.stroke();
}
/* laut di utara garis pantai asli: rantai pantai ditutup ke atas */
function gambarLaut(c, ubah, atasKm, isi) {
  if (PANTAI_KM.length < 2) return;
  var a = PANTAI_KM[0], b = PANTAI_KM[PANTAI_KM.length - 1];
  c.fillStyle = isi;
  garisDari(c, PANTAI_KM, ubah);
  var p1 = ubah([b[0] + 30, atasKm]), p2 = ubah([a[0] - 30, atasKm]);
  c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.closePath(); c.fill();
}
/* satu rel baja digeser tegak lurus dari garis tengah jalur */
function sapuGeser(c, ptsPx, geser, lebar, warna) {
  c.strokeStyle = warna; c.lineWidth = lebar; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath();
  ptsPx.forEach(function (p, i) {
    var a = ptsPx[Math.max(0, i - 1)], b = ptsPx[Math.min(ptsPx.length - 1, i + 1)];
    var dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1;
    var x = p[0] - dy / m * geser, y = p[1] + dx / m * geser;
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  });
  c.stroke();
}
function titikDiJalur(pts, t) {
  var total = 0, i;
  for (i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  var mau = total * t, jalan = 0;
  for (i = 1; i < pts.length; i++) {
    var d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (jalan + d >= mau) {
      var f = d ? (mau - jalan) / d : 0;
      return {
        x: lerp(pts[i - 1][0], pts[i][0], f), y: lerp(pts[i - 1][1], pts[i][1], f),
        angle: Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0])
      };
    }
    jalan += d;
  }
  var n = pts.length;
  return { x: pts[n - 1][0], y: pts[n - 1][1], angle: 0 };
}

/* pohon hiasan Jelajahi: ditanam sekali, tidak menimpa rel asli */
var MAP_TREES = [];
(function tanamPohon() {
  var sel = {};
  REL_KM.forEach(function (pts) {
    pts.forEach(function (p) {
      var k = Math.round(p[0]) + ":" + Math.round(p[1]);
      (sel[k] = sel[k] || []).push(p);
    });
  });
  function dekatRel(x, y) {
    for (var gx = Math.round(x) - 1; gx <= Math.round(x) + 1; gx++)
      for (var gy = Math.round(y) - 1; gy <= Math.round(y) + 1; gy++) {
        var isi = sel[gx + ":" + gy] || [];
        for (var i = 0; i < isi.length; i++)
          if (Math.hypot(isi[i][0] - x, isi[i][1] - y) < 1.1) return true;
      }
    return false;
  }
  /* pantai aslinya jadi batas: pohon hanya di darat, selatan garis pantai */
  function yPantai(x) {
    var terdekat = null, bd = 1e9;
    PANTAI_KM.forEach(function (p) {
      var d = Math.abs(p[0] - x);
      if (d < bd) { bd = d; terdekat = p; }
    });
    return terdekat ? terdekat[1] : -30;
  }
  var r = mulberry(20261213);
  var rumpun = [
    [-30, -14], [-18, -20], [10, -24], [26, -20], [37, -12], [-32, 2], [-20, 12],
    [-8, 20], [14, 8], [28, 4], [38, 14], [10, 24], [24, 22], [-26, 26], [-12, 30],
    [34, 28], [-34, -6], [18, -10], [-14, 2], [6, 14]
  ];
  rumpun.forEach(function (cl, ci) {
    var n = 16 + Math.floor(r() * 12);
    for (var j = 0; j < n; j++) {
      var x = cl[0] + (r() + r() - 1) * 7.5, y = cl[1] + (r() + r() - 1) * 5.5;
      if (x < DUNIA.x0 + 1 || x > DUNIA.x1 - 1 || y < DUNIA.y0 + 1 || y > DUNIA.y1 - 1) continue;
      if (y < yPantai(x) + 1.2) continue;
      if (dekatRel(x, y)) continue;
      if (STASIUN.some(function (st) { return Math.hypot(st.x - x, st.y - y) < 2.2; })) continue;
      MAP_TREES.push({
        x: duniaX(x), y: duniaY(y), r: 17 + r() * 14,
        seed: 1000 + ci * 97 + j * 13,
        kind: y > 22 && r() < .6 ? "pine" : r() < .30 ? "palm" : "broad"
      });
    }
  });
})();

/* arah label pilihan tiap stasiun, derajat: 0 timur, -90 utara.
   Gugus Jakarta tengah disebar supaya labelnya tidak bertumpuk. */
var LABEL_ARAH = {
  "jakarta-kota": -95, "duri": 175, "gambir": -25, "tanah-abang": 160,
  "manggarai": 55, "jatinegara": -35, "bekasi": -90, "cikarang": -90,
  "depok": 0, "bogor": 0, "tangerang": 90, "serpong": 95
};

function drawMap(c, opts) {
  opts = opts || {};
  function ke(p) { return [duniaX(p[0]), duniaY(p[1])]; }
  drawTropicalGround(c, -200, -200, WORLD.w + 400, WORLD.h + 400, 11);

  /* gunung hijau di selatan Bogor, sawah dan kebun hiasan di bawah rel */
  [[-10, 33, 200, 501], [4, 36, 220, 537], [18, 34, 170, 571], [-24, 34, 150, 601], [34, 32, 140, 631]]
    .forEach(function (m) { drawMountain(c, duniaX(m[0]), duniaY(m[1]), m[2], m[3]); });
  [
    [28, -22, 300, 130, -.06, 101], [36, 8, 260, 170, .10, 103],
    [16, 16, 280, 160, -.12, 107], [-30, -2, 240, 150, .14, 109],
    [-16, 24, 260, 150, -.08, 113], [8, 28, 200, 120, .16, 127],
    [30, 26, 280, 150, .05, 137], [-28, -20, 200, 95, -.04, 139],
    [-32, 18, 220, 140, .12, 151], [22, -4, 190, 110, .08, 163]
  ].forEach(function (f, i) {
    (i % 3 === 2 ? drawKebun : drawSawah)(c, duniaX(f[0]), duniaY(f[1]), f[2], f[3], f[4], f[5]);
  });

  /* laut Jawa mengikuti garis pantai asli, sungai asli, jalan besar asli */
  var sg = c.createLinearGradient(0, -200, 0, duniaY(-24));
  sg.addColorStop(0, "#2e7fa8"); sg.addColorStop(.6, "#4b9bbd"); sg.addColorStop(1, "#79bcd2");
  sapu(c, PANTAI_KM, ke, 17, "#e8d3a0");
  gambarLaut(c, ke, DUNIA.y0 - 12, sg);
  sapu(c, PANTAI_KM, ke, 4, "rgba(255,255,255,.95)");
  sapuLapisan(c, SUNGAI_KM, ke, 5.5, "rgba(84,150,180,.75)");
  sapuLapisan(c, SUNGAI_KM, ke, 2.6, "rgba(140,195,220,.9)");
  sapuLapisan(c, JALAN_KM, ke, 7, "rgba(196,180,150,.75)");
  sapuLapisan(c, JALAN_KM, ke, 4.4, "rgba(238,230,212,.92)");

  /* semua jalur rel asli: timbunan, bantalan kayu, dua rel baja */
  var garisPx = REL_KM.map(function (pts) { return pts.map(ke); });
  function apaAdanya(p) { return p; }
  sapuLapisan(c, garisPx, apaAdanya, 15, "rgba(80,96,66,.40)");
  sapuLapisan(c, garisPx, apaAdanya, 12, "#b0a48f");
  c.save(); c.setLineDash([4.5, 8]);
  sapuLapisan(c, garisPx, apaAdanya, 9.5, "#8a7a5f");
  c.restore();
  garisPx.forEach(function (pts) {
    [-3.4, 3.4].forEach(function (o) {
      sapuGeser(c, pts, o, 2.6, "#4c4238");
      sapuGeser(c, pts, o, 1.2, "#d6dde0");
    });
  });

  /* titik stasiun asli */
  STASIUN.forEach(function (st) {
    var x = duniaX(st.x), y = duniaY(st.y);
    c.fillStyle = "rgba(35,65,45,.35)"; circ(c, x + 2, y + 4, 13); c.fill();
    c.fillStyle = "#ffffff"; circ(c, x, y, 12.5); c.fill();
    c.fillStyle = "#d6453a"; circ(c, x, y, 8); c.fill();
    c.fillStyle = "#fff"; circ(c, x, y, 3.4); c.fill();
  });

  MAP_TREES.slice().sort(function (a, b) { return a.y - b.y; })
    .forEach(function (t) { drawTree(c, t.x, t.y, t.r, t.seed, t.kind); });

  /* kereta kecil di jalur aslinya: CC 201 ke Bekasi, KRL dekat Depok */
  if (opts.train !== false) {
    function keretaDi(a, b, t, gambar) {
      var s = SAMBUNGAN.filter(function (x) {
        return (x.a === a && x.b === b) || (x.a === b && x.b === a);
      })[0];
      if (!s) return;
      var p = titikDiJalur(s.a === a ? s.pts : s.pts.slice().reverse(), t);
      c.save(); c.translate(duniaX(p.x), duniaY(p.y)); c.rotate(p.angle);
      gambar(); c.restore();
    }
    keretaDi("jatinegara", "bekasi", .58, function () {
      c.save(); c.translate(-62, 0); drawWagon(c, ALL_WAGONS.p1, 96, 30); c.restore();
      c.save(); c.translate(48, 0); drawEngine(c, engineById("cc201"), 104, 31); c.restore();
    });
    keretaDi("manggarai", "depok", .62, function () {
      drawEngine(c, engineById("jr205"), 108, 31);
    });
  }

  if (opts.labels) {
    STASIUN.forEach(function (st) {
      c.font = "800 27px 'Baloo 2', 'Nunito', sans-serif";
      var tw = c.measureText(st.name).width, w = tw + 54, h = 47;
      var sx = duniaX(st.x), sy = duniaY(st.y);
      var sudut = (LABEL_ARAH[st.id] || -90) * Math.PI / 180;
      var jauh = 62 + Math.abs(Math.cos(sudut)) * w / 2.6;
      var x = sx + Math.cos(sudut) * jauh, y = sy + Math.sin(sudut) * (jauh * .82 + 14);
      c.strokeStyle = "rgba(35,65,45,.6)"; c.lineWidth = 3.4; c.lineCap = "round";
      line(c, x, y, sx, sy);
      c.fillStyle = "rgba(30,60,40,.35)"; rr(c, x - w / 2 + 2, y - h / 2 + 5, w, h, 15); c.fill();
      c.fillStyle = "#ffffff"; rr(c, x - w / 2, y - h / 2, w, h, 15); c.fill();
      c.fillStyle = "#d6453a"; circ(c, x - w / 2 + 23, y, 8); c.fill();
      c.fillStyle = "#fff"; circ(c, x - w / 2 + 23, y, 3.6); c.fill();
      c.fillStyle = "#1d2b26"; c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(st.name, x - w / 2 + 41, y + 2);
    });
  }
}

/* ================================================================
   PETA RUTE GELAP — pandangan {cx, cy, zoom} dalam kilometer,
   zoom 1 berarti 12 stasiun muat semua di kotak peta.
   ================================================================ */
function petaBatasStasiun() {
  var xs = STASIUN.map(function (s) { return s.x; }), ys = STASIUN.map(function (s) { return s.y; });
  return {
    x0: Math.min.apply(null, xs), x1: Math.max.apply(null, xs),
    y0: Math.min.apply(null, ys), y1: Math.max.apply(null, ys)
  };
}
function petaSkalaMuat(w, h) {
  var b = petaBatasStasiun();
  return Math.min(w / (b.x1 - b.x0 + 13), h / (b.y1 - b.y0 + 11));
}
function petaPandanganAwal() {
  var b = petaBatasStasiun();
  return { cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2, zoom: 1 };
}
/* ubah kilometer jadi piksel kotak peta, dan sebaliknya */
function petaUbah(view, w, h) {
  var s = petaSkalaMuat(w, h) * view.zoom;
  return {
    skala: s,
    ke: function (p) { return [w / 2 + (p[0] - view.cx) * s, h / 2 + (p[1] - view.cy) * s]; },
    dari: function (px, py) { return [view.cx + (px - w / 2) / s, view.cy + (py - h / 2) / s]; }
  };
}

function drawPetaRute(c, w, h, view, pilihan) {
  pilihan = pilihan || {};
  var u = petaUbah(view, w, h);
  c.clearRect(0, 0, w, h);

  /* laut, sungai, jalan besar samar supaya petanya terbaca Jabodetabek */
  gambarLaut(c, u.ke, DUNIA.y0 - 14, "rgba(36,82,110,.50)");
  sapu(c, PANTAI_KM, u.ke, 1.6, "rgba(170,215,235,.55)");
  sapuLapisan(c, SUNGAI_KM, u.ke, 1.3, "rgba(110,175,205,.35)");
  sapuLapisan(c, JALAN_KM, u.ke, 1.3, "rgba(234,226,200,.20)");

  /* rel asli tipis terang di atas panel gelap */
  sapuLapisan(c, REL_KM, u.ke, 3.4, "rgba(10,18,16,.35)");
  sapuLapisan(c, REL_KM, u.ke, 1.7, "rgba(216,233,222,.66)");

  /* garis rute menyala mengikuti rel aslinya */
  if (pilihan.jalur && pilihan.jalur.length > 1) {
    sapu(c, pilihan.jalur, u.ke, 10, "rgba(93,179,240,.30)");
    sapu(c, pilihan.jalur, u.ke, 5, "#4aa3e8");
    sapu(c, pilihan.jalur, u.ke, 2, "#cfeaff");
  }

  var diRute = {};
  (pilihan.berhenti || []).forEach(function (id) { diRute[id] = true; });

  /* titik stasiun */
  STASIUN.forEach(function (st) {
    var p = u.ke([st.x, st.y]);
    var utama = st.id === pilihan.awal || st.id === pilihan.tujuan;
    if (utama) {
      c.fillStyle = "#10181a"; circ(c, p[0], p[1], 9); c.fill();
      c.fillStyle = "#ffffff"; circ(c, p[0], p[1], 6.4); c.fill();
    } else if (diRute[st.id]) {
      c.fillStyle = "#10181a"; circ(c, p[0], p[1], 7); c.fill();
      c.fillStyle = "#8fd0ff"; circ(c, p[0], p[1], 4.6); c.fill();
    } else {
      c.fillStyle = "rgba(16,24,26,.9)"; circ(c, p[0], p[1], 6.2); c.fill();
      c.strokeStyle = "rgba(234,245,236,.9)"; c.lineWidth = 2.2;
      circ(c, p[0], p[1], 6.2); c.stroke();
    }
  });

  /* Label dicari tempatnya satu-satu: stasiun terpilih dulu jadi pil
     besar seperti Drive, sisanya label kecil yang digeser menjauh
     dengan garis penunjuk kalau gugus Jakarta tengah terlalu rapat.
     Tidak ada label yang bertumpuk atau keluar kotak. */
  var terpasang = [];
  function tabrakan(r) {
    if (r.x < 4 || r.y < 4 || r.x + r.w > w - 4 || r.y + r.h > h - 4) return true;
    return terpasang.some(function (q) {
      return r.x < q.x + q.w + 5 && r.x + r.w + 5 > q.x && r.y < q.y + q.h + 4 && r.y + r.h + 4 > q.y;
    });
  }
  function pasangLabel(st, utama) {
    var p = u.ke([st.x, st.y]);
    if (p[0] < -60 || p[0] > w + 60 || p[1] < -40 || p[1] > h + 40) return;
    var teks = utama ? st.name.toUpperCase() : st.name;
    var sempit = w < 440 || h < 250;
    c.font = utama
      ? "800 " + (sempit ? 12.5 : 14.5) + "px 'Baloo 2', 'Nunito', sans-serif"
      : "800 " + (sempit ? 10.5 : 12) + "px 'Nunito', sans-serif";
    var tw = c.measureText(teks).width;
    var lw = tw + (utama ? 28 : 10), lh = utama ? (sempit ? 25 : 29) : (sempit ? 16 : 19);
    var arah0 = (LABEL_ARAH[st.id] || -90) * Math.PI / 180;
    var calon = [];
    [15, 24, 36, 52, 72, 96, 124, 156].forEach(function (jarak) {
      for (var k = 0; k < 12; k++) {
        var sudut = arah0 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * Math.PI / 6;
        calon.push({ jarak: jarak + Math.ceil(k / 2) * 7, sudut: sudut });
      }
    });
    calon.sort(function (a, b) { return a.jarak - b.jarak; });
    var kotak = null, tengah = null;
    for (var i = 0; i < calon.length; i++) {
      var j = calon[i].jarak, a2 = calon[i].sudut;
      var cx = p[0] + Math.cos(a2) * (j + Math.abs(Math.cos(a2)) * lw / 2.4);
      var cy = p[1] + Math.sin(a2) * (j * .9 + Math.abs(Math.sin(a2)) * lh / 2.2);
      var r = { x: cx - lw / 2, y: cy - lh / 2, w: lw, h: lh };
      if (!tabrakan(r)) { kotak = r; tengah = [cx, cy]; break; }
    }
    if (!kotak) return;
    terpasang.push(kotak);
    if (Math.hypot(tengah[0] - p[0], tengah[1] - p[1]) > 26) {
      c.strokeStyle = "rgba(234,245,236,.38)"; c.lineWidth = 1.4; c.lineCap = "round";
      line(c, p[0], p[1], tengah[0], tengah[1]);
    }
    c.textAlign = "center"; c.textBaseline = "middle";
    if (utama) {
      c.fillStyle = "rgba(6,12,14,.45)"; rr(c, kotak.x + 2, kotak.y + 4, lw, lh, 99); c.fill();
      c.fillStyle = "#35506e"; rr(c, kotak.x, kotak.y, lw, lh, 99); c.fill();
      c.fillStyle = "#ffffff";
      c.fillText(teks, tengah[0], tengah[1] + 1.5);
    } else {
      c.lineWidth = 3.5; c.strokeStyle = "rgba(12,20,18,.78)"; c.lineJoin = "round";
      c.strokeText(teks, tengah[0], tengah[1] + .5);
      c.fillStyle = diRute[st.id] ? "#bfe3ff" : "rgba(226,240,231,.94)";
      c.fillText(teks, tengah[0], tengah[1] + .5);
    }
  }
  [pilihan.awal, pilihan.tujuan].forEach(function (id) {
    if (id) pasangLabel(stasiunById(id), true);
  });
  STASIUN.forEach(function (st) {
    if (st.id !== pilihan.awal && st.id !== pilihan.tujuan) pasangLabel(st, false);
  });
}
