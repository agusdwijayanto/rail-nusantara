"use strict";
/* ================================================================
   SPRITE KERETA — potongan lembar Gemini Agus di assets/sprite/,
   satu PNG transparan per lokomotif/gerbong, hidung menghadap +x.
   Selama gambar belum termuat, gambar kode lama yang tampil;
   begitu termuat, kartu, menu, dan peta digambar ulang sekali.
   ================================================================ */
var SPRITES = {};
var spriteSegarTimer = 0;
function segarkanSprite() {
  clearTimeout(spriteSegarTimer);
  spriteSegarTimer = setTimeout(function () {
    if (typeof mapCaches !== "undefined") mapCaches = {};
    if (typeof drawMenuArt === "function") drawMenuArt();
    if (typeof state === "undefined") return;
    if (state.screen === "engine" && typeof renderEngines === "function") renderEngines();
    if (state.screen === "wagon" && typeof renderWagons === "function") renderWagons();
  }, 60);
}
function muatSprite(nama) {
  if (!SPRITES[nama]) {
    var img = new Image();
    img.onload = segarkanSprite;
    img.src = "assets/sprite/" + nama + ".png";
    SPRITES[nama] = img;
  }
  return SPRITES[nama];
}
/* gambar sprite berpusat di (0,0) sepanjang L; gemuk melebarkan
   sedikit gerbong yang di lembarnya lebih ramping dari lokomotif.
   Mengembalikan false kalau tidak ada sprite / belum termuat. */
function drawSpriteKereta(c, data, L, Wd, gemuk) {
  if (!data.sprite) return false;
  var img = muatSprite(data.sprite);
  if (!img.complete || !img.naturalWidth) return false;
  var h = Math.min(L * img.naturalHeight / img.naturalWidth * (gemuk || 1), Wd * 1.18);
  c.fillStyle = "rgba(32,54,38,.30)";
  rr(c, -L / 2 + h * .07, -h / 2 + h * .16, L, h, h * .30); c.fill();
  c.drawImage(img, -L / 2, -h / 2, L, h);
  return true;
}
/* muat semua di muka supaya kartu tidak berkedip gambar kode */
ENGINES.forEach(function (e) { if (e.sprite) muatSprite(e.sprite); });
Object.keys(ALL_WAGONS).forEach(function (id) {
  if (ALL_WAGONS[id].sprite) muatSprite(ALL_WAGONS[id].sprite);
});
