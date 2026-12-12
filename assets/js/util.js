"use strict";
/* ================================================================
   RAIL NUSANTARA — irisan pertama revisi
   Menu awal, pilih kereta (Uap/Diesel/DMU), pilih gerbong per
   kategori muatan, pratinjau rangkaian, peta Jabodetabek.
   Semua layar POV tegak dari atas, tema tropis Indonesia,
   semua gambar dari kode. Layout mengikuti screenshot
   referensi di Drive. Pilih rute dan mengemudi menyusul.
   ================================================================ */

var $ = function (s, r) { return (r || document).querySelector(s); };
var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }
var reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
function portraitLayout() { return window.matchMedia("(orientation: portrait) and (max-width: 860px)").matches; }

/* ---------- warna ---------- */
function hexRgb(h) {
  if (h.indexOf("rgb") === 0) return h.match(/\d+/g).slice(0, 3).map(Number);
  h = h.replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function mix(a, b, t) {
  var A = hexRgb(a), B = hexRgb(b);
  return "rgb(" + A.map(function (v, i) { return Math.round(lerp(v, B[i], t)); }).join(",") + ")";
}
function lite(h, t) { return mix(h, "#ffffff", t == null ? .22 : t); }
function dark(h, t) { return mix(h, "#10181e", t == null ? .26 : t); }

/* ---------- bentuk dasar ---------- */
function rr(c, x, y, w, h, r) {
  r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}
function circ(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(.1, r), 0, Math.PI * 2); }
function ell(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), rot || 0, 0, Math.PI * 2); }
function poly(c, pts) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (var i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath();
}
function line(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
function mulberry(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
/* gradien melintang badan kereta: terang di tengah, teduh di tepi */
function bodyGrad(c, w, base, hi) {
  var g = c.createLinearGradient(0, -w / 2, 0, w / 2);
  g.addColorStop(0, dark(base, .30));
  g.addColorStop(.22, base);
  g.addColorStop(.5, lite(base, hi == null ? .20 : hi));
  g.addColorStop(.78, base);
  g.addColorStop(1, dark(base, .38));
  return g;
}
function roofSheen(c, x0, x1, w, seed, n) {
  var r = mulberry(seed);
  c.fillStyle = "rgba(255,250,230,.20)";
  for (var i = 0; i < (n || 3); i++) {
    var x = lerp(x0, x1, .12 + r() * .76), y = (r() - .5) * w * .5;
    ell(c, x, y, (x1 - x0) * (.035 + r() * .05), w * (.06 + r() * .06), (r() - .5) * .4); c.fill();
  }
}
