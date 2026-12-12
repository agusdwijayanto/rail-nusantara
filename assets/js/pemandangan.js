"use strict";
/* ================================================================
   PEMANDANGAN DARI ATAS — tropis Indonesia: rumput, sawah,
   kelapa, pinus, atap genteng, rel
   ================================================================ */
function drawTropicalGround(c, x, y, w, h, seed) {
  var g = c.createLinearGradient(x, y, x + w * .4, y + h);
  g.addColorStop(0, "#93ba6e"); g.addColorStop(.55, "#84b064"); g.addColorStop(1, "#76a35a");
  c.fillStyle = g; c.fillRect(x, y, w, h);
  var r = mulberry(seed || 7);
  for (var i = 0; i < 30; i++) {
    var px = x + r() * w, py = y + r() * h, rx = w * (.05 + r() * .12), ry = rx * (.30 + r() * .24);
    c.fillStyle = ["rgba(168,198,110,.30)", "rgba(102,150,78,.26)", "rgba(190,205,128,.22)", "rgba(88,138,72,.20)"][i % 4];
    ell(c, px, py, rx, ry, (r() - .5) * .7); c.fill();
  }
  /* rumpun rumput kecil */
  c.lineCap = "round";
  for (var j = 0; j < Math.min(240, w * h / 9000); j++) {
    var gx = x + r() * w, gy = y + r() * h, gs = 3 + r() * 5;
    c.strokeStyle = j % 3 ? "rgba(70,118,58,.55)" : "rgba(180,210,130,.6)";
    c.lineWidth = 1.6;
    line(c, gx, gy, gx - gs * .5, gy - gs);
    line(c, gx, gy, gx + gs * .15, gy - gs * 1.15);
    line(c, gx, gy, gx + gs * .6, gy - gs * .85);
  }
}
function drawSawah(c, x, y, w, h, angle, seed) {
  var r = mulberry(seed || 31);
  c.save(); c.translate(x, y); c.rotate(angle || 0);
  c.fillStyle = "rgba(52,84,46,.35)"; rr(c, -w / 2 + 4, -h / 2 + 6, w, h, 14); c.fill();
  c.save(); rr(c, -w / 2, -h / 2, w, h, 14); c.clip();
  c.fillStyle = "#c9b183"; c.fillRect(-w / 2, -h / 2, w, h);
  var cols = 3 + Math.floor(r() * 2), rows = 2 + Math.floor(r() * 2);
  var greens = ["#7fb85c", "#93c468", "#a9cf74", "#c2d67e", "#6cab52", "#b7d98a"];
  var xs = [-w / 2], ys = [-h / 2], i, j;
  for (i = 1; i < cols; i++) xs.push(-w / 2 + w * i / cols + (r() - .5) * w * .08);
  for (j = 1; j < rows; j++) ys.push(-h / 2 + h * j / rows + (r() - .5) * h * .10);
  xs.push(w / 2); ys.push(h / 2);
  for (i = 0; i < cols; i++) for (j = 0; j < rows; j++) {
    var water = r() < .16;
    c.fillStyle = water ? "#8fc3d4" : greens[Math.floor(r() * greens.length)];
    c.fillRect(xs[i] + 3, ys[j] + 3, xs[i + 1] - xs[i] - 6, ys[j + 1] - ys[j] - 6);
    if (water) {
      c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2; c.lineCap = "round";
      for (var k = 0; k < 3; k++) {
        var wy = lerp(ys[j], ys[j + 1], .25 + k * .25);
        line(c, xs[i] + 12 + r() * 18, wy, xs[i] + 42 + r() * 30, wy);
      }
    } else {
      c.strokeStyle = "rgba(70,120,55,.35)"; c.lineWidth = 1.6;
      for (var m = 1; m < 5; m++) {
        var ly = lerp(ys[j], ys[j + 1], m / 5);
        line(c, xs[i] + 6, ly, xs[i + 1] - 6, ly + (r() - .5) * 4);
      }
    }
  }
  c.restore();
  c.strokeStyle = "rgba(160,132,86,.8)"; c.lineWidth = 3;
  rr(c, -w / 2, -h / 2, w, h, 14); c.stroke();
  c.restore();
}
function drawKebun(c, x, y, w, h, angle, seed) {
  var r = mulberry(seed || 37);
  c.save(); c.translate(x, y); c.rotate(angle || 0);
  c.fillStyle = "rgba(52,84,46,.30)"; rr(c, -w / 2 + 4, -h / 2 + 6, w, h, 14); c.fill();
  c.fillStyle = "#8a6a4a"; rr(c, -w / 2, -h / 2, w, h, 14); c.fill();
  c.save(); rr(c, -w / 2, -h / 2, w, h, 14); c.clip();
  var rows = Math.max(3, Math.round(h / 26));
  for (var j = 0; j < rows; j++) {
    var ry = -h / 2 + h * (j + .5) / rows;
    c.fillStyle = j % 2 ? "#7a5c3e" : "#94744f";
    c.fillRect(-w / 2, ry - h / rows / 2, w, h / rows);
    var n = Math.max(4, Math.round(w / 30));
    for (var i = 0; i < n; i++) {
      var px = -w / 2 + w * (i + .5) / n + (r() - .5) * 6, pr = 8 + r() * 5;
      c.fillStyle = "rgba(40,66,36,.4)"; circ(c, px + 2, ry + 3, pr); c.fill();
      c.fillStyle = ["#3d7a44", "#4c8a4e", "#35703f"][Math.floor(r() * 3)];
      circ(c, px, ry, pr); c.fill();
      c.fillStyle = "rgba(190,220,150,.55)"; circ(c, px - pr * .3, ry - pr * .3, pr * .38); c.fill();
    }
  }
  c.restore();
  c.restore();
}
function drawRiver(c, pts, width) {
  function path() {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (var i = 1; i < pts.length - 1; i++) {
      var mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  }
  c.lineCap = "round"; c.lineJoin = "round";
  c.strokeStyle = "#c9b183"; c.lineWidth = width + 10; path(); c.stroke();
  c.strokeStyle = "#6fb3cc"; c.lineWidth = width; path(); c.stroke();
  c.strokeStyle = "rgba(190,228,242,.85)"; c.lineWidth = Math.max(2, width * .22); path(); c.stroke();
}
function drawMountain(c, x, y, r, seed) {
  var rnd = mulberry(seed || 41);
  var rings = [
    [1, "#4c7a4a"], [.82, "#558552"], [.64, "#3f7050"], [.47, "#356347"], [.31, "#2b5740"], [.17, "#224a38"]
  ];
  c.fillStyle = "rgba(40,70,42,.35)"; ell(c, x + r * .08, y + r * .14, r * 1.02, r * .82); c.fill();
  var base = [];
  for (var i = 0; i < 14; i++) base.push(.78 + rnd() * .34);
  rings.forEach(function (ring, ri) {
    var pts = [];
    for (var j = 0; j < 14; j++) {
      var a = j / 14 * Math.PI * 2 + ri * .12;
      var d = r * ring[0] * base[j];
      pts.push([x + Math.cos(a) * d, y + Math.sin(a) * d * .80]);
    }
    c.fillStyle = ring[1]; poly(c, pts); c.fill();
  });
  /* punggungan + rumpun hutan */
  c.strokeStyle = "rgba(24,52,36,.55)"; c.lineWidth = 2.6; c.lineCap = "round";
  for (var k = 0; k < 7; k++) {
    var a2 = rnd() * Math.PI * 2;
    c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x + Math.cos(a2 + .4) * r * .45, y + Math.sin(a2 + .4) * r * .36,
      x + Math.cos(a2) * r * .86, y + Math.sin(a2) * r * .68);
    c.stroke();
  }
  for (var m = 0; m < 60; m++) {
    var a3 = rnd() * Math.PI * 2, d3 = Math.sqrt(rnd()) * r * .92;
    c.fillStyle = m % 3 ? "rgba(28,66,42,.65)" : "rgba(140,190,120,.55)";
    circ(c, x + Math.cos(a3) * d3, y + Math.sin(a3) * d3 * .80, 3 + rnd() * 5); c.fill();
  }
}
var PINE_GREENS = [
  ["#1f5245", "#286354", "#32735f", "#3d8268"],
  ["#234f4a", "#2b6058", "#357065", "#407e70"],
  ["#1d4d3e", "#255c4b", "#2f6b56", "#3a7a60"]
];
function drawPine(c, x, y, r, seed) {
  var rnd = mulberry(seed || 5);
  var greens = PINE_GREENS[Math.floor(rnd() * 3)];
  var rot = rnd() * Math.PI * 2;
  c.fillStyle = "rgba(40,70,42,.36)";
  ell(c, x + r * .22, y + r * .30, r * 1.02, r * .88); c.fill();
  [[1, 11, greens[0]], [.76, 10, greens[1]], [.52, 9, greens[2]], [.30, 8, greens[3]]].forEach(function (layer, li) {
    var lr = r * layer[0], n = layer[1];
    c.fillStyle = layer[2];
    for (var i = 0; i < n; i++) {
      var a = rot + li * .35 + i / n * Math.PI * 2;
      circ(c, x + Math.cos(a) * lr * .62, y + Math.sin(a) * lr * .62, lr * .44); c.fill();
    }
    circ(c, x, y, lr * .72); c.fill();
  });
  c.fillStyle = "rgba(190,225,175,.5)";
  for (var i = 0; i < 9; i++) {
    var a = rnd() * Math.PI * 2, d = r * (.18 + rnd() * .66);
    circ(c, x + Math.cos(a) * d - r * .08, y + Math.sin(a) * d - r * .08, r * (.04 + rnd() * .05)); c.fill();
  }
  c.fillStyle = "#6e4c2e"; circ(c, x, y, r * .075); c.fill();
}
function drawBroadleaf(c, x, y, r, seed) {
  var rnd = mulberry(seed || 9);
  var palettes = [
    ["#2f6b3e", "#3d7f49", "#4f9455", "#6cab67"],
    ["#356b35", "#478247", "#5b9757", "#7db56e"],
    ["#2b633f", "#39764a", "#4a8a58", "#66a06a"]
  ];
  var g = palettes[Math.floor(rnd() * 3)], rot = rnd() * Math.PI * 2;
  c.fillStyle = "rgba(40,70,42,.36)"; ell(c, x + r * .20, y + r * .28, r * 1.04, r * .90); c.fill();
  [[1, 9, g[0]], [.80, 8, g[1]], [.58, 7, g[2]], [.36, 6, g[3]]].forEach(function (layer, li) {
    var lr = r * layer[0];
    c.fillStyle = layer[2];
    for (var i = 0; i < layer[1]; i++) {
      var a = rot + li * .5 + i / layer[1] * Math.PI * 2 + (rnd() - .5) * .3;
      circ(c, x + Math.cos(a) * lr * .58, y + Math.sin(a) * lr * .58, lr * (.38 + rnd() * .12)); c.fill();
    }
    circ(c, x, y, lr * .70); c.fill();
  });
  c.fillStyle = "rgba(205,235,170,.55)";
  for (var j = 0; j < 12; j++) {
    var a2 = rnd() * Math.PI * 2, d = r * (.15 + rnd() * .7);
    circ(c, x + Math.cos(a2) * d - r * .10, y + Math.sin(a2) * d - r * .10, r * (.045 + rnd() * .055)); c.fill();
  }
  if (rnd() < .26) {
    c.fillStyle = "#e8a13c";
    for (var k = 0; k < 7; k++) {
      var a3 = rnd() * Math.PI * 2, d3 = r * (.3 + rnd() * .6);
      circ(c, x + Math.cos(a3) * d3, y + Math.sin(a3) * d3, Math.max(1.6, r * .055)); c.fill();
    }
  }
}
function drawPalm(c, x, y, r, seed) {
  var rnd = mulberry(seed || 13);
  var rot = rnd() * Math.PI * 2, n = 9 + Math.floor(rnd() * 3);
  c.fillStyle = "rgba(40,70,42,.30)"; ell(c, x + r * .24, y + r * .32, r * .96, r * .78); c.fill();
  c.lineCap = "round";
  for (var layer = 0; layer < 2; layer++) {
    for (var i = 0; i < n; i++) {
      var a = rot + layer * .34 + i / n * Math.PI * 2 + (rnd() - .5) * .18;
      var len = r * (layer ? .74 : 1) * (.88 + rnd() * .22);
      var bend = (rnd() - .5) * .7;
      var mx = x + Math.cos(a + bend * .4) * len * .55, my = y + Math.sin(a + bend * .4) * len * .55;
      var ex = x + Math.cos(a + bend) * len, ey = y + Math.sin(a + bend) * len;
      c.strokeStyle = layer ? "#4f9455" : "#35703f";
      c.lineWidth = Math.max(2.2, r * .11);
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
      c.strokeStyle = layer ? "rgba(120,190,110,.8)" : "rgba(90,160,90,.75)";
      c.lineWidth = Math.max(1.2, r * .045);
      for (var j = 2; j <= 6; j++) {
        var t = j / 7;
        var px = lerp(lerp(x, mx, t), lerp(mx, ex, t), t), py = lerp(lerp(y, my, t), lerp(my, ey, t), t);
        var la = a + bend * t;
        line(c, px, py, px + Math.cos(la + .85) * r * .20, py + Math.sin(la + .85) * r * .20);
        line(c, px, py, px + Math.cos(la - .85) * r * .20, py + Math.sin(la - .85) * r * .20);
      }
    }
  }
  c.fillStyle = "#7a5a34"; circ(c, x, y, r * .13); c.fill();
  c.fillStyle = "#a87f42";
  [[-.12, .05], [.10, -.08], [.05, .13]].forEach(function (o) { circ(c, x + r * o[0], y + r * o[1], r * .085); c.fill(); });
}
function drawTree(c, x, y, r, seed, kind) {
  if (kind === "palm") drawPalm(c, x, y, r, seed);
  else if (kind === "pine") drawPine(c, x, y, r, seed);
  else drawBroadleaf(c, x, y, r, seed);
}
function drawRoof(c, x, y, w, h, angle, color, opts) {
  opts = opts || {};
  c.save(); c.translate(x, y); c.rotate(angle || 0);
  c.fillStyle = "rgba(40,70,42,.38)";
  rr(c, -w / 2 + h * .10, -h / 2 + h * .18, w, h, h * .10); c.fill();
  /* dinding terlihat tipis di tepi */
  c.fillStyle = opts.wall || "#f0e2c8";
  rr(c, -w / 2 - 2, -h / 2 - 2, w + 4, h + 4, h * .09); c.fill();
  /* dua bidang atap genteng */
  c.fillStyle = lite(color, .13);
  c.beginPath();
  c.moveTo(-w / 2, 0); c.lineTo(-w / 2 + h * .16, -h / 2);
  c.lineTo(w / 2 - h * .16, -h / 2); c.lineTo(w / 2, 0); c.closePath(); c.fill();
  c.fillStyle = dark(color, .16);
  c.beginPath();
  c.moveTo(-w / 2, 0); c.lineTo(w / 2, 0);
  c.lineTo(w / 2 - h * .16, h / 2); c.lineTo(-w / 2 + h * .16, h / 2); c.closePath(); c.fill();
  /* baris genteng */
  c.strokeStyle = "rgba(60,30,20,.30)"; c.lineWidth = Math.max(1, h * .022);
  [.18, .36, .54, .72, .88].forEach(function (t) {
    line(c, -w / 2 + h * .16 * t + 3, -h / 2 * t, w / 2 - h * .16 * t - 3, -h / 2 * t);
    line(c, -w / 2 + h * .16 * t + 3, h / 2 * t, w / 2 - h * .16 * t - 3, h / 2 * t);
  });
  c.strokeStyle = "rgba(60,30,20,.16)";
  var tiles = Math.max(5, Math.round(w / 13));
  for (var i = 1; i < tiles; i++) {
    var px = -w / 2 + w * i / tiles;
    line(c, px, -h * .46, px, h * .46);
  }
  /* lumut tipis di sudut atap */
  var r = mulberry(opts.seed || 19);
  c.fillStyle = "rgba(90,140,80,.35)";
  for (var j = 0; j < 3; j++) {
    ell(c, (r() - .5) * w * .82, (r() < .5 ? -1 : 1) * h * (.30 + r() * .14),
      w * (.04 + r() * .05), h * .06, (r() - .5) * .3); c.fill();
  }
  /* bubungan genteng */
  c.strokeStyle = dark(color, .38); c.lineWidth = Math.max(2.6, h * .07); c.lineCap = "round";
  line(c, -w / 2 + 3, 0, w / 2 - 3, 0);
  c.strokeStyle = lite(color, .30); c.lineWidth = Math.max(1.2, h * .028);
  line(c, -w / 2 + 5, -h * .025, w / 2 - 5, -h * .025);
  if (opts.dormers) {
    [-.26, .26].forEach(function (t) {
      c.fillStyle = dark(color, .30);
      rr(c, w * t - w * .055, h * .13, w * .11, h * .24, 4); c.fill();
      c.fillStyle = "#31597a";
      rr(c, w * t - w * .042, h * .16, w * .084, h * .18, 3); c.fill();
      c.fillStyle = "rgba(170,215,240,.85)";
      rr(c, w * t - w * .042, h * .16, w * .030, h * .18, 3); c.fill();
    });
  }
  c.restore();
}
function drawLamp(c, x, y, s) {
  s = s || 1;
  c.fillStyle = "rgba(40,70,42,.35)"; ell(c, x + 4 * s, y + 5 * s, 7 * s, 5 * s); c.fill();
  c.fillStyle = "#33414c"; circ(c, x, y, 6.5 * s); c.fill();
  c.fillStyle = "#ffe0a0"; circ(c, x, y, 4.2 * s); c.fill();
  c.fillStyle = "#fff3d0"; circ(c, x - 1.2 * s, y - 1.2 * s, 1.8 * s); c.fill();
}
function drawCrate(c, x, y, s, angle) {
  c.save(); c.translate(x, y); c.rotate(angle || 0);
  c.fillStyle = "rgba(40,70,42,.36)"; rr(c, -s / 2 + 3, -s / 2 + 5, s, s, 4); c.fill();
  c.fillStyle = "#c69a68"; rr(c, -s / 2, -s / 2, s, s, 4); c.fill();
  c.strokeStyle = "#8a5f3a"; c.lineWidth = Math.max(1.6, s * .07);
  rr(c, -s / 2 + 2.5, -s / 2 + 2.5, s - 5, s - 5, 3); c.stroke();
  line(c, -s / 2 + 3, -s / 2 + 3, s / 2 - 3, s / 2 - 3);
  line(c, s / 2 - 3, -s / 2 + 3, -s / 2 + 3, s / 2 - 3);
  c.restore();
}
function drawBarrel(c, x, y, r, color) {
  c.fillStyle = "rgba(40,70,42,.36)"; circ(c, x + 3, y + 4, r); c.fill();
  c.fillStyle = color || "#7d5533"; circ(c, x, y, r); c.fill();
  c.strokeStyle = "rgba(40,28,18,.55)"; c.lineWidth = Math.max(1.4, r * .12);
  circ(c, x, y, r * .82); c.stroke();
  c.fillStyle = "rgba(255,246,220,.35)"; ell(c, x - r * .2, y - r * .25, r * .42, r * .26, -.4); c.fill();
}
function drawCoalPile(c, x, y, r) {
  c.fillStyle = "rgba(40,70,42,.33)"; ell(c, x + 5, y + 7, r, r * .78); c.fill();
  c.fillStyle = "#232b32"; ell(c, x, y, r, r * .78); c.fill();
  var rnd = mulberry(41);
  for (var i = 0; i < 42; i++) {
    var a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * .9;
    var px = x + Math.cos(a) * r * d, py = y + Math.sin(a) * r * .74 * d, s = r * (.06 + rnd() * .10);
    c.fillStyle = ["#2d363f", "#39434d", "#1d242b"][i % 3];
    poly(c, [[px - s, py + s * .5], [px, py - s], [px + s, py + s * .4], [px + s * .3, py + s]]); c.fill();
  }
}
function drawWaterTower(c, x, y, r) {
  c.fillStyle = "rgba(40,70,42,.38)"; circ(c, x + r * .16, y + r * .22, r); c.fill();
  c.strokeStyle = "#6e4c2e"; c.lineWidth = Math.max(2.4, r * .09); c.lineCap = "round";
  for (var i = 0; i < 6; i++) {
    var a = i / 6 * Math.PI * 2 + .3;
    line(c, x + Math.cos(a) * r * .72, y + Math.sin(a) * r * .72,
            x + Math.cos(a) * r * 1.08, y + Math.sin(a) * r * 1.08);
  }
  c.fillStyle = "#7d5533"; circ(c, x, y, r); c.fill();
  c.fillStyle = "#96683d"; circ(c, x, y, r * .92); c.fill();
  for (var j = 0; j < 12; j++) {
    var a0 = j / 12 * Math.PI * 2, a1 = (j + 1) / 12 * Math.PI * 2;
    c.fillStyle = j % 2 ? "#a84a3a" : "#96402f";
    c.beginPath(); c.moveTo(x, y);
    c.arc(x, y, r * .88, a0, a1); c.closePath(); c.fill();
  }
  c.fillStyle = "#33414c"; circ(c, x, y, r * .10); c.fill();
}

