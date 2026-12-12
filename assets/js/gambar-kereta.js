"use strict";
/* ================================================================
   GAMBAR KERETA DARI ATAS
   Pusat kendaraan di (0,0), hidung menghadap +x, panjang L, lebar Wd.
   ================================================================ */
function vehicleShadow(c, L, Wd) {
  c.fillStyle = "rgba(32,54,38,.34)";
  rr(c, -L / 2 + Wd * .10, -Wd / 2 + Wd * .20, L, Wd, Wd * .30); c.fill();
  c.fillStyle = "rgba(32,54,38,.18)";
  rr(c, -L / 2 + Wd * .16, -Wd / 2 + Wd * .28, L, Wd * 1.04, Wd * .34); c.fill();
}
function bogie(c, x, len, Wd) {
  c.fillStyle = "#20272d";
  rr(c, x - len / 2, -Wd / 2 - Wd * .055, len, Wd * 1.11, Wd * .12); c.fill();
  c.fillStyle = "#39434b";
  [-len * .30, len * .30].forEach(function (o) {
    rr(c, x + o - len * .10, -Wd / 2 - Wd * .085, len * .20, Wd * .13, Wd * .05); c.fill();
    rr(c, x + o - len * .10, Wd / 2 - Wd * .045, len * .20, Wd * .13, Wd * .05); c.fill();
  });
}
function couplers(c, L, Wd) {
  c.fillStyle = "#20272d";
  rr(c, -L / 2 - Wd * .13, -Wd * .055, Wd * .15, Wd * .11, Wd * .04); c.fill();
  rr(c, L / 2 - Wd * .02, -Wd * .055, Wd * .15, Wd * .11, Wd * .04); c.fill();
}
function underframe(c, x0, x1, Wd, color) {
  c.fillStyle = color || "#26303a";
  rr(c, x0, -Wd * .47, x1 - x0, Wd * .94, Wd * .14); c.fill();
}
function sideWindows(c, x0, x1, Wd, n, opts) {
  opts = opts || {};
  var winL = opts.len || Math.min((x1 - x0) / n * .62, Wd * .34);
  var winW = opts.w || Wd * .13;
  for (var i = 0; i < n; i++) {
    var x = n === 1 ? (x0 + x1) / 2 : lerp(x0, x1, i / (n - 1));
    [-1, 1].forEach(function (s) {
      var y = s * (Wd / 2 - winW / 2 - Wd * .035);
      c.fillStyle = opts.frame || "rgba(255,255,255,.75)";
      rr(c, x - winL / 2 - 1.4, y - winW / 2 - 1.4, winL + 2.8, winW + 2.8, winW * .42); c.fill();
      var g = c.createLinearGradient(x - winL / 2, y, x + winL / 2, y);
      g.addColorStop(0, "#1d3648"); g.addColorStop(.45, "#31597a"); g.addColorStop(.55, "#7fb2d4"); g.addColorStop(1, "#22425c");
      c.fillStyle = g;
      rr(c, x - winL / 2, y - winW / 2, winL, winW, winW * .38); c.fill();
    });
  }
}
function roofVent(c, x, y, w, h, color) {
  c.fillStyle = "rgba(30,45,58,.20)"; rr(c, x - w / 2 + 1.5, y - h / 2 + 2.5, w, h, h * .32); c.fill();
  c.fillStyle = color; rr(c, x - w / 2, y - h / 2, w, h, h * .32); c.fill();
  c.strokeStyle = "rgba(30,45,58,.28)"; c.lineWidth = Math.max(1, h * .07);
  for (var i = -1; i <= 1; i++) line(c, x + i * w * .24, y - h * .30, x + i * w * .24, y + h * .30);
}
function fanCircle(c, x, y, r, base) {
  c.fillStyle = dark(base, .42); circ(c, x, y, r); c.fill();
  c.fillStyle = "#1c252d"; circ(c, x, y, r * .82); c.fill();
  c.strokeStyle = "rgba(200,218,228,.55)"; c.lineWidth = Math.max(1, r * .10); c.lineCap = "round";
  for (var i = 0; i < 6; i++) {
    var a = i * Math.PI / 3 + .4;
    line(c, x + Math.cos(a) * r * .18, y + Math.sin(a) * r * .18, x + Math.cos(a + .55) * r * .72, y + Math.sin(a + .55) * r * .72);
  }
  c.fillStyle = "#8fa3ae"; circ(c, x, y, r * .20); c.fill();
}
function headlights(c, x, Wd, dir) {
  [-1, 1].forEach(function (s) {
    c.fillStyle = "#20272d"; circ(c, x, s * Wd * .30, Wd * .095); c.fill();
    c.fillStyle = "#ffe3a1"; circ(c, x + (dir || 1) * Wd * .018, s * Wd * .30, Wd * .068); c.fill();
    c.fillStyle = "#fff7dd"; circ(c, x + (dir || 1) * Wd * .035, s * Wd * .30 - Wd * .018, Wd * .028); c.fill();
  });
}
function dome(c, x, r, color) {
  c.fillStyle = "rgba(20,32,42,.30)"; circ(c, x + r * .14, r * .22, r); c.fill();
  var g = c.createRadialGradient(x - r * .35, -r * .38, r * .1, x, 0, r * 1.15);
  g.addColorStop(0, lite(color, .55)); g.addColorStop(.55, color); g.addColorStop(1, dark(color, .38));
  c.fillStyle = g; circ(c, x, 0, r); c.fill();
  c.fillStyle = "rgba(255,255,255,.75)"; ell(c, x - r * .36, -r * .40, r * .30, r * .17, -.6); c.fill();
}

