"use strict";
/* ================================================================
   STASIUN (pilih gerbong) — dari atas, rel lurus
   ================================================================ */
function drawStationScene(c, w, h, time) {
  drawTropicalGround(c, 0, 0, w, h, 31);
  var box = stageBox(w, h);
  var stageH = box.bottom - box.top;
  var u = clamp(stageH / 400, .56, 1.1);
  var trackY = box.top + stageH * (box.portrait ? .635 : .68);
  var i;

  /* gunung hijau di belakang Bogor */
  c.save(); c.globalAlpha = .62;
  drawMountain(c, box.left + (box.right - box.left) * .14, box.top - 26 * u, 132 * u, 901);
  drawMountain(c, box.left + (box.right - box.left) * .74, box.top - 38 * u, 155 * u, 937);
  c.restore();
  if (!box.portrait) drawSawah(c, w - 90 * u, h - 46 * u, 230 * u, 105 * u, -.06, 941);

  /* jalan kampung di belakang stasiun */
  var roadY = box.top + stageH * .30;
  c.fillStyle = "rgba(216,192,152,.85)";
  c.fillRect(-10, roadY - 13 * u, w + 20, 26 * u);
  c.fillStyle = "rgba(170,145,105,.6)";
  var rrnd = mulberry(67);
  for (i = 0; i < 26; i++) { ell(c, rrnd() * w, roadY + (rrnd() - .5) * 20 * u, 14 + rrnd() * 26, 4.5 * u); c.fill(); }

  /* deretan atap kampung */
  var roofs = ["#a84a3a", "#96402f", "#c47f3a", "#b85c42", "#8a4a34", "#7d5a48", "#a84a3a"];
  var houseY = box.top + stageH * .135;
  var hr = mulberry(71);
  var hx = -30;
  var hi = 0;
  while (hx < w + 60) {
    var hw = (74 + hr() * 52) * u, hh = (48 + hr() * 20) * u;
    drawRoof(c, hx + hw / 2, houseY + (hr() - .5) * 22 * u, hw, hh,
      (hr() - .5) * .14, roofs[hi % roofs.length], { seed: 5000 + hi * 43, dormers: hi % 3 === 0 });
    if (hi % 2 === 0) drawTree(c, hx + hw + 16 * u, houseY + 30 * u, (21 + hr() * 9) * u, 5100 + hi * 29, hi % 4 === 0 ? "palm" : "broad");
    hx += hw + (26 + hr() * 34) * u;
    hi++;
  }

  /* gedung stasiun + kanopi */
  var stX = box.portrait ? w * .30 : box.left + (box.right - box.left) * .30;
  var stY = trackY - 118 * u;
  drawRoof(c, stX, stY, 196 * u, 82 * u, 0, "#a84a3a", { seed: 5200, dormers: true });
  drawRoof(c, stX + 138 * u, stY + 8 * u, 76 * u, 58 * u, 0, "#7d5a48", { seed: 5210 });
  drawWaterTower(c, box.left + 44 * u, trackY - 96 * u, 30 * u);
  drawPalm(c, stX - 150 * u, stY - 6 * u, 32 * u, 5220);
  drawBroadleaf(c, stX + 220 * u, stY - 14 * u, 28 * u, 5230);
  drawPine(c, stX + 278 * u, stY + 10 * u, 22 * u, 5240);

  /* peron panjang */
  var platY = trackY - 52 * u, platH = 34 * u;
  c.fillStyle = "rgba(40,70,42,.38)";
  rr(c, -10, platY - platH / 2 + 6, w + 20, platH, 10); c.fill();
  c.fillStyle = "#b98a58"; rr(c, -10, platY - platH / 2, w + 20, platH, 10); c.fill();
  c.fillStyle = "#cfa06d"; rr(c, -10, platY - platH / 2 + 3, w + 20, platH - 6, 8); c.fill();
  c.strokeStyle = "rgba(122,84,48,.55)"; c.lineWidth = 2.2;
  for (i = 0; i < w / 26 + 2; i++) line(c, i * 26, platY - platH / 2 + 4, i * 26, platY + platH / 2 - 4);
  c.fillStyle = "#f4e3bc"; c.fillRect(-10, platY + platH / 2 - 6 * u, w + 20, 4.5 * u);
  /* kanopi di atas peron dekat gedung */
  c.fillStyle = "rgba(40,70,42,.38)";
  rr(c, stX - 128 * u + 3, platY - 26 * u + 6, 256 * u, 40 * u, 10); c.fill();
  c.fillStyle = bodyGrad(c, 40 * u, "#2b6b57", .14);
  c.save(); c.translate(0, platY - 6 * u);
  rr(c, stX - 128 * u, -20 * u, 256 * u, 40 * u, 10); c.fill();
  c.restore();
  c.strokeStyle = "rgba(16,44,38,.5)"; c.lineWidth = 2.2;
  for (i = 1; i < 9; i++) {
    var cx2 = stX - 128 * u + 256 * u * i / 9;
    line(c, cx2, platY - 24 * u, cx2, platY + 12 * u);
  }
  c.fillStyle = "rgba(220,240,220,.35)";
  rr(c, stX - 120 * u, platY - 22 * u, 240 * u, 7 * u, 4); c.fill();
  /* papan nama stasiun */
  c.font = "800 " + Math.round(19 * u + 4) + "px 'Baloo 2', 'Nunito', sans-serif";
  var label = "Bogor", tw = c.measureText(label).width;
  var signX = stX + 196 * u, signY = platY - 34 * u;
  c.fillStyle = "rgba(30,60,40,.4)"; rr(c, signX - tw / 2 - 16 + 2, signY - 17 * u + 4, tw + 32, 34 * u + 6, 11); c.fill();
  c.fillStyle = "#ffffff"; rr(c, signX - tw / 2 - 16, signY - 17 * u, tw + 32, 34 * u + 6, 11); c.fill();
  c.fillStyle = "#1e2b33"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(label, signX, signY + 3);
  /* bangku, peti, kaleng susu, lampu */
  [.08, .52, .78].forEach(function (t) {
    var bx = box.left + (box.right - box.left) * t + 60 * u;
    c.fillStyle = "#7d5533"; rr(c, bx - 26 * u, platY - 12 * u, 52 * u, 8 * u, 4); c.fill();
    c.fillStyle = "#96683d"; rr(c, bx - 26 * u, platY - 3 * u, 52 * u, 10 * u, 4); c.fill();
  });
  drawCrate(c, box.right - 40 * u, platY - 6 * u, 28 * u, .2);
  drawCrate(c, box.right - 76 * u, platY - 2 * u, 21 * u, -.25);
  [[0, 0], [20, 6], [9, -14]].forEach(function (o) {
    var mx = stX - 178 * u + o[0] * u, my = platY + o[1] * u;
    c.fillStyle = "rgba(40,70,42,.36)"; circ(c, mx + 2, my + 3, 8.5 * u); c.fill();
    c.fillStyle = "#b9c8cf"; circ(c, mx, my, 8.5 * u); c.fill();
    c.fillStyle = "#8fa3ae"; circ(c, mx, my, 4.5 * u); c.fill();
  });
  for (i = 0; i < 6; i++) {
    var lampX = (w / 5.4) * i + 40;
    if (Math.abs(lampX - signX) > tw / 2 + 34) drawLamp(c, lampX, platY - 30 * u, u * 1.05);
  }

  /* rangkaian: skala menyesuaikan panjang, bergerak halus */
  var e = selectedEngine();
  var totalM = e ? consistLength() : 18;
  var safeW = box.right - box.left;
  var target = Math.min(safeW / totalM, box.portrait ? 13.5 : (box.compact ? 11.5 : 19.5));
  if (state.consistScale == null || reducedMotion) state.consistScale = target;
  else state.consistScale = lerp(state.consistScale, target, .14);
  var scale = state.consistScale;
  var Wd = clamp(scale * 4.5, 31, 63);
  var gauge = Wd * .60;

  drawTrackStraight(c, -20, w + 20, trackY, gauge, { seed: 241 });
  /* rel kedua di depan */
  var track2Y = trackY + Math.max(74 * u, stageH * .20);
  drawTrackStraight(c, -20, w + 20, track2Y, gauge * .94, { seed: 251 });
  if (!box.portrait) {
    c.save(); c.translate(box.left + 66 * u, track2Y);
    drawWagon(c, ALL_WAGONS.k2, 158 * u, gauge * 1.5);
    c.restore();
    drawBufferStop(c, box.left + 168 * u, track2Y, gauge, 0);
  }
  drawPalm(c, 26, h - 20, 32 * u + 8, 5300);
  drawBroadleaf(c, w - 28, h - 16, 30 * u + 8, 5310);
  if (!box.portrait) drawPalm(c, box.right + 30, track2Y + 56 * u, 28 * u, 5320);

  if (!e) return null;
  var totalPx = totalM * scale;
  var centerX = (box.left + box.right) / 2;
  var locoL = e.length * scale;
  var locoX = centerX + totalPx / 2 - locoL / 2;
  var cursor = locoX - locoL / 2;
  var addedT = reducedMotion ? 1 : clamp((time - state.lastAddedAt) / 520, 0, 1);
  var addedEase = 1 - Math.pow(1 - addedT, 3);

  /* kepala kedua double heading tepat di belakang kepala utama */
  var kedua = lokomotifKedua(), keduaX = null, keduaL = 0;
  if (kedua) {
    keduaL = kedua.length * scale;
    cursor -= .9 * scale;
    keduaX = cursor - keduaL / 2;
    cursor -= keduaL;
  }
  /* gerbong dari yang paling dekat lokomotif */
  var positions = [];
  state.consist.forEach(function (id, idx) {
    var wg = ALL_WAGONS[id], wl = wg.length * scale;
    cursor -= .9 * scale;
    var wx = cursor - wl / 2;
    positions.push({ w: wg, x: wx, L: wl, idx: idx });
    cursor -= wl;
  });
  c.save();
  if (state.flipped) { c.translate(centerX * 2, 0); c.scale(-1, 1); }
  c.strokeStyle = "#20272d"; c.lineWidth = Math.max(2.6, Wd * .075); c.lineCap = "round";
  if (kedua) line(c, keduaX + keduaL / 2 - 2, trackY, locoX - locoL / 2 + 2, trackY);
  positions.forEach(function (p, idx) {
    var prevX = idx === 0 ? (kedua ? keduaX - keduaL / 2 : locoX - locoL / 2)
      : positions[idx - 1].x - positions[idx - 1].L / 2;
    line(c, p.x + p.L / 2 - 2, trackY, prevX + 2, trackY);
  });
  positions.slice().reverse().forEach(function (p) {
    var isLast = p.idx === state.consist.length - 1;
    var off = isLast ? -(1 - addedEase) * 56 : 0;
    c.save();
    if (isLast) c.globalAlpha = .35 + addedEase * .65;
    c.translate(p.x + off, trackY);
    drawWagon(c, p.w, p.L, Wd * .97);
    if (p.idx === state.pickedWagon) {
      c.strokeStyle = "#ffffff"; c.lineWidth = 5;
      rr(c, -p.L / 2 - 5, -Wd * .60, p.L + 10, Wd * 1.20, 12); c.stroke();
      c.strokeStyle = "#2f7fc4"; c.lineWidth = 3;
      rr(c, -p.L / 2 - 5, -Wd * .60, p.L + 10, Wd * 1.20, 12); c.stroke();
    }
    c.restore();
  });
  if (kedua) {
    c.save(); c.translate(keduaX, trackY);
    drawEngine(c, kedua, keduaL, Wd);
    c.restore();
  }
  c.save(); c.translate(locoX, trackY);
  var info = drawEngine(c, e, locoL, Wd);
  c.restore();
  c.restore();
  var smokeX = locoX + (info && info.chimneyX || 0);
  if (state.flipped) smokeX = centerX * 2 - smokeX;
  return { x: smokeX, y: trackY, kind: e.kind, scale: Wd / 58 };
}
