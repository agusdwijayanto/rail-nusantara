"use strict";
/* ================================================================
   DEPO MEJA PUTAR (pilih kereta) — dari atas
   ================================================================ */
function sectorPath(c, x, y, r0, r1, a0, a1) {
  c.beginPath();
  c.arc(x, y, r1, a0, a1);
  c.arc(x, y, r0, a1, a0, true);
  c.closePath();
}
function stageBox(w, h) {
  /* area adegan bebas panel: meniru variabel layout di CSS */
  var portrait = portraitLayout();
  var compact = !portrait && h <= 540;
  var edge = clamp(w * .024, 12, 32);
  var sideW = portrait ? 0 : clamp(w * .186, 202, 278);
  var dock = clamp(h * .142, 90, 134), control = clamp(h * .096, 46, 78);
  return {
    portrait: portrait, compact: compact,
    left: portrait ? 12 : edge,
    right: portrait ? w - 12 : w - edge - sideW - 14,
    top: portrait ? 0 : clamp(h * .17, 76, 150),
    bottom: portrait ? h : h - dock - control + 16
  };
}
function drawDepot(c, w, h, time) {
  drawTropicalGround(c, 0, 0, w, h, 29);
  var box = stageBox(w, h);
  var cx = box.portrait ? w / 2 : (box.left + box.right) / 2;
  var stageH = box.bottom - box.top;
  var cy = box.top + stageH / 2 + (box.portrait ? 34 : 26);
  var R = box.portrait
    ? Math.min(w * .315, h * .345)
    : Math.min((box.right - box.left) * .30, stageH * .49, 200);
  var gauge = clamp(R * .185, 20, 38);
  var i;

  /* halaman kerikil depo */
  c.fillStyle = "rgba(80,96,66,.45)";
  ell(c, cx, cy + R * .10, R * 2.05, R * 1.42); c.fill();
  c.fillStyle = "#b7ab92";
  ell(c, cx, cy + R * .06, R * 1.98, R * 1.36); c.fill();
  var r = mulberry(37);
  for (i = 0; i < 340; i++) {
    var a = r() * Math.PI * 2, d = Math.sqrt(r());
    c.fillStyle = ["rgba(130,118,96,.6)", "rgba(205,192,164,.75)", "rgba(105,98,82,.55)"][i % 3];
    circ(c, cx + Math.cos(a) * R * 1.94 * d, cy + R * .06 + Math.sin(a) * R * 1.32 * d, 1 + r() * 2.4); c.fill();
  }
  for (i = 0; i < 22; i++) {
    var a2 = r() * Math.PI * 2, d2 = .62 + r() * .38;
    c.fillStyle = i % 2 ? "rgba(110,160,90,.5)" : "rgba(160,140,105,.55)";
    ell(c, cx + Math.cos(a2) * R * 1.9 * d2, cy + Math.sin(a2) * R * 1.3 * d2, 16 + r() * 30, 6 + r() * 5, (r() - .5) * .6); c.fill();
  }

  /* rel kipas ke bangsal */
  var bays = 7, a0 = Math.PI * 1.10, a1 = Math.PI * 1.90;
  var inner = R + Math.max(30, R * .20), outer = inner + clamp(R * .52, 58, 102);
  for (i = 0; i < bays; i++) {
    var ba = lerp(a0 + .10, a1 - .10, i / (bays - 1));
    drawTrackSegment(c,
      cx + Math.cos(ba) * (R - 6), cy + Math.sin(ba) * (R - 6),
      cx + Math.cos(ba) * (inner + 26), cy + Math.sin(ba) * (inner + 26),
      gauge * .92, { seed: 200 + i * 7 });
  }
  /* rel keluar kiri-kanan + sepur simpang bawah */
  drawTrackStraight(c, -20, cx - R + 8, cy, gauge, { seed: 211 });
  drawTrackStraight(c, cx + R - 8, w + 20, cy, gauge, { seed: 223 });
  var sidingY = cy + R * 1.18;
  if (sidingY < h - 16) {
    drawTrackSegment(c, -20, sidingY + R * .16, cx - R * .35, cy + R * .94, gauge * .92, { seed: 227 });
    drawTrackStraight(c, cx + R * .55, w + 20, sidingY, gauge * .92, { seed: 229 });
  }

  /* bangsal lokomotif melengkung */
  c.fillStyle = "rgba(40,70,42,.42)";
  sectorPath(c, cx + 6, cy + 10, inner - 4, outer + 4, a0, a1); c.fill();
  c.fillStyle = "#e3d3b8";
  sectorPath(c, cx, cy, inner - 5, outer + 5, a0 - .012, a1 + .012); c.fill();
  var roofG = c.createRadialGradient(cx, cy, inner, cx, cy, outer);
  roofG.addColorStop(0, "#7c382a"); roofG.addColorStop(.45, "#a84a3a");
  roofG.addColorStop(.78, "#96402f"); roofG.addColorStop(1, "#7c382a");
  c.fillStyle = roofG;
  sectorPath(c, cx, cy, inner, outer, a0, a1); c.fill();
  /* garis sirap melingkar + sekat tiap petak */
  c.strokeStyle = "rgba(60,36,28,.35)"; c.lineWidth = 2;
  [.22, .45, .68, .88].forEach(function (t) {
    c.beginPath(); c.arc(cx, cy, lerp(inner, outer, t), a0 + .01, a1 - .01); c.stroke();
  });
  for (i = 0; i <= bays; i++) {
    var sa = lerp(a0, a1, i / bays);
    c.strokeStyle = "rgba(60,36,28,.55)"; c.lineWidth = 3;
    line(c, cx + Math.cos(sa) * inner, cy + Math.sin(sa) * inner,
            cx + Math.cos(sa) * outer, cy + Math.sin(sa) * outer);
  }
  /* jendela atap + cerobong asap tiap petak */
  for (i = 0; i < bays; i++) {
    var ba2 = lerp(a0 + .10, a1 - .10, i / (bays - 1));
    var midR = lerp(inner, outer, .58);
    c.save();
    c.translate(cx + Math.cos(ba2) * midR, cy + Math.sin(ba2) * midR);
    c.rotate(ba2 + Math.PI / 2);
    var sw = Math.min(58, R * .30), sh = (outer - inner) * .34;
    c.fillStyle = "rgba(40,28,22,.45)"; rr(c, -sw / 2 + 2, -sh / 2 + 3, sw, sh, 6); c.fill();
    var gg = c.createLinearGradient(0, -sh / 2, 0, sh / 2);
    gg.addColorStop(0, "#7fb2d4"); gg.addColorStop(.5, "#31597a"); gg.addColorStop(1, "#22425c");
    c.fillStyle = gg; rr(c, -sw / 2, -sh / 2, sw, sh, 6); c.fill();
    c.strokeStyle = "rgba(230,242,248,.8)"; c.lineWidth = 2;
    for (var j = 1; j < 4; j++) line(c, -sw / 2 + sw * j / 4, -sh / 2 + 2, -sw / 2 + sw * j / 4, sh / 2 - 2);
    line(c, -sw / 2 + 2, 0, sw / 2 - 2, 0);
    c.restore();
    var chR = lerp(inner, outer, .86);
    var chx = cx + Math.cos(ba2) * chR, chy = cy + Math.sin(ba2) * chR;
    c.fillStyle = "#5d4a40"; circ(c, chx, chy, Math.max(6, R * .045)); c.fill();
    c.fillStyle = "#2b211c"; circ(c, chx, chy, Math.max(3.5, R * .027)); c.fill();
  }
  /* lumut tipis di atap genteng bangsal */
  c.fillStyle = "rgba(90,140,80,.38)";
  var sr = mulberry(53);
  for (i = 0; i < 30; i++) {
    var sa2 = lerp(a0 + .04, a1 - .04, sr());
    var sR = lerp(inner + 8, outer - 8, sr());
    ell(c, cx + Math.cos(sa2) * sR, cy + Math.sin(sa2) * sR,
        10 + sr() * 20, 4.5 + sr() * 5, sa2 + Math.PI / 2); c.fill();
  }
  c.strokeStyle = "rgba(70,32,24,.8)"; c.lineWidth = Math.max(5, R * .04); c.lineCap = "round";
  c.beginPath(); c.arc(cx, cy, lerp(inner, outer, .965), a0 + .02, a1 - .02); c.stroke();
  /* pintu petak toska gelap */
  for (i = 0; i < bays; i++) {
    var da = lerp(a0 + .10, a1 - .10, i / (bays - 1));
    c.save();
    c.translate(cx + Math.cos(da) * (inner + 3), cy + Math.sin(da) * (inner + 3));
    c.rotate(da + Math.PI / 2);
    var dw = gauge * 2.15;
    c.fillStyle = "#1e3a38"; rr(c, -dw / 2, -7, dw, 17, 4); c.fill();
    c.fillStyle = i === 3 ? "#14201f" : "#2b5a52";
    rr(c, -dw / 2 + 3, -5, dw - 6, 13, 3); c.fill();
    c.strokeStyle = "rgba(220,240,235,.5)"; c.lineWidth = 2;
    line(c, 0, -5, 0, 8);
    c.fillStyle = "#f0e2c8"; rr(c, -dw / 2 - 2, -11, dw + 4, 6, 3); c.fill();
    c.restore();
  }

  /* lubang meja putar */
  c.fillStyle = "rgba(40,70,42,.45)"; circ(c, cx + 4, cy + 8, R + 7); c.fill();
  c.fillStyle = "#8a8574"; circ(c, cx, cy, R + 7); c.fill();
  c.fillStyle = "#a89f8a"; circ(c, cx, cy, R); c.fill();
  c.fillStyle = "#b7ae98"; circ(c, cx, cy, R * .94); c.fill();
  var pr = mulberry(59);
  for (i = 0; i < 200; i++) {
    var pa = pr() * Math.PI * 2, pd = Math.sqrt(pr()) * R * .92;
    c.fillStyle = ["rgba(130,118,96,.6)", "rgba(205,192,164,.7)", "rgba(105,98,82,.55)"][i % 3];
    circ(c, cx + Math.cos(pa) * pd, cy + Math.sin(pa) * pd, 1 + pr() * 2.4); c.fill();
  }
  c.fillStyle = "rgba(110,160,90,.45)";
  for (i = 0; i < 12; i++) {
    var pa2 = pr() * Math.PI * 2, pd2 = R * (.45 + pr() * .48);
    ell(c, cx + Math.cos(pa2) * pd2, cy + Math.sin(pa2) * pd2, 9 + pr() * 15, 4 + pr() * 4, pa2); c.fill();
  }
  /* rel lingkar lubang */
  c.strokeStyle = "#46525c"; c.lineWidth = 4;
  circ(c, cx, cy, R * .905); c.stroke();
  c.strokeStyle = "#c2d2dc"; c.lineWidth = 1.8;
  circ(c, cx, cy, R * .905); c.stroke();
  c.strokeStyle = "rgba(90,108,120,.55)"; c.lineWidth = 2.4;
  for (i = 0; i < 36; i++) {
    var ta = i / 36 * Math.PI * 2;
    line(c, cx + Math.cos(ta) * R * .865, cy + Math.sin(ta) * R * .865,
            cx + Math.cos(ta) * R * .945, cy + Math.sin(ta) * R * .945);
  }

  /* jembatan meja putar: berputar dengan tombol putar dan Stop */
  var bridgeW = gauge * 2.55;
  c.save();
  c.translate(cx, cy); c.rotate(state.turnAngle); c.translate(-cx, -cy);
  c.fillStyle = "rgba(60,85,105,.45)";
  rr(c, cx - R + 4, cy - bridgeW / 2 + 7, R * 2 - 4, bridgeW, 10); c.fill();
  c.fillStyle = "#3d5a52";
  rr(c, cx - R + 2, cy - bridgeW / 2, R * 2 - 4, bridgeW, 10); c.fill();
  c.fillStyle = "#4c6f64";
  rr(c, cx - R + 8, cy - bridgeW / 2 + 5, R * 2 - 16, bridgeW - 10, 8); c.fill();
  c.strokeStyle = "rgba(20,40,36,.55)"; c.lineWidth = 2.4;
  for (i = 1; i < 10; i++) {
    var bx = cx - R + R * 2 * i / 10;
    line(c, bx, cy - bridgeW / 2 + 6, bx, cy + bridgeW / 2 - 6);
  }
  [-1, 1].forEach(function (s) {
    c.strokeStyle = "#d8e4e0"; c.lineWidth = 2.6; c.lineCap = "round";
    line(c, cx - R + 12, cy + s * (bridgeW / 2 - 4), cx + R - 12, cy + s * (bridgeW / 2 - 4));
    c.lineWidth = 1.8;
    for (var j = 0; j <= 12; j++) {
      var px = lerp(cx - R + 16, cx + R - 16, j / 12);
      line(c, px, cy + s * (bridgeW / 2 - 4), px, cy + s * (bridgeW / 2 - 11));
    }
  });
  drawTrackStraight(c, cx - R + 4, cx + R - 4, cy, gauge, { ballast: 0, seed: 233 });
  c.fillStyle = "#26303a"; circ(c, cx, cy, gauge * .42); c.fill();
  c.fillStyle = "#8fa3ae"; circ(c, cx, cy, gauge * .20); c.fill();
  /* kabin operator kecil di ujung jembatan */
  drawRoof(c, cx + R * .80, cy - bridgeW * .78, Math.max(34, R * .24), Math.max(26, R * .17), 0,
    "#a84a3a", { seed: 239 });
  c.restore();

  /* perabot depo */
  var u = clamp(R / 190, .55, 1.08);
  drawWaterTower(c, box.left + 52 * u + 14, cy + R * .72, 34 * u);
  drawCoalPile(c, box.right - 58 * u, cy + R * .82, 46 * u);
  drawCrate(c, box.right - 118 * u, cy + R * .95, 30 * u, .25);
  drawCrate(c, box.right - 92 * u, cy + R * 1.08, 23 * u, -.15);
  drawBarrel(c, box.left + 118 * u, cy + R * .98, 12 * u);
  drawBarrel(c, box.left + 144 * u, cy + R * 1.06, 10 * u, "#2f5d84");
  [[-.82, .62], [.82, .62], [-1.08, -.18], [1.08, -.18]].forEach(function (p) {
    drawLamp(c, cx + p[0] * R * 1.18, cy + p[1] * R, u * 1.1);
  });
  /* gerbong parkir di sepur simpang kanan */
  if (sidingY < h - 30 && !box.portrait) {
    c.save(); c.translate(cx + R * 1.45, sidingY);
    drawWagon(c, ALL_WAGONS.g1, Math.min(150, R * .86), gauge * 1.55);
    c.restore();
  }
  /* kelapa dan pohon rindang di tepi depo */
  [[26, 40, 34, "palm"], [92, 18, 28, "broad"], [w - 30, 34, 36, "broad"], [w - 102, 14, 27, "palm"],
   [20, h - 26, 34, "broad"], [w - 24, h - 20, 32, "palm"], [box.left + 18, cy - R * 1.05, 30, "palm"],
   [box.right + 26, cy - R * 1.02, 29, "broad"]].forEach(function (t, ti) {
    if (!box.portrait || ti < 6) drawTree(c, t[0], t[1], t[2] * clamp(u + .25, .7, 1.15), 4000 + ti * 31, t[3]);
  });

  /* kereta terpilih masuk dari kiri; di langkah kereta kedua
     yang dipratinjau calon kepala keduanya */
  var e = state.langkahKereta === "kedua" && state.keduaPilihanId
    ? engineById(state.keduaPilihanId) : selectedEngine();
  if (!e) return null;
  /* paket dua gerbong menyatu lebih panjang dari meja putarnya,
     pratinjaunya dipaskan selebar jembatan, bukan meluber */
  var L = (R * 2 - 18) * Math.min(1.04, e.length / 19.5);
  var Wd = clamp(R * .305, 37, 64);
  var t = reducedMotion ? 1 : clamp((time - state.engineIntroAt) / 780, 0, 1);
  var ease = 1 - Math.pow(1 - t, 3);
  var offset = -(1 - ease) * R * 1.15;
  c.save();
  c.translate(cx, cy); c.rotate(state.turnAngle); c.translate(offset, 0);
  var info = drawEngine(c, e, L, Wd);
  c.restore();
  if (keretaPaket(e)) return null;   /* listrik, tidak berasap */
  var smokeD = offset + (info && info.chimneyX || 0);
  return {
    x: cx + Math.cos(state.turnAngle) * smokeD,
    y: cy + Math.sin(state.turnAngle) * smokeD,
    kind: e.kind, scale: Wd / 58
  };
}