/* ---------- Uap ---------- */
function drawTender(c, e, x0, x1, Wd) {
  var L = x1 - x0;
  bogie(c, x0 + L * .20, L * .30, Wd); bogie(c, x1 - L * .20, L * .30, Wd);
  underframe(c, x0 + 2, x1 - 2, Wd);
  c.fillStyle = bodyGrad(c, Wd, e.body, .12);
  rr(c, x0, -Wd / 2, L, Wd, Wd * .13); c.fill();
  /* bibir tangki + garis aksen */
  c.strokeStyle = e.accent; c.lineWidth = Math.max(1.4, Wd * .038);
  rr(c, x0 + Wd * .07, -Wd / 2 + Wd * .07, L - Wd * .14, Wd * .86, Wd * .10); c.stroke();
  /* tumpukan batu bara */
  c.fillStyle = "#171d22";
  rr(c, x0 + Wd * .13, -Wd * .37, L - Wd * .26, Wd * .74, Wd * .12); c.fill();
  var r = mulberry(77);
  for (var i = 0; i < 46; i++) {
    var x = x0 + Wd * .17 + r() * (L - Wd * .34), y = (r() - .5) * Wd * .64, s = Wd * (.045 + r() * .075);
    c.fillStyle = ["#232b32", "#2d363f", "#39434d", "#1d242b"][i % 4];
    poly(c, [[x - s, y + s * .5], [x - s * .3, y - s], [x + s * .8, y - s * .6], [x + s, y + s * .6], [x, y + s]]); c.fill();
    if (i % 5 === 0) { c.fillStyle = "rgba(200,214,220,.35)"; ell(c, x, y - s * .4, s * .55, s * .24); c.fill(); }
  }
  /* tutup air + lampu belakang */
  c.fillStyle = dark(e.body, .2); circ(c, x1 - Wd * .20, 0, Wd * .11); c.fill();
  c.fillStyle = e.accent; circ(c, x1 - Wd * .20, 0, Wd * .045); c.fill();
  c.fillStyle = "#e2603c"; circ(c, x0 + Wd * .05, -Wd * .34, Wd * .055); c.fill();
  circ(c, x0 + Wd * .05, Wd * .34, Wd * .055); c.fill();
}
function drawSteam(c, e, L, Wd) {
  vehicleShadow(c, L, Wd);
  var locoX0 = -L / 2;
  if (e.tender) {
    var tenderL = L * .295, gap = L * .038;
    drawTender(c, e, -L / 2, -L / 2 + tenderL, Wd * .97);
    c.strokeStyle = "#20272d"; c.lineWidth = Math.max(2.4, Wd * .07); c.lineCap = "round";
    line(c, -L / 2 + tenderL, 0, -L / 2 + tenderL + gap, 0);
    locoX0 = -L / 2 + tenderL + gap;
  }
  var x0 = locoX0, x1 = L / 2, locoL = x1 - x0;
  var cabL = locoL * (e.tender ? .225 : .26);
  var cabX1 = x0 + cabL;
  bogie(c, x0 + locoL * .17, locoL * .30, Wd);
  bogie(c, x0 + locoL * .52, locoL * .26, Wd);
  bogie(c, x1 - locoL * .11, locoL * .17, Wd * .94);
  /* papan jalan */
  c.fillStyle = "#26303a";
  rr(c, x0, -Wd * .485, locoL, Wd * .97, Wd * .12); c.fill();
  c.fillStyle = e.accent;
  rr(c, x0 + 3, -Wd * .485, locoL - 6, Math.max(1.6, Wd * .035), 2); c.fill();
  rr(c, x0 + 3, Wd * .45, locoL - 6, Math.max(1.6, Wd * .035), 2); c.fill();
  /* balok penyangga merah + buffer */
  c.fillStyle = "#b8402f"; rr(c, x1 - Wd * .10, -Wd * .485, Wd * .10, Wd * .97, Wd * .05); c.fill();
  [-1, 1].forEach(function (s) {
    c.fillStyle = "#20272d"; circ(c, x1 + Wd * .015, s * Wd * .34, Wd * .085); c.fill();
    c.fillStyle = "#5d6a72"; circ(c, x1 + Wd * .03, s * Wd * .34, Wd * .058); c.fill();
  });

  var boilerX0 = cabX1 - locoL * .015, boilerX1 = x1 - Wd * .10;
  var boilerW = Wd * .60;
  if (!e.tender) {
    /* tangki samping */
    [-1, 1].forEach(function (s) {
      var y = s * Wd * .355;
      c.fillStyle = bodyGrad(c, Wd * .26, e.body, .14);
      c.save(); c.translate(0, y);
      rr(c, boilerX0 + locoL * .02, -Wd * .125, (boilerX1 - boilerX0) * .80, Wd * .25, Wd * .07); c.fill();
      c.restore();
      c.strokeStyle = e.accent; c.lineWidth = Math.max(1.2, Wd * .03);
      rr(c, boilerX0 + locoL * .045, y - Wd * .095, (boilerX1 - boilerX0) * .75, Wd * .19, Wd * .05); c.stroke();
      c.fillStyle = dark(e.body, .25); circ(c, boilerX0 + locoL * .14, y, Wd * .07); c.fill();
    });
    /* bunker bara di belakang kabin digambar sesudah kabin */
  } else {
    /* penutup roda penggerak di papan jalan */
    [0.10, 0.30, 0.50].forEach(function (t) {
      var x = lerp(boilerX0, boilerX1, t);
      [-1, 1].forEach(function (s) {
        c.fillStyle = e.body;
        rr(c, x - locoL * .055, s * Wd * .40 - Wd * .075, locoL * .11, Wd * .15, Wd * .07); c.fill();
        c.strokeStyle = e.accent; c.lineWidth = Math.max(1.1, Wd * .026);
        rr(c, x - locoL * .055, s * Wd * .40 - Wd * .075, locoL * .11, Wd * .15, Wd * .07); c.stroke();
      });
    });
  }
  /* ketel */
  var smokeX = lerp(boilerX0, boilerX1, .80);
  c.fillStyle = bodyGrad(c, boilerW, e.body, .26);
  rr(c, boilerX0, -boilerW / 2, smokeX - boilerX0 + 4, boilerW, boilerW * .16); c.fill();
  /* gelang ketel kuningan */
  c.strokeStyle = e.accent; c.lineWidth = Math.max(1.4, Wd * .034);
  [.16, .36, .56, .74].forEach(function (t) {
    var x = lerp(boilerX0, boilerX1, t);
    line(c, x, -boilerW / 2 + 2, x, boilerW / 2 - 2);
  });
  /* pipa sepanjang ketel */
  [-1, 1].forEach(function (s) {
    c.strokeStyle = "rgba(216,178,74,.85)"; c.lineWidth = Math.max(1.2, Wd * .028); c.lineCap = "round";
    line(c, boilerX0 + 4, s * boilerW * .40, smokeX + locoL * .05, s * boilerW * .40);
    c.strokeStyle = "rgba(20,32,42,.55)";
    line(c, boilerX0 + 4, s * boilerW * .47, smokeX, s * boilerW * .47);
  });
  /* kotak asap */
  c.fillStyle = bodyGrad(c, boilerW, "#232b32", .20);
  rr(c, smokeX, -boilerW / 2, boilerX1 - smokeX, boilerW, boilerW * .20); c.fill();
  c.strokeStyle = "rgba(160,178,190,.6)"; c.lineWidth = Math.max(1.2, Wd * .03);
  line(c, smokeX + 2, -boilerW / 2 + 2, smokeX + 2, boilerW / 2 - 2);
  /* kubah uap, kubah pasir, peluit */
  dome(c, lerp(boilerX0, boilerX1, .46), Wd * .165, e.accent);
  dome(c, lerp(boilerX0, boilerX1, .66), Wd * .125, e.body);
  dome(c, lerp(boilerX0, boilerX1, .26), Wd * .105, dark(e.body, .1));
  c.fillStyle = "#d8b24a";
  circ(c, lerp(boilerX0, boilerX1, .13), -Wd * .07, Wd * .038); c.fill();
  circ(c, lerp(boilerX0, boilerX1, .13), Wd * .07, Wd * .038); c.fill();
  /* cerobong */
  var chX = lerp(boilerX0, boilerX1, .905);
  c.fillStyle = "rgba(20,32,42,.32)"; circ(c, chX + 2, 3, Wd * .145); c.fill();
  var cg = c.createRadialGradient(chX - Wd * .05, -Wd * .05, 2, chX, 0, Wd * .16);
  cg.addColorStop(0, "#4c5862"); cg.addColorStop(.6, "#232b32"); cg.addColorStop(1, "#141a1f");
  c.fillStyle = cg; circ(c, chX, 0, Wd * .145); c.fill();
  c.fillStyle = "#0d1216"; circ(c, chX, 0, Wd * .098); c.fill();
  c.strokeStyle = "rgba(200,218,228,.5)"; c.lineWidth = Math.max(1.2, Wd * .028);
  c.beginPath(); c.arc(chX, 0, Wd * .128, Math.PI * .9, Math.PI * 1.65); c.stroke();
  /* lampu depan */
  c.fillStyle = "#20272d"; rr(c, boilerX1 - Wd * .045, -Wd * .085, Wd * .09, Wd * .17, Wd * .04); c.fill();
  c.fillStyle = "#ffe3a1"; circ(c, boilerX1 + Wd * .01, 0, Wd * .058); c.fill();

  /* kabin */
  c.fillStyle = bodyGrad(c, Wd, e.body, .10);
  rr(c, x0, -Wd / 2, cabL, Wd, Wd * .10); c.fill();
  /* jendela kabin di sisi + depan */
  sideWindows(c, x0 + cabL * .38, x0 + cabL * .78, Wd, 2, { len: cabL * .24, w: Wd * .12 });
  [-1, 1].forEach(function (s) {
    c.fillStyle = "#1d3648";
    rr(c, cabX1 - Wd * .075, s * Wd * .24 - Wd * .085, Wd * .065, Wd * .17, Wd * .03); c.fill();
  });
  /* atap kabin menjorok */
  c.fillStyle = "rgba(20,32,42,.28)";
  rr(c, x0 - Wd * .02 + 2, -Wd * .535 + 3, cabL + Wd * .07, Wd * 1.07, Wd * .16); c.fill();
  c.fillStyle = bodyGrad(c, Wd * 1.07, e.roof, .18);
  rr(c, x0 - Wd * .02, -Wd * .535, cabL + Wd * .07, Wd * 1.07, Wd * .16); c.fill();
  c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = Math.max(1.2, Wd * .03);
  line(c, x0 + cabL * .5, -Wd * .50, x0 + cabL * .5, Wd * .50);
  roofSheen(c, x0, cabX1, Wd, 31, 3);
  if (!e.tender) {
    /* bunker kecil terlihat di tepi belakang atap */
    c.fillStyle = "#171d22"; rr(c, x0 - Wd * .015, -Wd * .34, Wd * .09, Wd * .68, Wd * .04); c.fill();
  }
  couplers(c, L, Wd);
  return { chimneyX: chX };
}

