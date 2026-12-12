"use strict";
/* ================================================================
   PETA JABODETABEK (menu + jelajahi) — dunia 1600 x 1000, dari atas.
   Nama stasiun asli, posisi kira-kira sesuai arah sebenarnya:
   laut dan Jakarta Kota di utara, Bogor di selatan, Bekasi dan
   Cikarang di timur, Tangerang dan Serpong di barat.
   ================================================================ */
var WORLD = { w: 1600, h: 1000 };
var STATIONS = [
  { id: "jakarta-kota", name: "Jakarta Kota", x: 770, y: 188, angle: 0, label: [6, -60], roof: "#a84a3a" },
  { id: "duri", name: "Duri", x: 655, y: 242, angle: .55, label: [-76, -44], roof: "#96402f" },
  { id: "gambir", name: "Gambir", x: 808, y: 292, angle: 1.35, label: [82, -38], roof: "#7d4a3a" },
  { id: "tanah-abang", name: "Tanah Abang", x: 685, y: 372, angle: .85, label: [-104, 16], roof: "#a84a3a" },
  { id: "manggarai", name: "Manggarai", x: 858, y: 442, angle: .25, label: [34, 72], roof: "#96402f" },
  { id: "jatinegara", name: "Jatinegara", x: 978, y: 396, angle: -.08, label: [14, -66], roof: "#a84a3a" },
  { id: "bekasi", name: "Bekasi", x: 1162, y: 376, angle: -.05, label: [0, -64], roof: "#96402f" },
  { id: "cikarang", name: "Cikarang", x: 1412, y: 350, angle: -.06, label: [0, -64], roof: "#a84a3a" },
  { id: "depok", name: "Depok", x: 838, y: 656, angle: 1.52, label: [88, -4], roof: "#96402f" },
  { id: "bogor", name: "Bogor", x: 818, y: 856, angle: 1.52, label: [92, 2], roof: "#a84a3a" },
  { id: "tangerang", name: "Tangerang", x: 305, y: 286, angle: .22, label: [8, 74], roof: "#96402f" },
  { id: "serpong", name: "Serpong", x: 388, y: 576, angle: .72, label: [-10, 74], roof: "#a84a3a" }
];
var MAP_LINES = [
  /* Cikarang - Bekasi - Jatinegara - lingkar utara - Jakarta Kota */
  [[1560, 338], [1412, 350], [1285, 362], [1162, 376], [1065, 390], [978, 396], [942, 308], [872, 222], [770, 188]],
  /* Jakarta Kota - Gambir - Manggarai - Depok - Bogor */
  [[770, 188], [792, 238], [808, 292], [828, 366], [858, 442], [848, 548], [838, 656], [828, 758], [818, 856]],
  /* Lingkar: Jakarta Kota - Duri - Tanah Abang - Manggarai - Jatinegara */
  [[770, 188], [706, 206], [655, 242], [654, 308], [685, 372], [762, 426], [858, 442], [920, 424], [978, 396]],
  /* Duri - Tangerang */
  [[655, 242], [542, 230], [422, 254], [305, 286]],
  /* Tanah Abang - Serpong, lanjut ke barat daya */
  [[685, 372], [602, 442], [482, 512], [388, 576], [292, 668], [228, 748]]
];
function catmull(p0, p1, p2, p3, t) {
  var t2 = t * t, t3 = t2 * t;
  return [
    0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
    0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
  ];
}
function samplePath(pts) {
  var n = pts.length;
  var ext = [[2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]]].concat(pts)
    .concat([[2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]]]);
  var raw = [];
  for (var i = 1; i < ext.length - 2; i++)
    for (var j = 0; j < 36; j++) raw.push(catmull(ext[i - 1], ext[i], ext[i + 1], ext[i + 2], j / 36));
  raw.push(pts[n - 1]);
  var out = [], s = 0;
  raw.forEach(function (p, k) {
    if (k) s += Math.hypot(p[0] - raw[k - 1][0], p[1] - raw[k - 1][1]);
    out.push({ x: p[0], y: p[1], s: s });
  });
  out.forEach(function (p, k) {
    var a = out[Math.max(0, k - 2)], b = out[Math.min(out.length - 1, k + 2)];
    var dx = b.x - a.x, dy = b.y - a.y, m = Math.hypot(dx, dy) || 1;
    p.tx = dx / m; p.ty = dy / m; p.angle = Math.atan2(dy, dx);
  });
  return out;
}
var MAP_LINE_SAMPLES = MAP_LINES.map(samplePath);
function distToTrack(x, y) {
  var bd = 1e12;
  MAP_LINE_SAMPLES.forEach(function (samples) {
    for (var i = 0; i < samples.length; i += 3) {
      var p = samples[i], d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y);
      if (d < bd) bd = d;
    }
  });
  return Math.sqrt(bd);
}
var COAST = [[-220, 158], [120, 122], [400, 142], [680, 108], [960, 132], [1240, 104], [1500, 126], [1820, 98]];
function coastY(x) {
  for (var i = 1; i < COAST.length; i++) {
    if (x <= COAST[i][0]) {
      var a = COAST[i - 1], b = COAST[i];
      return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0]));
    }
  }
  return 100;
}
var MAP_TREES = [], MAP_HOUSES = [];
(function scatter() {
  var r = mulberry(20261212);
  function free(x, y, trackD, stationD) {
    if (x < 20 || x > 1580 || y < coastY(x) + 26 || y > 982) return false;
    if (distToTrack(x, y) < trackD) return false;
    return !STATIONS.some(function (st) { return Math.hypot(st.x - x, st.y - y) < stationD; });
  }
  /* kelapa di sepanjang pantai utara */
  for (var i = 0; i < 64; i++) {
    var px = 30 + r() * 1540, py = coastY(px) + 30 + r() * 62;
    if (free(px, py, 46, 82)) MAP_TREES.push({ x: px, y: py, r: 20 + r() * 10, seed: 600 + i * 17, kind: "palm" });
  }
  /* rumpun pohon rindang dan kelapa di dataran */
  var clusters = [
    [150, 420], [470, 360], [540, 640], [180, 760], [470, 850], [1080, 560],
    [1300, 620], [1490, 520], [1120, 800], [1360, 860], [980, 220], [1240, 220],
    [430, 180], [140, 600], [660, 760], [1020, 700], [1520, 760], [560, 470]
  ];
  clusters.forEach(function (cl, ci) {
    var n = 13 + Math.floor(r() * 10);
    for (var j = 0; j < n; j++) {
      var x = cl[0] + (r() + r() - 1) * 170, y = cl[1] + (r() + r() - 1) * 120;
      if (!free(x, y, 48, 88)) continue;
      MAP_TREES.push({
        x: x, y: y, r: 17 + r() * 14, seed: 1000 + ci * 97 + j * 13,
        kind: r() < .30 ? "palm" : "broad"
      });
    }
  });
  /* pinus di kaki gunung selatan */
  [[610, 880], [990, 900], [720, 960], [1120, 950], [520, 960]].forEach(function (cl, ci) {
    for (var j = 0; j < 18; j++) {
      var x = cl[0] + (r() + r() - 1) * 180, y = cl[1] + (r() + r() - 1) * 95;
      if (!free(x, y, 50, 92)) continue;
      MAP_TREES.push({ x: x, y: y, r: 16 + r() * 12, seed: 2400 + ci * 83 + j * 11, kind: "pine" });
    }
  });
  /* rumah atap genteng merah: rapat di Jakarta, kampung di stasiun lain */
  var roofs = ["#a84a3a", "#96402f", "#b85c42", "#8a4a34", "#c47f3a", "#7d5a48", "#5d6a72"];
  var towns = [
    { x: 790, y: 330, n: 30, spread: 210, small: true },
    { x: 700, y: 250, n: 12, spread: 130, small: true },
    { x: 950, y: 470, n: 10, spread: 120, small: true },
    { x: 1162, y: 460, n: 9, spread: 115 },
    { x: 1412, y: 440, n: 8, spread: 105 },
    { x: 305, y: 380, n: 9, spread: 110 },
    { x: 440, y: 650, n: 7, spread: 95 },
    { x: 920, y: 700, n: 8, spread: 100 },
    { x: 900, y: 880, n: 8, spread: 100 },
    { x: 720, y: 600, n: 6, spread: 85 }
  ];
  towns.forEach(function (t, ti) {
    var placed = 0, tries = 0;
    while (placed < t.n && tries < 320) {
      tries++;
      var x = t.x + (r() + r() - 1) * t.spread, y = t.y + (r() + r() - 1) * t.spread * .74;
      if (!free(x, y, 58, 76)) continue;
      if (MAP_HOUSES.some(function (h) { return Math.hypot(h.x - x, h.y - y) < (t.small ? 46 : 58); })) continue;
      MAP_HOUSES.push({
        x: x, y: y,
        w: (t.small ? 38 : 48) + r() * 24, h: (t.small ? 28 : 34) + r() * 13,
        angle: (r() - .5) * .8 + (ti % 2 ? .18 : -.08),
        roof: roofs[Math.floor(r() * roofs.length)], seed: 3000 + ti * 131 + placed * 17
      });
      placed++;
    }
  });
})();

