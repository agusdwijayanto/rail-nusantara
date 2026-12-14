"use strict";
/* ================================================================
   KANVAS, BURUNG DAN BAYANGAN AWAN, ASAP
   ================================================================ */
function fitCanvas(canvas) {
  var rect = canvas.getBoundingClientRect();
  var dpr = Math.min(2, window.devicePixelRatio || 1);
  var W = Math.max(1, Math.round(rect.width * dpr)), H = Math.max(1, Math.round(rect.height * dpr));
  if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
  var c = canvas.getContext("2d");
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { c: c, w: rect.width, h: rect.height };
}
function drawSkyLife(c, w, h, time) {
  if (reducedMotion) return;
  /* bayangan awan melintas pelan */
  for (var i = 0; i < 3; i++) {
    var span = w + 560;
    var cx = ((time * .008 * (1 + i * .35) + i * 520) % span) - 280;
    var cy = h * (.18 + i * .30) + Math.sin(time * .0002 + i * 2) * 18;
    c.fillStyle = "rgba(35,70,50,.10)";
    ell(c, cx, cy, 190, 52, -.08); c.fill();
    ell(c, cx + 110, cy + 22, 130, 40, -.08); c.fill();
    ell(c, cx - 120, cy + 18, 115, 36, -.08); c.fill();
  }
  /* burung kecil melintas */
  c.strokeStyle = "rgba(25,45,38,.75)"; c.lineWidth = 2.4; c.lineCap = "round";
  for (var j = 0; j < 5; j++) {
    var bx = ((time * .035 + j * 340) % (w + 240)) - 120;
    var by = h * (.12 + (j % 3) * .13) + Math.sin(time * .001 + j * 1.7) * 14;
    var flap = Math.sin(time * .012 + j * 2.1) * 5;
    c.beginPath();
    c.moveTo(bx - 11, by + flap);
    c.quadraticCurveTo(bx - 4, by - 5, bx, by);
    c.quadraticCurveTo(bx + 4, by - 5, bx + 11, by + flap);
    c.stroke();
  }
}
var puffs = [], lastPuffAt = 0;
function updateSmoke(c, emitter, time, dt) {
  if (reducedMotion) { puffs = []; return; }
  if (emitter && time - lastPuffAt > (emitter.kind === "steam" ? 150 : 340)) {
    lastPuffAt = time;
    puffs.push({
      x: emitter.x, y: emitter.y, life: 0,
      max: emitter.kind === "steam" ? 2.4 : 1.6,
      r: (emitter.kind === "steam" ? 5 : 3.5) * emitter.scale,
      steam: emitter.kind === "steam",
      drift: -14 - Math.random() * 12, seed: Math.random() * 6.28
    });
    if (puffs.length > 42) puffs.shift();
  }
  for (var i = puffs.length - 1; i >= 0; i--) {
    var p = puffs[i];
    p.life += dt;
    if (p.life > p.max) { puffs.splice(i, 1); continue; }
    p.x += p.drift * dt; p.y -= (p.steam ? 34 : 22) * dt; p.r += (p.steam ? 8.5 : 6) * dt;
    var t = p.life / p.max;
    var alpha = (p.steam ? .68 : .38) * (1 - t) * Math.min(1, t * 6 + .25);
    c.fillStyle = p.steam ? "rgba(255,255,255," + alpha + ")" : "rgba(120,135,148," + alpha + ")";
    circ(c, p.x, p.y, p.r); c.fill();
    circ(c, p.x + Math.cos(p.seed) * p.r * .55, p.y + Math.sin(p.seed) * p.r * .34, p.r * .72); c.fill();
    circ(c, p.x - Math.cos(p.seed) * p.r * .5, p.y + p.r * .22, p.r * .62); c.fill();
  }
}