/* ---------- Diesel kap / langsir ---------- */
function drawHoodDiesel(c, e, L, Wd) {
  vehicleShadow(c, L, Wd);
  var x0 = -L / 2, x1 = L / 2, shunter = e.kind === "shunter";
  bogie(c, x0 + L * .16, L * .24, Wd); bogie(c, x1 - L * .16, L * .24, Wd);
  /* dek jalan */
  c.fillStyle = "#2b353e"; rr(c, x0, -Wd * .49, L, Wd * .98, Wd * .10); c.fill();
  c.fillStyle = "rgba(255,255,255,.55)";
  roofSheen(c, x0 + L * .05, x1 - L * .05, Wd * 1.5, 53, 4);
  /* pagar tangan */
  [-1, 1].forEach(function (s) {
    c.strokeStyle = e.accent === "#26333b" ? "#f2e3c2" : e.accent;
    c.lineWidth = Math.max(1.3, Wd * .032); c.lineCap = "round";
    line(c, x0 + Wd * .08, s * Wd * .465, x1 - Wd * .08, s * Wd * .465);
    c.lineWidth = Math.max(1, Wd * .022);
    for (var i = 0; i <= 9; i++) {
      var x = lerp(x0 + Wd * .10, x1 - Wd * .10, i / 9);
      line(c, x, s * Wd * .465, x, s * Wd * .40);
    }
  });
  var cabX0, cabX1, hoodX0, hoodX1, noseX0 = null;
  if (shunter) {
    cabX0 = x0 + L * .035; cabX1 = x0 + L * .30;
    hoodX0 = cabX1 + L * .015; hoodX1 = x1 - L * .045;
  } else {
    noseX0 = x1 - L * .155;
    cabX1 = noseX0 - L * .012; cabX0 = cabX1 - L * .185;
    hoodX0 = x0 + L * .04; hoodX1 = cabX0 - L * .015;
  }
  /* kap panjang */
  var hoodW = Wd * .63;
  c.fillStyle = "rgba(20,32,42,.30)"; rr(c, hoodX0 + 2, -hoodW / 2 + 4, hoodX1 - hoodX0, hoodW, Wd * .09); c.fill();
  c.fillStyle = bodyGrad(c, hoodW, e.body, .18);
  rr(c, hoodX0, -hoodW / 2, hoodX1 - hoodX0, hoodW, Wd * .09); c.fill();
  /* garis aksen kap */
  [-1, 1].forEach(function (s) {
    c.fillStyle = e.accent;
    rr(c, hoodX0 + 3, s * hoodW * .40 - Wd * .028, hoodX1 - hoodX0 - 6, Wd * .056, 3); c.fill();
  });
  /* pintu kap */
  c.strokeStyle = "rgba(16,28,38,.35)"; c.lineWidth = Math.max(1.1, Wd * .024);
  for (var i = 1; i < 6; i++) {
    var px = lerp(hoodX0, hoodX1, i / 6);
    line(c, px, -hoodW / 2 + 3, px, hoodW / 2 - 3);
  }
  /* kipas radiator + knalpot + gril */
  var fanEnd = shunter ? hoodX1 : hoodX0, fanDir = shunter ? -1 : 1;
  [0.10, 0.24, 0.38].forEach(function (t) {
    fanCircle(c, fanEnd + fanDir * (hoodX1 - hoodX0) * t, 0, Wd * .155, e.body);
  });
  var exhX = lerp(hoodX0, hoodX1, shunter ? .30 : .68);
  c.fillStyle = "#20272d";
  rr(c, exhX - Wd * .10, -Wd * .075, Wd * .20, Wd * .15, Wd * .05); c.fill();
  c.fillStyle = "#0d1216"; ell(c, exhX, 0, Wd * .065, Wd * .045); c.fill();
  roofVent(c, lerp(hoodX0, hoodX1, shunter ? .52 : .52), 0, L * .075, Wd * .30, dark(e.body, .18));
  roofSheen(c, hoodX0 + 6, hoodX1 - 6, hoodW, 67, 3);
  /* hidung pendek */
  if (noseX0 != null) {
    c.fillStyle = "rgba(20,32,42,.30)"; rr(c, noseX0 + 2, -hoodW / 2 + 4, x1 - L * .03 - noseX0, hoodW, Wd * .10); c.fill();
    c.fillStyle = bodyGrad(c, hoodW, e.body, .22);
    rr(c, noseX0, -hoodW / 2, x1 - L * .03 - noseX0, hoodW, Wd * .10); c.fill();
    c.fillStyle = e.accent;
    rr(c, x1 - L * .03 - Wd * .09, -hoodW / 2, Wd * .09, hoodW, Wd * .05); c.fill();
    roofSheen(c, noseX0 + 4, x1 - L * .06, hoodW, 71, 2);
    headlights(c, x1 - L * .03 - Wd * .045, Wd * .86, 1);
  } else {
    c.fillStyle = e.accent; rr(c, hoodX1 - Wd * .08, -hoodW / 2, Wd * .08, hoodW, Wd * .04); c.fill();
    headlights(c, hoodX1 - Wd * .04, Wd * .86, 1);
  }
  /* kabin */
  c.fillStyle = "rgba(20,32,42,.32)"; rr(c, cabX0 + 2, -Wd / 2 + 4, cabX1 - cabX0, Wd, Wd * .10); c.fill();
  c.fillStyle = bodyGrad(c, Wd, e.body, .12);
  rr(c, cabX0, -Wd / 2, cabX1 - cabX0, Wd, Wd * .10); c.fill();
  sideWindows(c, cabX0 + (cabX1 - cabX0) * .30, cabX0 + (cabX1 - cabX0) * .72, Wd, 2,
    { len: (cabX1 - cabX0) * .26, w: Wd * .12 });
  [-1, 1].forEach(function (s) {
    c.fillStyle = "#1d3648";
    rr(c, cabX1 - Wd * .07, s * Wd * .23 - Wd * .09, Wd * .06, Wd * .18, Wd * .03); c.fill();
    rr(c, cabX0 + Wd * .012, s * Wd * .23 - Wd * .09, Wd * .06, Wd * .18, Wd * .03); c.fill();
  });
  /* atap kabin */
  c.fillStyle = bodyGrad(c, Wd * .80, e.roof, .16);
  rr(c, cabX0 + Wd * .06, -Wd * .40, cabX1 - cabX0 - Wd * .12, Wd * .80, Wd * .12); c.fill();
  c.fillStyle = "#f4c14e"; circ(c, (cabX0 + cabX1) / 2, 0, Wd * .055); c.fill();
  c.fillStyle = "#20272d"; circ(c, (cabX0 + cabX1) / 2 + Wd * .16, -Wd * .14, Wd * .04); c.fill();
  roofSheen(c, cabX0 + 4, cabX1 - 4, Wd * .8, 73, 2);
  couplers(c, L, Wd);
  return { chimneyX: exhX };
}