function strokeSamples(c, samples, width, color, offset) {
  c.strokeStyle = color; c.lineWidth = width; c.lineCap = "round"; c.lineJoin = "round";
  c.beginPath();
  samples.forEach(function (p, i) {
    var x = p.x + p.ty * (offset || 0), y = p.y - p.tx * (offset || 0);
    if (i === 0) c.moveTo(x, y); else c.lineTo(x, y);
  });
  c.stroke();
}
function drawMap(c, opts) {
  opts = opts || {};
  drawTropicalGround(c, -200, -200, WORLD.w + 400, WORLD.h + 400, 11);
  var i, r;

  /* gunung hijau di selatan Bogor */
  drawMountain(c, 590, 965, 190, 501);
  drawMountain(c, 1010, 975, 210, 537);
  drawMountain(c, 800, 1075, 175, 571);
  drawMountain(c, 1330, 1010, 145, 601);
  drawMountain(c, 300, 1020, 135, 631);

  /* sawah dan kebun */
  [
    [1220, 235, 300, 130, -.06, 101], [1460, 610, 260, 170, .10, 103],
    [1080, 660, 280, 160, -.12, 107], [170, 470, 240, 150, .14, 109],
    [480, 760, 260, 150, -.08, 113], [660, 860, 200, 120, .16, 127],
    [985, 820, 190, 115, -.14, 131], [1300, 840, 280, 150, .05, 137],
    [430, 180, 190, 90, -.04, 139], [1500, 230, 210, 105, .08, 149]
  ].forEach(function (f) { drawSawah(c, f[0], f[1], f[2], f[3], f[4], f[5]); });
  [
    [210, 820, 230, 140, .12, 151], [570, 560, 190, 120, -.18, 157],
    [1180, 540, 200, 115, .08, 163], [720, 720, 160, 105, .20, 167],
    [150, 250, 170, 105, -.10, 173]
  ].forEach(function (f) { drawKebun(c, f[0], f[1], f[2], f[3], f[4], f[5]); });

  /* sungai ke laut utara */
  drawRiver(c, [[735, 1030], [748, 920], [772, 815], [752, 705], [778, 600], [758, 495], [782, 395], [760, 285], [728, 190], [716, 96]], 15);
  drawRiver(c, [[500, 1030], [452, 880], [402, 735], [330, 620], [282, 480], [238, 350], [252, 220], [232, 110]], 13);
  drawRiver(c, [[1325, 1030], [1365, 850], [1315, 680], [1352, 520], [1330, 400], [1372, 260], [1358, 100]], 14);

  /* laut Jawa dan pantai di utara */
  function coastPath() {
    c.beginPath(); c.moveTo(COAST[0][0], COAST[0][1]);
    for (var j = 1; j < COAST.length - 1; j++) {
      var mx = (COAST[j][0] + COAST[j + 1][0]) / 2, my = (COAST[j][1] + COAST[j + 1][1]) / 2;
      c.quadraticCurveTo(COAST[j][0], COAST[j][1], mx, my);
    }
    c.lineTo(COAST[COAST.length - 1][0], COAST[COAST.length - 1][1]);
  }
  c.strokeStyle = "#e8d3a0"; c.lineWidth = 24; c.lineCap = "round";
  coastPath(); c.stroke();
  var sg = c.createLinearGradient(0, -200, 0, 150);
  sg.addColorStop(0, "#2e7fa8"); sg.addColorStop(.6, "#4b9bbd"); sg.addColorStop(1, "#79bcd2");
  c.fillStyle = sg;
  coastPath(); c.lineTo(1820, -220); c.lineTo(-220, -220); c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = 5;
  coastPath(); c.stroke();
  c.strokeStyle = "rgba(255,255,255,.72)"; c.lineWidth = 3.4; c.lineCap = "round";
  r = mulberry(23);
  for (i = 0; i < 42; i++) {
    var wx = r() * 1600, wy = coastY(wx) - 22 - r() * 95;
    c.beginPath();
    c.arc(wx, wy, 14, Math.PI * 1.08, Math.PI * 1.62);
    c.arc(wx + 25, wy, 14, Math.PI * 1.08, Math.PI * 1.62);
    c.stroke();
  }
  /* perahu nelayan dari atas */
  [[520, 52, .3, "#c9503c"], [1120, 44, -.2, "#2f6cab"], [1450, 66, .5, "#1f6b4a"]].forEach(function (b) {
    c.save(); c.translate(b[0], b[1]); c.rotate(b[2]);
    c.fillStyle = "rgba(30,90,120,.5)"; ell(c, 4, 8, 52, 17); c.fill();
    c.fillStyle = b[3];
    c.beginPath();
    c.moveTo(-50, 0);
    c.quadraticCurveTo(-34, -16, 6, -15);
    c.quadraticCurveTo(42, -13, 58, 0);
    c.quadraticCurveTo(42, 13, 6, 15);
    c.quadraticCurveTo(-34, 16, -50, 0);
    c.closePath(); c.fill();
    c.fillStyle = "#f2e3c2";
    c.beginPath();
    c.moveTo(-41, 0);
    c.quadraticCurveTo(-28, -11, 6, -10);
    c.quadraticCurveTo(36, -9, 48, 0);
    c.quadraticCurveTo(36, 9, 6, 10);
    c.quadraticCurveTo(-28, 11, -41, 0);
    c.closePath(); c.fill();
    drawRoof(c, -6, 0, 36, 20, 0, "#2f5d84", { seed: 811 });
    c.fillStyle = "#6e4c2e"; circ(c, 30, 0, 3.6); c.fill();
    c.restore();
  });

  /* jalan raya tipis antar kota */
  c.lineCap = "round"; c.lineJoin = "round";
  [
    [[305, 330], [520, 330], [700, 450], [900, 500], [1162, 470], [1412, 450], [1580, 440]],
    [[790, 460], [790, 620], [780, 800], [760, 920]],
    [[388, 640], [560, 680], [760, 700]]
  ].forEach(function (pts) {
    var samples = samplePath(pts);
    strokeSamples(c, samples, 15, "rgba(216,198,164,.85)");
    strokeSamples(c, samples, 3, "rgba(255,250,235,.9)");
  });

  /* semua jalur rel */
  MAP_LINE_SAMPLES.forEach(function (samples) {
    strokeSamples(c, samples, 38, "rgba(80,96,66,.45)");
    strokeSamples(c, samples, 33, "#b0a48f");
  });
  MAP_LINE_SAMPLES.forEach(function (samples) {
    var nextS = 6;
    samples.forEach(function (p) {
      if (p.s < nextS) return;
      nextS = p.s + 17;
      c.save(); c.translate(p.x, p.y); c.rotate(p.angle);
      c.fillStyle = Math.round(p.s / 17) % 2 ? "#96917f" : "#8a8574";
      rr(c, -3.2, -14, 6.4, 28, 3); c.fill();
      c.restore();
    });
    [-8, 8].forEach(function (o) {
      strokeSamples(c, samples, 4.2, "#4c4238", o);
      strokeSamples(c, samples, 1.8, "#d6dde0", o);
    });
  });

  /* peron dan bangunan stasiun kecil */
  STATIONS.forEach(function (st, si) {
    c.save(); c.translate(st.x, st.y); c.rotate(st.angle);
    c.fillStyle = "rgba(40,70,42,.35)"; rr(c, -54 + 3, 14 + 5, 108, 23, 8); c.fill();
    c.fillStyle = "#b98a58"; rr(c, -54, 14, 108, 23, 8); c.fill();
    c.fillStyle = "#cfa06d"; rr(c, -54, 16, 108, 19, 7); c.fill();
    c.fillStyle = "#f4e3bc"; c.fillRect(-50, 16, 100, 4);
    c.strokeStyle = "rgba(122,84,48,.5)"; c.lineWidth = 2;
    for (var px = -44; px <= 44; px += 15) line(c, px, 18, px, 35);
    /* kanopi peron */
    c.fillStyle = "rgba(40,70,42,.35)"; rr(c, -39 + 3, 22 + 5, 78, 20, 7); c.fill();
    c.fillStyle = bodyGrad(c, 22, "#1f6b4a", .16);
    c.save(); c.translate(0, 32); rr(c, -39, -10, 78, 20, 7); c.fill(); c.restore();
    c.strokeStyle = "rgba(14,44,30,.55)"; c.lineWidth = 2;
    for (var cx2 = -28; cx2 <= 28; cx2 += 14) line(c, cx2, 24, cx2, 40);
    c.restore();
    /* bangunan di sisi peron, digeser searah normal rel */
    var bx = st.x - Math.sin(st.angle) * 64, by = st.y + Math.cos(st.angle) * 64;
    drawRoof(c, bx, by, 70, 38, st.angle, st.roof, { seed: 700 + si * 41, dormers: true });
    [-58, 58].forEach(function (along) {
      drawLamp(c,
        st.x + Math.cos(st.angle) * along - Math.sin(st.angle) * 44,
        st.y + Math.sin(st.angle) * along + Math.cos(st.angle) * 44, 1.05);
    });
    c.fillStyle = "#ffffff"; circ(c, st.x, st.y, 10); c.fill();
    c.fillStyle = "#d6453a"; circ(c, st.x, st.y, 6.5); c.fill();
  });

  /* rumah lalu pohon, diurut dari atas ke bawah */
  MAP_HOUSES.forEach(function (h) { drawRoof(c, h.x, h.y, h.w, h.h, h.angle, h.roof, { seed: h.seed }); });
  MAP_TREES.slice().sort(function (a, b) { return a.y - b.y; })
    .forEach(function (t) { drawTree(c, t.x, t.y, t.r, t.seed, t.kind); });

  /* kereta kecil di jalur Bekasi dan KRL dekat Depok */
  if (opts.train !== false) {
    c.strokeStyle = "#20272d"; c.lineWidth = 4; c.lineCap = "round";
    line(c, 1246, 366, 1276, 364);
    c.save(); c.translate(1204, 368); c.rotate(-.05);
    drawWagon(c, ALL_WAGONS.p1, 88, 29); c.restore();
    c.save(); c.translate(1320, 361); c.rotate(-.05);
    drawEngine(c, engineById("cc201"), 92, 30); c.restore();
    c.save(); c.translate(843, 562); c.rotate(Math.PI / 2 + .04);
    drawEngine(c, engineById("jr205"), 96, 30); c.restore();
  }

  if (opts.labels) {
    STATIONS.forEach(function (st) {
      c.font = "800 25px 'Baloo 2', 'Nunito', sans-serif";
      var tw = c.measureText(st.name).width, w = tw + 50, h = 43;
      var x = st.x + st.label[0], y = st.y + st.label[1];
      c.strokeStyle = "rgba(35,65,45,.6)"; c.lineWidth = 3; c.lineCap = "round";
      line(c, x, y, st.x, st.y);
      c.fillStyle = "rgba(30,60,40,.35)"; rr(c, x - w / 2 + 2, y - h / 2 + 5, w, h, 14); c.fill();
      c.fillStyle = "#ffffff"; rr(c, x - w / 2, y - h / 2, w, h, 14); c.fill();
      c.fillStyle = "#d6453a"; circ(c, x - w / 2 + 21, y, 7.5); c.fill();
      c.fillStyle = "#fff"; circ(c, x - w / 2 + 21, y, 3.4); c.fill();
      c.fillStyle = "#1d2b26"; c.textAlign = "left"; c.textBaseline = "middle";
      c.fillText(st.name, x - w / 2 + 37, y + 2);
    });
  }
}