function exploreScale(w, h) {
  var dasar = portraitLayout()
    ? Math.max(w / 920, h / (WORLD.h * .9))
    : clamp(Math.min(w / (WORLD.w * .96), h / (WORLD.h * .94)), .26, 1);
  return dasar * state.exploreZoom;
}
function clampPan(w, h) {
  var s = exploreScale(w, h), hw = w / s / 2, hh = h / s / 2;
  state.pan.x = hw >= WORLD.w / 2 ? WORLD.w / 2 : clamp(state.pan.x, hw - 60, WORLD.w - hw + 60);
  state.pan.y = hh >= WORLD.h / 2 ? WORLD.h / 2 : clamp(state.pan.y, hh - 40, WORLD.h - hh + 40);
}
function drawScene(time, dt) {
  var v, c;
  function dasarRumput() { c.fillStyle = "#84b064"; c.fillRect(0, 0, v.w, v.h); }
  if (state.screen === "menu") {
    v = fitCanvas($("#menuCanvas")); c = v.c;
    dasarRumput();
    var s = Math.max(v.w / WORLD.w, v.h / WORLD.h) * 1.18;
    c.save();
    c.translate(v.w / 2, v.h / 2); c.scale(s, s);
    c.translate(-duniaX(portraitLayout() ? 0 : 2), -duniaY(-2));
    drawMapCached(c, false);
    c.restore();
    drawSkyLife(c, v.w, v.h, time);
  } else if (state.screen === "explore") {
    v = fitCanvas($("#exploreCanvas")); c = v.c;
    dasarRumput();
    clampPan(v.w, v.h);
    var es = exploreScale(v.w, v.h);
    c.save();
    c.translate(v.w / 2, v.h / 2); c.scale(es, es); c.translate(-state.pan.x, -state.pan.y);
    drawMapCached(c, true);
    c.restore();
    drawSkyLife(c, v.w, v.h, time);
  } else if (state.screen === "engine") {
    v = fitCanvas($("#engineCanvas")); c = v.c;
    var em1 = drawDepot(c, v.w, v.h, time);
    updateSmoke(c, em1, time, dt);
    drawSkyLife(c, v.w, v.h, time);
  } else if (state.screen === "wagon") {
    v = fitCanvas($("#wagonCanvas")); c = v.c;
    var em2 = drawStationScene(c, v.w, v.h, time);
    updateSmoke(c, em2, time, dt);
    drawSkyLife(c, v.w, v.h, time);
  } else if (state.screen === "rute") {
    /* latar peta asli yang sama, diburamkan CSS seperti Drive */
    v = fitCanvas($("#ruteLatar")); c = v.c;
    dasarRumput();
    var rs = Math.max(v.w / WORLD.w, v.h / WORLD.h) * 1.25;
    c.save();
    c.translate(v.w / 2, v.h / 2); c.scale(rs, rs);
    c.translate(-duniaX(2), -duniaY(-2));
    drawMapCached(c, false);
    c.restore();
    var pv = fitCanvas($("#rutePeta"));
    drawPetaRute(pv.c, pv.w, pv.h, pandanganRute(), pilihanPetaRute());
  } else if (state.screen === "mengemudi") {
    v = fitCanvas($("#mengemudiCanvas")); c = v.c;
    var em3 = drawMengemudi(c, v.w, v.h, time, dt);
    updateSmoke(c, em3, time, dt);
    drawSkyLife(c, v.w, v.h, time);
  }
}
var lastFrame = 0;
function loop(time) {
  var dt = Math.min(.05, (time - lastFrame) / 1000 || .016);
  lastFrame = time;
  if (state.screen === "engine" && state.turnDir && !reducedMotion)
    state.turnAngle += state.turnDir * dt * .38;
  if (state.screen === "mengemudi") updateMengemudi(dt);
  drawScene(time, dt);
  requestAnimationFrame(loop);
}