/* ---------- Diesel kabin penuh + DMU ---------- */
function streamlinedBody(c, x0, x1, Wd, nose) {
  var n = nose || Wd * .55;
  c.beginPath();
  c.moveTo(x0 + Wd * .14, -Wd / 2);
  c.lineTo(x1 - n, -Wd / 2);
  c.quadraticCurveTo(x1 - n * .18, -Wd / 2, x1, -Wd * .20);
  c.quadraticCurveTo(x1 + Wd * .03, 0, x1, Wd * .20);
  c.quadraticCurveTo(x1 - n * .18, Wd / 2, x1 - n, Wd / 2);
  c.lineTo(x0 + Wd * .14, Wd / 2);
  c.quadraticCurveTo(x0, Wd / 2, x0, Wd * .30);
  c.lineTo(x0, -Wd * .30);
  c.quadraticCurveTo(x0, -Wd / 2, x0 + Wd * .14, -Wd / 2);
  c.closePath();
}
function drawCabDiesel(c, e, L, Wd) {
  vehicleShadow(c, L, Wd);
  var x0 = -L / 2, x1 = L / 2;
  bogie(c, x0 + L * .15, L * .23, Wd); bogie(c, x1 - L * .15, L * .23, Wd);
  underframe(c, x0 + 3, x1 - 3, Wd);
  c.fillStyle = bodyGrad(c, Wd, e.body, .16);
  streamlinedBody(c, x0, x1, Wd, L * .13); c.fill();
  /* garis krem menyapu ke hidung */
  [-1, 1].forEach(function (s) {
    c.fillStyle = e.accent;
    c.beginPath();
    c.moveTo(x0 + 4, s * Wd * .335);
    c.lineTo(x1 - L * .16, s * Wd * .335);
    c.quadraticCurveTo(x1 - L * .05, s * Wd * .30, x1 - Wd * .04, s * Wd * .13);
    c.lineTo(x1 - Wd * .04, s * Wd * .20);
    c.quadraticCurveTo(x1 - L * .06, s * Wd * .40, x1 - L * .17, s * Wd * .435);
    c.lineTo(x0 + 4, s * Wd * .435);
    c.closePath(); c.fill();
  });
  if (e.accent2) [-1, 1].forEach(function (s) {
    c.fillStyle = e.accent2;
    rr(c, x0 + 4, s * Wd * .275 - Wd * .026, L * .80, Wd * .052, 3); c.fill();
  });
  /* lubang intip mesin */
  for (var i = 0; i < 5; i++) {
    var x = lerp(x0 + L * .12, x0 + L * .55, i / 4);
    [-1, 1].forEach(function (s) {
      c.fillStyle = "#d8e4ea"; circ(c, x, s * Wd * .445, Wd * .052); c.fill();
      c.fillStyle = "#1d3648"; circ(c, x, s * Wd * .445, Wd * .038); c.fill();
    });
  }
  /* atap terang */
  c.fillStyle = bodyGrad(c, Wd * .54, e.roof, .10);
  rr(c, x0 + L * .045, -Wd * .27, L * .74, Wd * .54, Wd * .18); c.fill();
  [0.14, 0.30, 0.46].forEach(function (t) { fanCircle(c, x0 + L * t, 0, Wd * .145, "#8fa3ae"); });
  var exhX = x0 + L * .62;
  c.fillStyle = "#20272d"; rr(c, exhX - Wd * .09, -Wd * .07, Wd * .18, Wd * .14, Wd * .05); c.fill();
  roofVent(c, x0 + L * .72, 0, L * .06, Wd * .34, "#aebfc7");
  /* kaca kabin */
  [-1, 1].forEach(function (s) {
    c.fillStyle = "#1d3648";
    c.save(); c.translate(x1 - L * .135, s * Wd * .20); c.rotate(s * -.38);
    rr(c, -Wd * .045, -Wd * .13, Wd * .09, Wd * .26, Wd * .04); c.fill();
    c.fillStyle = "rgba(150,200,230,.8)"; rr(c, -Wd * .01, -Wd * .10, Wd * .035, Wd * .20, Wd * .02); c.fill();
    c.restore();
  });
  sideWindows(c, x1 - L * .20, x1 - L * .20, Wd, 1, { len: L * .055, w: Wd * .11 });
  headlights(c, x1 - Wd * .06, Wd * .80, 1);
  c.fillStyle = "#ffe3a1"; circ(c, x1 - Wd * .02, 0, Wd * .055); c.fill();
  roofSheen(c, x0 + L * .08, x0 + L * .72, Wd * .6, 79, 3);
  couplers(c, L, Wd);
  return { chimneyX: exhX };
}
function drawDMU(c, e, L, Wd) {
  vehicleShadow(c, L, Wd);
  var x0 = -L / 2, x1 = L / 2;
  bogie(c, x0 + L * .13, L * .20, Wd); bogie(c, x1 - L * .13, L * .20, Wd);
  underframe(c, x0 + 3, x1 - 3, Wd);
  c.fillStyle = bodyGrad(c, Wd, e.body, .14);
  rr(c, x0, -Wd / 2, L, Wd, Wd * .30); c.fill();
  /* ujung aksen dua kabin */
  [x0, x1].forEach(function (xe, i) {
    c.save();
    rr(c, x0, -Wd / 2, L, Wd, Wd * .30); c.clip();
    c.fillStyle = e.accent;
    if (i === 0) c.fillRect(x0, -Wd / 2, L * .075, Wd);
    else c.fillRect(x1 - L * .075, -Wd / 2, L * .075, Wd);
    c.restore();
  });
  /* garis jendela */
  [-1, 1].forEach(function (s) {
    c.fillStyle = "rgba(18,34,48,.88)";
    rr(c, x0 + L * .10, s * Wd * .425 - Wd * .075, L * .80, Wd * .15, Wd * .06); c.fill();
  });
  sideWindows(c, x0 + L * .15, x1 - L * .15, Wd, 9, { w: Wd * .115, frame: "rgba(255,255,255,.25)" });
  /* pintu */
  [0.245, 0.755].forEach(function (t) {
    var x = x0 + L * t;
    [-1, 1].forEach(function (s) {
      c.fillStyle = dark(e.body, .22);
      rr(c, x - L * .022, s * Wd * .44 - Wd * .06, L * .044, Wd * .12, 3); c.fill();
      c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = Math.max(1.1, Wd * .024);
      line(c, x, s * Wd * .44 - Wd * .055, x, s * Wd * .44 + Wd * .055);
    });
  });
  /* atap + pod AC */
  c.fillStyle = bodyGrad(c, Wd * .54, e.roof, .08);
  rr(c, x0 + L * .07, -Wd * .27, L * .86, Wd * .54, Wd * .18); c.fill();
  [0.24, 0.50, 0.76].forEach(function (t, i) {
    roofVent(c, x0 + L * t, 0, L * .13, Wd * .34, i === 1 ? "#a9bcc5" : "#b9c8cf");
  });
  c.fillStyle = "#39434b";
  circ(c, x0 + L * .38, -Wd * .12, Wd * .05); c.fill();
  circ(c, x0 + L * .62, Wd * .12, Wd * .05); c.fill();
  /* kaca depan dua ujung */
  [[x1 - L * .038, 1], [x0 + L * .038, -1]].forEach(function (p) {
    [-1, 1].forEach(function (s) {
      c.fillStyle = "#16293a";
      c.save(); c.translate(p[0], s * Wd * .19); c.rotate(p[1] * s * -.30);
      rr(c, -Wd * .04, -Wd * .125, Wd * .08, Wd * .25, Wd * .035); c.fill();
      c.fillStyle = "rgba(150,200,230,.85)";
      rr(c, -Wd * .005, -Wd * .095, Wd * .03, Wd * .19, Wd * .015); c.fill();
      c.restore();
    });
    headlights(c, p[0] + p[1] * Wd * .055, Wd * .82, p[1]);
  });
  roofSheen(c, x0 + L * .10, x1 - L * .10, Wd * .62, 83, 3);
  couplers(c, L, Wd);
  return { chimneyX: x0 + L * .38 };
}
function drawEngine(c, e, L, Wd) {
  if (drawSpriteKereta(c, e, L, Wd, 1)) return { chimneyX: L * (e.asapX || 0) };
  if (e.kind === "steam") return drawSteam(c, e, L, Wd);
  if (e.kind === "cab") return drawCabDiesel(c, e, L, Wd);
  if (e.kind === "dmu") return drawDMU(c, e, L, Wd);
  return drawHoodDiesel(c, e, L, Wd);
}