/* ---------- Rel lurus ---------- */
function drawTrackStraight(c, x0, x1, y, gauge, opts) {
  opts = opts || {};
  var ballast = gauge * (opts.ballast || 2.35);
  if (opts.ballast !== 0) {
    c.fillStyle = "rgba(80,96,66,.45)";
    rr(c, x0, y - ballast / 2 + 3, x1 - x0, ballast, ballast * .4); c.fill();
    c.fillStyle = opts.gravel || "#b0a48f";
    rr(c, x0, y - ballast / 2, x1 - x0, ballast, ballast * .4); c.fill();
    var r = mulberry(opts.seed || 61);
    for (var i = 0; i < Math.min(220, (x1 - x0) / 5); i++) {
      c.fillStyle = ["rgba(130,118,96,.6)", "rgba(200,188,162,.7)", "rgba(105,98,82,.55)"][i % 3];
      circ(c, x0 + r() * (x1 - x0), y + (r() - .5) * ballast * .92, 1 + r() * 2.2); c.fill();
    }
    /* rumput liar di tepi balas */
    c.strokeStyle = "rgba(80,130,66,.7)"; c.lineWidth = 1.8; c.lineCap = "round";
    for (var j = 0; j < Math.min(40, (x1 - x0) / 30); j++) {
      var gx = x0 + r() * (x1 - x0), gy = y + (r() < .5 ? -1 : 1) * ballast * (.42 + r() * .08);
      line(c, gx, gy, gx - 3, gy - 6); line(c, gx, gy, gx + 3, gy - 7);
    }
  }
  /* bantalan beton */
  var step = Math.max(13, gauge * .52);
  for (var x = x0 + step * .5; x < x1; x += step) {
    c.fillStyle = Math.round(x / step) % 2 ? "#96917f" : "#8a8574";
    rr(c, x - gauge * .075, y - gauge * .82, gauge * .15, gauge * 1.64, 3); c.fill();
  }
  [-1, 1].forEach(function (s) {
    c.strokeStyle = "#4c4238"; c.lineWidth = Math.max(3, gauge * .13); c.lineCap = "round";
    line(c, x0, y + s * gauge / 2, x1, y + s * gauge / 2);
    c.strokeStyle = "#d6dde0"; c.lineWidth = Math.max(1.4, gauge * .055);
    line(c, x0, y + s * gauge / 2 - gauge * .018, x1, y + s * gauge / 2 - gauge * .018);
  });
}
function drawTrackSegment(c, x0, y0, x1, y1, gauge, opts) {
  var len = Math.hypot(x1 - x0, y1 - y0);
  c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0));
  drawTrackStraight(c, 0, len, 0, gauge, opts);
  c.restore();
}
function drawBufferStop(c, x, y, gauge, angle) {
  c.save(); c.translate(x, y); c.rotate(angle || 0);
  c.fillStyle = "rgba(40,70,42,.38)"; ell(c, 4, 6, gauge * .7, gauge * .3); c.fill();
  c.fillStyle = "#5d4026"; rr(c, -gauge * .12, -gauge * .85, gauge * .24, gauge * 1.7, 4); c.fill();
  c.fillStyle = "#c9503c"; rr(c, -gauge * .30, -gauge * .72, gauge * .18, gauge * 1.44, 4); c.fill();
  c.fillStyle = "#fff3e2"; rr(c, -gauge * .30, -gauge * .20, gauge * .18, gauge * .40, 3); c.fill();
  c.restore();
}