/* ---------- gambar kecil menu + kartu ---------- */
function drawMenuArt() {
  var c = $("#driveArt").getContext("2d");
  drawTropicalGround(c, 0, 0, 440, 440, 13);
  drawSawah(c, 92, 392, 220, 120, -.10, 6090);
  drawRoof(c, 320, 74, 190, 82, .06, "#a84a3a", { seed: 6100, dormers: true });
  drawPalm(c, 62, 66, 48, 6110); drawBroadleaf(c, 132, 42, 34, 6120);
  drawBroadleaf(c, 392, 386, 44, 6130); drawPalm(c, 46, 398, 38, 6140);
  c.save(); c.translate(220, 238); c.rotate(-.30);
  c.fillStyle = "#cfa06d"; rr(c, -330, -86, 660, 36, 10); c.fill();
  c.strokeStyle = "rgba(122,84,48,.55)"; c.lineWidth = 2.4;
  for (var i = 0; i < 26; i++) line(c, -330 + i * 26, -82, -330 + i * 26, -54);
  c.fillStyle = "#f4e3bc"; c.fillRect(-330, -57, 660, 5);
  drawTrackStraight(c, -340, 340, 0, 38, { seed: 261 });
  drawLamp(c, -210, -96, 1.2); drawLamp(c, 190, -96, 1.2);
  c.save(); c.translate(-262, 0); drawWagon(c, ALL_WAGONS.p1, 252, 60); c.restore();
  c.save(); c.translate(52, 0); drawEngine(c, engineById("cc201"), 360, 63); c.restore();
  c.restore();

  var e = $("#exploreArt").getContext("2d");
  e.save();
  e.translate(220, 220); e.scale(.235, .235); e.translate(-duniaX(2), -duniaY(-2));
  drawMap(e, { labels: false });
  e.restore();
}
function drawThumb(canvas, data, isEngine) {
  var rect = canvas.getBoundingClientRect();
  var w = rect.width || 300, h = rect.height || 62;
  canvas.width = Math.round(w * 2); canvas.height = Math.round(h * 2);
  var c = canvas.getContext("2d");
  c.scale(2, 2);
  drawTropicalGround(c, 0, 0, w, h, 17);
  drawPalm(c, 18, 15, 16, 6200);
  drawBroadleaf(c, w - 17, 13, 13, 6210);
  var y = h * .57;
  var maxL = w - 18;
  /* sprite memakai lebar kartu penuh, gambar kode tetap ukuran lamanya */
  var L = data.sprite ? maxL : isEngine
    ? Math.min(maxL, h * 6.5) * (.72 + .28 * data.length / 19.5)
    : Math.min(maxL, h * 4.8) * (.78 + .22 * data.length / 15);
  var Wd = clamp(L * 3.1 / data.length, 20, h * .86);
  drawTrackStraight(c, -10, w + 10, y, Wd * .60, { seed: 271 });
  c.save(); c.translate(w / 2, y);
  if (isEngine) drawEngine(c, data, L, Wd); else drawWagon(c, data, L, Wd * .97);
  c.restore();
}
function drawRouteArt() {
  var canvas = $("#routeArt"), c = canvas.getContext("2d");
  var w = canvas.width, h = canvas.height;
  drawTropicalGround(c, 0, 0, w, h, 19);
  drawPalm(c, 36, 36, 30, 6300); drawBroadleaf(c, w - 38, 32, 27, 6310);
  var e = selectedEngine();
  if (!e) return;
  var totalM = consistLength();
  var scale = Math.min((w - 50) / totalM, 17);
  var Wd = clamp(scale * 4.5, 30, 56), y = h * .58;
  drawTrackStraight(c, -10, w + 10, y, Wd * .60, { seed: 281 });
  var cursor = w / 2 + totalM * scale / 2;
  var locoL = e.length * scale;
  c.save(); c.translate(cursor - locoL / 2, y); drawEngine(c, e, locoL, Wd); c.restore();
  cursor -= locoL;
  var kedua = lokomotifKedua();
  if (kedua) {
    var kl = kedua.length * scale;
    cursor -= .9 * scale;
    c.save(); c.translate(cursor - kl / 2, y); drawEngine(c, kedua, kl, Wd); c.restore();
    cursor -= kl;
  }
  (bolehGerbong(e) ? state.consist : []).forEach(function (id) {
    var wg = ALL_WAGONS[id], wl = wg.length * scale;
    cursor -= .9 * scale;
    c.save(); c.translate(cursor - wl / 2, y); drawWagon(c, wg, wl, Wd * .97); c.restore();
    cursor -= wl;
  });
}

/* peta digambar sekali ke kanvas cadangan supaya geseran tetap mulus */
var mapCaches = {};
function drawMapCached(c, labels) {
  var key = labels ? "labels" : "plain";
  if (!mapCaches[key]) {
    var s = 1.25, cv = document.createElement("canvas");
    cv.width = (WORLD.w + 400) * s; cv.height = (WORLD.h + 400) * s;
    var cc = cv.getContext("2d");
    cc.scale(s, s); cc.translate(200, 200);
    drawMap(cc, { labels: labels });
    mapCaches[key] = cv;
  }
  c.drawImage(mapCaches[key], -200, -200, WORLD.w + 400, WORLD.h + 400);
}