/* ---------- Gerbong ---------- */
function wagonBase(c, L, Wd) {
  vehicleShadow(c, L, Wd);
  bogie(c, -L * .36, L * .22, Wd); bogie(c, L * .36, L * .22, Wd);
  underframe(c, -L / 2 + 2, L / 2 - 2, Wd);
}
function loadTexture(c, x0, x1, Wd, color, seed) {
  c.fillStyle = color;
  rr(c, x0, -Wd / 2, x1 - x0, Wd, Wd * .10); c.fill();
  var r = mulberry(seed);
  for (var i = 0; i < 70; i++) {
    var x = x0 + 4 + r() * (x1 - x0 - 8), y = (r() - .5) * Wd * .88, s = 2 + r() * Wd * .09;
    c.fillStyle = i % 3 === 0 ? dark(color, .22) : (i % 3 === 1 ? lite(color, .20) : color);
    ell(c, x, y, s, s * .68, r() * 3); c.fill();
  }
}
function flatDeck(c, L, Wd, color) {
  c.fillStyle = color || "#4c565e";
  rr(c, -L / 2, -Wd * .48, L, Wd * .96, Wd * .07); c.fill();
  c.fillStyle = "#8a6a48";
  rr(c, -L / 2 + 3, -Wd * .43, L - 6, Wd * .86, Wd * .05); c.fill();
  c.strokeStyle = "rgba(90,62,36,.55)"; c.lineWidth = Math.max(1, Wd * .02);
  for (var i = 1; i < 12; i++) {
    var x = -L / 2 + L * i / 12;
    line(c, x, -Wd * .43, x, Wd * .43);
  }
  [-1, 1].forEach(function (s) {
    c.fillStyle = "#333d45";
    for (var j = 0; j < 6; j++) {
      var x = lerp(-L * .44, L * .44, j / 5);
      rr(c, x - Wd * .03, s * Wd * .465 - Wd * .035, Wd * .06, Wd * .07, 2); c.fill();
    }
  });
}
function drawCarTop(c, x, L, Wd, color, van) {
  c.save(); c.translate(x, 0);
  c.fillStyle = "rgba(20,32,42,.32)"; rr(c, -L / 2 + 2, -Wd / 2 + 4, L, Wd, Wd * .24); c.fill();
  c.fillStyle = "#20272d";
  [-L * .32, L * .32].forEach(function (o) {
    rr(c, o - L * .09, -Wd / 2 - 2, L * .18, Wd * .12, 3); c.fill();
    rr(c, o - L * .09, Wd / 2 - Wd * .10 + 2, L * .18, Wd * .12, 3); c.fill();
  });
  c.fillStyle = bodyGrad(c, Wd, color, .20);
  rr(c, -L / 2, -Wd / 2, L, Wd, van ? Wd * .14 : Wd * .26); c.fill();
  if (van) {
    c.fillStyle = lite(color, .30); rr(c, -L / 2 + 3, -Wd * .40, L * .62, Wd * .80, Wd * .10); c.fill();
    c.fillStyle = "#1d3648"; rr(c, L * .20, -Wd * .38, L * .13, Wd * .76, Wd * .08); c.fill();
    c.fillStyle = "rgba(150,200,230,.85)"; rr(c, L * .255, -Wd * .32, L * .045, Wd * .64, 3); c.fill();
  } else {
    c.fillStyle = "#1d3648"; rr(c, -L * .24, -Wd * .40, L * .46, Wd * .80, Wd * .18); c.fill();
    c.fillStyle = lite(color, .26); rr(c, -L * .15, -Wd * .34, L * .26, Wd * .68, Wd * .14); c.fill();
    c.fillStyle = "rgba(150,200,230,.9)";
    rr(c, L * .13, -Wd * .34, L * .06, Wd * .68, 3); c.fill();
    rr(c, -L * .225, -Wd * .32, L * .05, Wd * .64, 3); c.fill();
  }
  c.fillStyle = "#ffe3a1";
  circ(c, L / 2 - 3, -Wd * .32, Wd * .06); c.fill();
  circ(c, L / 2 - 3, Wd * .32, Wd * .06); c.fill();
  roofSheen(c, -L * .4, L * .4, Wd * .7, 97 + Math.round(x), 2);
  c.restore();
}

function drawWagon(c, w, L, Wd) {
  if (drawSpriteKereta(c, w, L, Wd, w.gemuk || 1.2)) return;
  var x0 = -L / 2, x1 = L / 2, i, x;
  wagonBase(c, L, Wd);

  if (w.type === "coach") {
    c.fillStyle = bodyGrad(c, Wd, w.body, .12);
    rr(c, x0, -Wd / 2, L, Wd, Wd * .16); c.fill();
    [-1, 1].forEach(function (s) {
      c.fillStyle = w.accent;
      rr(c, x0 + 4, s * Wd * .315 - Wd * .026, L - 8, Wd * .052, 3); c.fill();
    });
    sideWindows(c, x0 + L * .13, x1 - L * .13, Wd, 8, { w: Wd * .125 });
    [x0 + L * .045, x1 - L * .045].forEach(function (dx) {
      [-1, 1].forEach(function (s) {
        c.fillStyle = dark(w.body, .25);
        rr(c, dx - L * .02, s * Wd * .43 - Wd * .06, L * .04, Wd * .12, 3); c.fill();
      });
    });
    if (w.panorama) {
      c.fillStyle = bodyGrad(c, Wd * .62, "#d9e2e6", .06);
      rr(c, x0 + L * .05, -Wd * .31, L * .90, Wd * .62, Wd * .18); c.fill();
      var g = c.createLinearGradient(0, -Wd * .24, 0, Wd * .24);
      g.addColorStop(0, "#22425c"); g.addColorStop(.5, "#6fa8cc"); g.addColorStop(1, "#1d3648");
      c.fillStyle = g;
      rr(c, x0 + L * .20, -Wd * .24, L * .60, Wd * .48, Wd * .14); c.fill();
      c.strokeStyle = "rgba(230,242,248,.85)"; c.lineWidth = Math.max(1.4, Wd * .032);
      for (i = 1; i < 7; i++) { x = x0 + L * .20 + L * .60 * i / 7; line(c, x, -Wd * .24, x, Wd * .24); }
      line(c, x0 + L * .20, 0, x0 + L * .80, 0);
    } else {
      c.fillStyle = bodyGrad(c, Wd * .62, "#e3e8ea", .06);
      rr(c, x0 + L * .04, -Wd * .31, L * .92, Wd * .62, Wd * .18); c.fill();
      c.strokeStyle = "rgba(120,140,152,.5)"; c.lineWidth = Math.max(1, Wd * .022);
      for (i = 1; i < 8; i++) { x = x0 + L * i / 8; line(c, x, -Wd * .29, x, Wd * .29); }
      [-.28, 0, .28].forEach(function (t) { roofVent(c, L * t, 0, L * .09, Wd * .26, "#c3ced4"); });
    }
    roofSheen(c, x0 + L * .08, x1 - L * .08, Wd * .55, 101, 3);
  }

  else if (w.type === "boxcar" || w.type === "reefer" || w.type === "livestock") {
    c.fillStyle = bodyGrad(c, Wd, w.body, .10);
    rr(c, x0, -Wd / 2, L, Wd, Wd * .10); c.fill();
    if (w.type === "livestock") {
      /* dinding bilah di dua sisi */
      [-1, 1].forEach(function (s) {
        c.fillStyle = dark(w.body, .34);
        rr(c, x0 + 4, s * Wd * .42 - Wd * .08, L - 8, Wd * .16, 4); c.fill();
        c.fillStyle = lite(w.body, .22);
        for (var j = 0; j < 18; j++) {
          var bx = x0 + 7 + (L - 14) * j / 17;
          rr(c, bx - Wd * .022, s * Wd * .42 - Wd * .08, Wd * .044, Wd * .16, 2); c.fill();
        }
      });
    } else {
      /* rusuk dinding + pintu geser tengah */
      c.strokeStyle = "rgba(16,28,38,.30)"; c.lineWidth = Math.max(1.1, Wd * .024);
      for (i = 1; i < 10; i++) {
        x = x0 + L * i / 10;
        line(c, x, -Wd / 2 + 3, x, -Wd * .33); line(c, x, Wd * .33, x, Wd / 2 - 3);
      }
      [-1, 1].forEach(function (s) {
        c.fillStyle = w.type === "reefer" ? w.accent : dark(w.body, .20);
        rr(c, -L * .11, s * Wd * .425 - Wd * .075, L * .22, Wd * .15, 4); c.fill();
        c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = Math.max(1.1, Wd * .024);
        line(c, 0, s * Wd * .425 - Wd * .07, 0, s * Wd * .425 + Wd * .07);
        if (w.type === "reefer") {
          c.fillStyle = w.accent;
          rr(c, x0 + 4, s * Wd * .325 - Wd * .030, L - 8, Wd * .06, 3); c.fill();
        }
      });
    }
    /* atap */
    var roofC = w.type === "reefer" ? "#eef3f4" : (w.type === "livestock" ? "#4c4238" : lite(w.body, .30));
    c.fillStyle = "rgba(20,32,42,.24)"; rr(c, x0 + L * .03 + 2, -Wd * .34 + 3, L * .94, Wd * .68, Wd * .14); c.fill();
    c.fillStyle = typeof roofC === "string" && roofC[0] === "#" ? bodyGrad(c, Wd * .68, roofC, .08) : roofC;
    rr(c, x0 + L * .03, -Wd * .34, L * .94, Wd * .68, Wd * .14); c.fill();
    c.strokeStyle = "rgba(70,90,105,.42)"; c.lineWidth = Math.max(1, Wd * .022);
    for (i = 1; i < 9; i++) { x = x0 + L * i / 9; line(c, x, -Wd * .32, x, Wd * .32); }
    if (w.type === "reefer") {
      roofVent(c, x1 - L * .13, 0, L * .14, Wd * .42, "#c3ced4");
      c.fillStyle = w.accent; circ(c, x0 + L * .16, 0, Wd * .13); c.fill();
      c.fillStyle = "#fff"; circ(c, x0 + L * .16, 0, Wd * .085); c.fill();
      c.fillStyle = w.accent;
      rr(c, x0 + L * .16 - Wd * .018, -Wd * .062, Wd * .036, Wd * .095, Wd * .018); c.fill();
      circ(c, x0 + L * .16, Wd * .045, Wd * .038); c.fill();
    } else if (w.type === "livestock") {
      [-.25, .25].forEach(function (t) { roofVent(c, L * t, 0, L * .10, Wd * .30, "#5d5044"); });
    } else {
      c.fillStyle = "#8a6a48"; rr(c, x0 + L * .06, -Wd * .07, L * .88, Wd * .14, 4); c.fill();
      c.strokeStyle = "rgba(90,62,36,.6)"; c.lineWidth = Math.max(1, Wd * .02);
      for (i = 1; i < 14; i++) { x = x0 + L * .06 + L * .88 * i / 14; line(c, x, -Wd * .07, x, Wd * .07); }
    }
    roofSheen(c, x0 + L * .08, x1 - L * .08, Wd * .6, 103, 4);
  }

  else if (w.type === "hopper" || w.type === "gondola") {
    c.fillStyle = bodyGrad(c, Wd, w.body, .08);
    rr(c, x0, -Wd / 2, L, Wd, Wd * .09); c.fill();
    c.strokeStyle = "rgba(16,28,38,.38)"; c.lineWidth = Math.max(1.2, Wd * .028);
    for (i = 1; i < 8; i++) {
      x = x0 + L * i / 8;
      line(c, x, -Wd / 2 + 2, x, -Wd * .40); line(c, x, Wd * .40, x, Wd / 2 - 2);
    }
    if (w.covered) {
      c.fillStyle = bodyGrad(c, Wd * .82, lite(w.body, .12) === w.body ? w.body : w.body, .14);
      rr(c, x0 + L * .04, -Wd * .41, L * .92, Wd * .82, Wd * .16); c.fill();
      [-.32, -.11, .11, .32].forEach(function (t) {
        c.fillStyle = "rgba(20,32,42,.26)"; circ(c, L * t + 2, 3, Wd * .145); c.fill();
        c.fillStyle = dark(w.body, .14); circ(c, L * t, 0, Wd * .145); c.fill();
        c.fillStyle = lite(w.body, .24); circ(c, L * t, 0, Wd * .105); c.fill();
        c.fillStyle = "#5d6a72"; rr(c, L * t - Wd * .07, -Wd * .022, Wd * .14, Wd * .044, 3); c.fill();
      });
      roofSheen(c, x0 + L * .1, x1 - L * .1, Wd * .7, 107, 3);
    } else {
      c.fillStyle = "#1c252d"; rr(c, x0 + Wd * .09, -Wd * .415, L - Wd * .18, Wd * .83, Wd * .07); c.fill();
      loadTexture(c, x0 + Wd * .13, x1 - Wd * .13, Wd * .76, w.loadColor || "#9aa4a8", 109);
      c.strokeStyle = dark(w.body, .3); c.lineWidth = Math.max(2, Wd * .05);
      [-.25, 0, .25].forEach(function (t) { line(c, L * t, -Wd * .42, L * t, Wd * .42); });
    }
  }

  else if (w.type === "tanker") {
    c.fillStyle = "#2b353e"; rr(c, x0 + 2, -Wd * .30, L - 4, Wd * .60, Wd * .08); c.fill();
    var tankW = Wd * .84;
    c.fillStyle = "rgba(20,32,42,.30)"; rr(c, x0 + L * .045 + 2, -tankW / 2 + 4, L * .91, tankW, tankW * .42); c.fill();
    c.fillStyle = bodyGrad(c, tankW, w.body, .30);
    rr(c, x0 + L * .045, -tankW / 2, L * .91, tankW, tankW * .42); c.fill();
    /* gelang tangki */
    c.strokeStyle = "rgba(16,28,38,.38)"; c.lineWidth = Math.max(1.6, Wd * .04);
    [.16, .32, .68, .84].forEach(function (t) {
      x = x0 + L * t; line(c, x, -tankW / 2 + 3, x, tankW / 2 - 3);
    });
    c.fillStyle = w.accent;
    rr(c, x0 + L * .475, -tankW / 2, L * .05, tankW, 4); c.fill();
    /* jalan atas + kubah */
    c.fillStyle = "rgba(40,54,66,.75)"; rr(c, x0 + L * .10, -Wd * .055, L * .80, Wd * .11, 4); c.fill();
    c.strokeStyle = "rgba(220,234,242,.5)"; c.lineWidth = Math.max(1, Wd * .02);
    for (i = 1; i < 16; i++) { x = x0 + L * .10 + L * .80 * i / 16; line(c, x, -Wd * .055, x, Wd * .055); }
    dome(c, 0, Wd * .17, w.body);
    c.fillStyle = "#20272d"; circ(c, 0, 0, Wd * .075); c.fill();
    c.fillStyle = w.accent; circ(c, 0, 0, Wd * .038); c.fill();
    [-.34, .34].forEach(function (t) {
      c.fillStyle = "#39434b"; circ(c, L * t, 0, Wd * .07); c.fill();
      c.fillStyle = "#8fa3ae"; circ(c, L * t, 0, Wd * .035); c.fill();
    });
    roofSheen(c, x0 + L * .12, x1 - L * .12, tankW * .8, 113, 3);
  }

  else if (w.type === "logs" || w.type === "lumber" || w.type === "bricks" || w.type === "container" ||
           w.type === "cars" || w.type === "tractors" || w.type === "crane") {
    flatDeck(c, L, Wd, w.body);
    if (w.type === "logs") {
      var rows = [-.315, -.105, .105, .315];
      rows.forEach(function (t, ri) {
        var y = Wd * t, lw = Wd * .20;
        c.save(); c.translate(0, y);
        c.fillStyle = bodyGrad(c, lw, ri % 2 ? dark(w.accent, .08) === w.accent ? w.accent : w.accent : w.accent, .16);
        rr(c, x0 + L * .045, -lw / 2, L * .91, lw, lw * .42); c.fill();
        c.strokeStyle = "rgba(70,46,24,.55)"; c.lineWidth = Math.max(1, Wd * .02);
        [-.22, .05, .28].forEach(function (o) {
          c.beginPath();
          c.moveTo(x0 + L * .07, lw * o);
          c.bezierCurveTo(x0 + L * .35, lw * (o + .10), x0 + L * .65, lw * (o - .10), x1 - L * .07, lw * o);
          c.stroke();
        });
        /* ujung batang */
        [x0 + L * .055, x1 - L * .055].forEach(function (xe) {
          c.fillStyle = "#e0c096"; ell(c, xe, 0, Wd * .045, lw * .44); c.fill();
          c.strokeStyle = "#a87f52"; c.lineWidth = Math.max(1, Wd * .02);
          ell(c, xe, 0, Wd * .028, lw * .28); c.stroke();
          ell(c, xe, 0, Wd * .013, lw * .13); c.stroke();
        });
        c.restore();
      });
      c.strokeStyle = "#26303a"; c.lineWidth = Math.max(2.2, Wd * .055);
      [-.30, 0, .30].forEach(function (t) { line(c, L * t, -Wd * .44, L * t, Wd * .44); });
      roofSheen(c, x0 + L * .1, x1 - L * .1, Wd * .8, 127, 4);
    } else if (w.type === "lumber" || w.type === "bricks") {
      var stacks = w.type === "lumber" ? 3 : 4;
      for (i = 0; i < stacks; i++) {
        var sx0 = x0 + L * .05 + L * .90 * i / stacks + 3, sx1 = x0 + L * .05 + L * .90 * (i + 1) / stacks - 3;
        c.fillStyle = "rgba(20,32,42,.28)"; rr(c, sx0 + 2, -Wd * .38 + 4, sx1 - sx0, Wd * .76, 5); c.fill();
        c.fillStyle = bodyGrad(c, Wd * .76, w.accent, .12);
        rr(c, sx0, -Wd * .38, sx1 - sx0, Wd * .76, 5); c.fill();
        c.strokeStyle = w.type === "lumber" ? "rgba(140,102,60,.65)" : "rgba(110,52,36,.7)";
        c.lineWidth = Math.max(1.1, Wd * .024);
        var n = w.type === "lumber" ? 6 : 5;
        for (var j = 1; j < n; j++) {
          var y = -Wd * .38 + Wd * .76 * j / n;
          line(c, sx0 + 2, y, sx1 - 2, y);
        }
        if (w.type === "bricks") {
          for (var k = 1; k < 5; k++) {
            var bx = lerp(sx0, sx1, k / 5);
            line(c, bx, -Wd * .38 + 2, bx, Wd * .38 - 2);
          }
        }
        c.strokeStyle = "#26303a"; c.lineWidth = Math.max(2, Wd * .045);
        line(c, (sx0 + sx1) / 2, -Wd * .42, (sx0 + sx1) / 2, Wd * .42);
      }
      roofSheen(c, x0 + L * .08, x1 - L * .08, Wd * .7, 131, 4);
    } else if (w.type === "container") {
      [[-.255, w.accent], [.255, "#c96a34"]].forEach(function (p) {
        var cx = L * p[0], cl = L * .46;
        c.fillStyle = "rgba(20,32,42,.30)"; rr(c, cx - cl / 2 + 2, -Wd * .40 + 4, cl, Wd * .80, 6); c.fill();
        c.fillStyle = bodyGrad(c, Wd * .80, p[1], .14);
        rr(c, cx - cl / 2, -Wd * .40, cl, Wd * .80, 6); c.fill();
        c.strokeStyle = "rgba(16,28,38,.35)"; c.lineWidth = Math.max(1.4, Wd * .034);
        for (var j = 1; j < 9; j++) {
          var bx = cx - cl / 2 + cl * j / 9;
          line(c, bx, -Wd * .38, bx, Wd * .38);
        }
        c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = Math.max(1.6, Wd * .04);
        rr(c, cx - cl / 2 + 4, -Wd * .40 + 4, cl - 8, Wd * .80 - 8, 5); c.stroke();
      });
      roofSheen(c, x0 + L * .08, x1 - L * .08, Wd * .7, 137, 3);
    } else if (w.type === "cars") {
      if (w.vans) {
        drawCarTop(c, -L * .255, L * .42, Wd * .72, w.accent, true);
        drawCarTop(c, L * .255, L * .42, Wd * .72, "#e6edef", true);
      } else {
        drawCarTop(c, -L * .325, L * .285, Wd * .66, w.accent, false);
        drawCarTop(c, 0, L * .285, Wd * .66, "#2f6cab", false);
        drawCarTop(c, L * .325, L * .285, Wd * .66, "#e0b96a", false);
      }
    } else if (w.type === "tractors") {
      [-.26, .26].forEach(function (t, ti) {
        c.save(); c.translate(L * t, 0);
        var tl = L * .40;
        c.fillStyle = "rgba(20,32,42,.32)"; rr(c, -tl / 2 + 2, -Wd * .36 + 4, tl, Wd * .72, Wd * .12); c.fill();
        /* roda besar belakang, kecil depan */
        c.fillStyle = "#20272d";
        [-1, 1].forEach(function (s) {
          rr(c, -tl * .46, s * Wd * .36 - Wd * .085, tl * .30, Wd * .17, Wd * .06); c.fill();
          rr(c, tl * .24, s * Wd * .32 - Wd * .065, tl * .20, Wd * .13, Wd * .05); c.fill();
        });
        c.fillStyle = ti ? "#c96a34" : w.accent;
        [-1, 1].forEach(function (s) { circ(c, -tl * .31, s * Wd * .36, Wd * .055); c.fill(); });
        /* kap mesin */
        c.fillStyle = bodyGrad(c, Wd * .44, ti ? "#c96a34" : w.accent, .18);
        rr(c, -tl * .02, -Wd * .22, tl * .50, Wd * .44, Wd * .09); c.fill();
        c.fillStyle = "#20272d"; circ(c, tl * .10, -Wd * .10, Wd * .045); c.fill();
        /* kabin kaca */
        c.fillStyle = "#1d3648"; rr(c, -tl * .44, -Wd * .30, tl * .38, Wd * .60, Wd * .10); c.fill();
        c.fillStyle = lite(ti ? "#c96a34" : w.accent, .18);
        rr(c, -tl * .38, -Wd * .24, tl * .26, Wd * .48, Wd * .08); c.fill();
        c.fillStyle = "rgba(150,200,230,.9)"; rr(c, -tl * .10, -Wd * .26, tl * .05, Wd * .52, 3); c.fill();
        c.restore();
      });
      roofSheen(c, x0 + L * .1, x1 - L * .1, Wd * .6, 139, 2);
    } else if (w.type === "crane") {
      /* pemberat + kabin putar */
      c.fillStyle = "#333d45"; rr(c, x0 + L * .04, -Wd * .36, L * .13, Wd * .72, Wd * .08); c.fill();
      c.fillStyle = bodyGrad(c, Wd * .78, w.accent, .14);
      rr(c, x0 + L * .18, -Wd * .39, L * .20, Wd * .78, Wd * .12); c.fill();
      c.fillStyle = "#1d3648"; rr(c, x0 + L * .30, -Wd * .30, L * .06, Wd * .60, Wd * .06); c.fill();
      c.fillStyle = "rgba(150,200,230,.9)"; rr(c, x0 + L * .335, -Wd * .24, L * .022, Wd * .48, 3); c.fill();
      c.fillStyle = "#26303a"; circ(c, x0 + L * .24, 0, Wd * .13); c.fill();
      /* lengan kisi */
      var bx0 = x0 + L * .36, bx1 = x1 - L * .03;
      c.strokeStyle = "#c47f22"; c.lineWidth = Math.max(2.4, Wd * .065); c.lineCap = "round";
      line(c, bx0, -Wd * .20, bx1, -Wd * .045);
      line(c, bx0, Wd * .20, bx1, Wd * .045);
      c.lineWidth = Math.max(1.4, Wd * .036);
      for (i = 0; i < 8; i++) {
        var t0 = i / 8, t1 = (i + 1) / 8;
        var y0 = lerp(Wd * .20, Wd * .045, t0), y1 = lerp(Wd * .20, Wd * .045, t1);
        line(c, lerp(bx0, bx1, t0), -y0, lerp(bx0, bx1, t1), y1);
        line(c, lerp(bx0, bx1, t0), y0, lerp(bx0, bx1, t1), -y1);
      }
      c.strokeStyle = "#26303a"; c.lineWidth = Math.max(1.4, Wd * .034);
      line(c, x0 + L * .24, 0, bx1, 0);
      c.fillStyle = "#26303a"; circ(c, bx1, 0, Wd * .07); c.fill();
      c.strokeStyle = "#26303a"; c.lineWidth = Math.max(2, Wd * .05);
      c.beginPath(); c.arc(bx1 + Wd * .06, Wd * .05, Wd * .09, Math.PI * .2, Math.PI * 1.5); c.stroke();
      roofSheen(c, x0 + L * .06, x0 + L * .36, Wd * .6, 149, 2);
    }
  }

  else if (w.type === "caboose") {
    c.fillStyle = bodyGrad(c, Wd, w.body, .12);
    rr(c, x0 + L * .07, -Wd / 2, L * .86, Wd, Wd * .12); c.fill();
    [-1, 1].forEach(function (s) {
      c.fillStyle = w.accent;
      rr(c, x0 + L * .09, s * Wd * .325 - Wd * .026, L * .82, Wd * .052, 3); c.fill();
    });
    sideWindows(c, x0 + L * .20, x1 - L * .20, Wd, 4, { w: Wd * .115 });
    /* beranda dua ujung */
    [x0 + L * .035, x1 - L * .035].forEach(function (px) {
      c.fillStyle = "#3a3f45"; rr(c, px - L * .035, -Wd * .46, L * .07, Wd * .92, 4); c.fill();
      c.strokeStyle = "#f2e3c2"; c.lineWidth = Math.max(1.4, Wd * .034);
      line(c, px, -Wd * .46, px, Wd * .46);
    });
    c.fillStyle = bodyGrad(c, Wd * .64, "#4c3a34", .14);
    rr(c, x0 + L * .10, -Wd * .32, L * .80, Wd * .64, Wd * .14); c.fill();
    /* menara pengawas */
    c.fillStyle = "rgba(20,32,42,.30)"; rr(c, -L * .16 + 2, -Wd * .40 + 4, L * .32, Wd * .80, Wd * .12); c.fill();
    c.fillStyle = bodyGrad(c, Wd * .80, w.body, .16);
    rr(c, -L * .16, -Wd * .40, L * .32, Wd * .80, Wd * .12); c.fill();
    sideWindows(c, -L * .07, L * .07, Wd * .86, 2, { w: Wd * .10 });
    c.fillStyle = bodyGrad(c, Wd * .58, "#5d4740", .14);
    rr(c, -L * .13, -Wd * .29, L * .26, Wd * .58, Wd * .10); c.fill();
    c.fillStyle = "#20272d"; circ(c, L * .30, -Wd * .12, Wd * .055); c.fill();
    roofSheen(c, x0 + L * .12, x1 - L * .12, Wd * .55, 151, 3);
  }

  couplers(c, L, Wd);
}
