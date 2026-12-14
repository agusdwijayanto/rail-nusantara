"use strict";
/* ================================================================
   DUNIA MENGEMUDI (irisan C) — POV tegak dari atas.

   Jalurnya sambungan rel asli OpenStreetMap rute terpilih,
   dipadatkan menurut assets/data/skala.js (1 km asli = 150 m
   game) dan lengkungnya dihaluskan gaya kereta mainan supaya
   rangkaian tidak patah. Jalur relnya sendiri, double track,
   empat jalur Jatinegara ke Bekasi, emplasemen, wesel, peron,
   dan gedung stasiun, dibangun dan digambar di
   assets/js/rel-rapi.js: jumlah jalur dan sisi emplasemennya
   dari data asli assets/data/rel-detail.js, gambarnya
   dirapikan gaya game mengikuti referensi Gemini Agus, bukan
   garis mentah peta yang di skala game bergelombang kusut.
   Sungai, jalan besar, dan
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
    if (penting[j] || !terakhir || Math.hypot(p[0] - terakhir[0], p[1] - terakhir[1]) >= .8) {
      petaIdx[j] = bersih.length;
      bersih.push(p);
    }
  });
  idxStasiun = idxStasiun.map(function (j) { return petaIdx[j]; });
  /* Patahan pendek dari graf rel (masuk wesel lalu berbalik
     beberapa meter) dibuang. Berbalik arah yang beneran dibuat
     lengkung putar mulus: di rel asli kereta berhenti dan
     berbalik di situ, di game rangkaian tidak boleh patah.
     Itu bukan cuma Kampung Bandan di Jakarta Kota ke Duri.
     Diukur dari semua kombinasi rute, kereta juga berbalik di
     stasiun persimpangan kalau rutenya pindah lintas yang
     arahnya lawan: Jakarta Kota di tengah, Tanah Abang dari
     Serpong ke Manggarai, Duri dari Tangerang ke Tanah Abang,
     Manggarai dari Depok ke Jatinegara. Dulu titik stasiun
     dilewatkan dari perbaikan ini, jadi di situ rangkaian
     melipat dengan radius 6 meter dan relnya kusut. Sekarang
     semua titik berbalik dapat lengkung putar yang sama, dan
     stasiunnya ditandai berbalik supaya emplasemennya di
     rel-rapi.js digambar sebagai stasiun ujung, bukan tembus. */
  function sudutBelok(a, b, d2) {
    var v1 = [b[0] - a[0], b[1] - a[1]], v2 = [d2[0] - b[0], d2[1] - b[1]];
    var n = Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1]);
    return n ? Math.acos(clamp((v1[0] * v2[0] + v1[1] * v2[1]) / n, -1, 1)) : 0;
  }
  var berubah = true;
  while (berubah) {
    berubah = false;
    for (var q = 1; q < bersih.length - 1; q++) {
      if (idxStasiun.indexOf(q) >= 0) continue;
      var dA0 = Math.hypot(bersih[q][0] - bersih[q - 1][0], bersih[q][1] - bersih[q - 1][1]);
      var dB0 = Math.hypot(bersih[q + 1][0] - bersih[q][0], bersih[q + 1][1] - bersih[q][1]);
      if (sudutBelok(bersih[q - 1], bersih[q], bersih[q + 1]) > 1.65 &&
          (dA0 < 8 || dB0 < 8)) {
        bersih.splice(q, 1);
        idxStasiun = idxStasiun.map(function (j) { return j > q ? j - 1 : j; });
        berubah = true;
        break;
      }
    }
  }
  var stasiunBerbalik = {};
  var adaPutar = true, jagaPutar = 0;
  while (adaPutar && jagaPutar++ < 8) {
    adaPutar = false;
    for (var q2 = 1; q2 < bersih.length - 1; q2++) {
      if (sudutBelok(bersih[q2 - 1], bersih[q2], bersih[q2 + 1]) <= 1.65) continue;
      var urutStasiun = idxStasiun.indexOf(q2);
      if (urutStasiun >= 0) stasiunBerbalik[urutStasiun] = true;
    /* titik berbalik: setengah lingkaran radius 44 meter lalu
       lengkung S balik ke jalur keluarnya. Radius dan panjang
       potongannya hasil ukur semua rute: sesudah penghalusan
       di bawah lengkung putarnya tinggal radius sekitar 20
       meter, dan potongan yang lebih panjang menelan lengkung
       berikutnya di Jakarta Kota sampai patah lagi. */
    function jalanDari(i, arahJalan, jauh) {
      var sisa = jauh;
      while (i + arahJalan >= 0 && i + arahJalan < bersih.length) {
        var a = bersih[i], b = bersih[i + arahJalan];
        var d = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (d >= sisa) return { i: i, p: [lerp(a[0], b[0], sisa / d), lerp(a[1], b[1], sisa / d)] };
        sisa -= d; i += arahJalan;
      }
      return { i: i, p: bersih[i] };
    }
    /* potongan keluar tidak boleh menelan stasiun berikutnya:
       lengkung Kampung Bandan dulu menelan titik Jakarta Kota */
    var batasKeluar = 112;
    idxStasiun.forEach(function (j) {
      if (j <= q2) return;
      var jarakSt = 0;
      for (var jj = q2; jj < j; jj++)
        jarakSt += Math.hypot(bersih[jj + 1][0] - bersih[jj][0],
                              bersih[jj + 1][1] - bersih[jj][1]);
      batasKeluar = Math.min(batasKeluar, Math.max(48, jarakSt - 38));
    });
    var masuk = jalanDari(q2, -1, 10), keluar = jalanDari(q2, 1, batasKeluar);
    var B = bersih[q2];
    var u0 = [B[0] - masuk.p[0], B[1] - masuk.p[1]];
    var uL = Math.hypot(u0[0], u0[1]) || 1; u0 = [u0[0] / uL, u0[1] / uL];
    var n0 = [-u0[1], u0[0]];
    if (n0[0] * (keluar.p[0] - B[0]) + n0[1] * (keluar.p[1] - B[1]) < 0) n0 = [-n0[0], -n0[1]];
    var R = 44, pusat = [masuk.p[0] + n0[0] * R, masuk.p[1] + n0[1] * R];
    var lengkung = [];
    for (var t3 = 0; t3 <= 14; t3++) {
      var a3 = Math.PI * t3 / 14;
      lengkung.push([
        pusat[0] - n0[0] * Math.cos(a3) * R + u0[0] * Math.sin(a3) * R,
        pusat[1] - n0[1] * Math.cos(a3) * R + u0[1] * Math.sin(a3) * R]);
    }
    var E = lengkung[lengkung.length - 1];
    var v0 = [bersih[Math.min(keluar.i + 1, bersih.length - 1)][0] - keluar.p[0],
              bersih[Math.min(keluar.i + 1, bersih.length - 1)][1] - keluar.p[1]];
    var vL = Math.hypot(v0[0], v0[1]) || 1; v0 = [v0[0] / vL, v0[1] / vL];
    var C1 = [E[0] - u0[0] * 46, E[1] - u0[1] * 46];
    var C2 = [keluar.p[0] - v0[0] * 46, keluar.p[1] - v0[1] * 46];
    for (var t4 = 1; t4 <= 16; t4++) {
      var t = t4 / 16, m3 = 1 - t;
      lengkung.push([0, 1].map(function (k) {
        return m3 * m3 * m3 * E[k] + 3 * m3 * m3 * t * C1[k] +
               3 * m3 * t * t * C2[k] + t * t * t * keluar.p[k];
      }));
    }
    var buangDari = masuk.i, buangSampai = keluar.i;
    bersih = bersih.slice(0, buangDari).concat(lengkung, bersih.slice(buangSampai + 1));
    idxStasiun = idxStasiun.map(function (j) {
      if (j > buangSampai) return j - (buangSampai - buangDari + 1) + lengkung.length;
      /* stasiun yang berbalik duduk di awal lengkung putarnya:
         rangkaian berhenti di emplasemen, baru memutar keluar */
      if (j >= buangDari) return buangDari;
      return j;
    });
    adaPutar = true;
    break;
    }
  }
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
    var potong = Math.min(stasiunDi[v] != null ? 7 : 15, dA * .45, dB * .45);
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
     panjang muat di stasiun awal, ke depan sampai penahan ujung.
     Ditambah sedikit dari skala.js karena penghalusan lengkung
     di bawah memakan kedua ujungnya. */
  function arah(p, q) {
    var d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return [(q.x - p.x) / d, (q.y - p.y) / d];
  }
  var mundur = arah(pts[Math.min(8, pts.length - 1)], pts[0]);
  var depan = [];
  for (var m = Math.round((SKALA.relBelakang + 24) / 2.3); m >= 1; m--)
    depan.push({ x: pts[0].x + mundur[0] * m * 2.3, y: pts[0].y + mundur[1] * m * 2.3 });
  var geser = depan.length;
  pts = depan.concat(pts);
  var maju = arah(pts[pts.length - 1 - Math.min(8, pts.length - 1)], pts[pts.length - 1]);
  var ujung = pts[pts.length - 1];
  for (var n2 = 1; n2 <= Math.round((SKALA.relDepan + 20) / 2.3); n2++)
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
  /* Lengkung dihaluskan: rel asli radius 200 meter jadi 30
     meter game sesudah dipadatkan, dan getaran titik
     OpenStreetMap membuat rel bergelombang di persimpangan
     Manggarai Jatinegara. Rata-rata bergerak sekitar 46 meter
     empat kali membuat radiusnya seperti kereta mainan.
     Diukur di semua 132 rute antarstasiun di skala 150:
     radius tersempit 18 meter, itu lengkung putar berbalik
     arah; tikungan biasa lebih lega dari skala lama. Panjang rute
     menyusut sekitar satu persen dari penghalusan ini, bentuk
     dan arah jalurnya tetap bentuk rel aslinya. */
  var asli = pts;
  pts = asli.map(function (q) { return { x: q.x, y: q.y, s0: q.s }; });
  for (var lewat = 0; lewat < 4; lewat++) {
    var sebelum = pts.map(function (q) { return [q.x, q.y]; });
    pts.forEach(function (q, j) {
      var x = 0, y = 0, n = 0;
      for (var k = j - 20; k <= j + 20; k++) {
        var a3 = sebelum[clamp(k, 0, sebelum.length - 1)];
        x += a3[0]; y += a3[1]; n++;
      }
      q.x = x / n; q.y = y / n;
    });
  }
  jalan = 0;
  pts.forEach(function (q, j) {
    if (j) jalan += Math.hypot(q.x - pts[j - 1].x, q.y - pts[j - 1].y);
    q.s = jalan;
  });
  var nolHalus = pts[geser].s;
  pts.forEach(function (q, j) {
    q.s -= nolHalus;
    var a2 = pts[Math.max(0, j - 1)], b2 = pts[Math.min(pts.length - 1, j + 1)];
    q.a = Math.atan2(b2.y - a2.y, b2.x - a2.x);
  });
  return {
    pts: pts, asli: asli, terpakai: terpakai,
    sMin: pts[0].s, sMax: pts[pts.length - 1].s,
    total: pts[geser + idxTitikStasiun[r.stasiun.length - 1]].s,
    stasiun: r.stasiun.map(function (id, n) {
      return { id: id, name: stasiunById(id).name, s: pts[geser + idxTitikStasiun[n]].s,
               berbalik: !!stasiunBerbalik[n] };
    })
  };
}
function titikJalur(jalur, s) {
  var pts = jalur.pts;
  s = clamp(s, jalur.sMin, jalur.sMax);
  /* gambar rel memanggil ini belasan ribu kali per frame,
     hampir selalu berurutan sepanjang jalur: indeks terakhir
     dicoba dulu sebelum cari biner dari awal */
  var lo = jalur._i || 0;
  if (lo > pts.length - 2 || pts[lo].s > s || pts[lo + 1].s < s) {
    var a = 0, b = pts.length - 1;
    while (a < b - 1) {
      var tengah = (a + b) >> 1;
      if (pts[tengah].s <= s) a = tengah; else b = tengah;
    }
    lo = a;
  }
  jalur._i = lo;
  var hi = lo + 1;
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

/* titik jalur yang boleh sedikit lewat ujungnya, diteruskan
   lurus: penahan ujung dan tanah rel stasiun ujung duduk di situ */
function titikJalurLuas(jalur, s) {
  if (s >= jalur.sMin && s <= jalur.sMax) return titikJalur(jalur, s);
  var ujung = titikJalur(jalur, s < jalur.sMin ? jalur.sMin : jalur.sMax);
  var lebih = s < jalur.sMin ? s - jalur.sMin : s - jalur.sMax;
  return { x: ujung.x + Math.cos(ujung.a) * lebih,
           y: ujung.y + Math.sin(ujung.a) * lebih, a: ujung.a };
}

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
  /* rel rapi semua stasiun dan double track-nya, sekalian jadi
     rintangan pemandangan supaya pohon dan rumah tidak berdiri
     di tanah rel, peron, gedung, atau jalan stasiun */
  var relRapi = buatRelRapi(jalur);
  relRapi.rintangan.forEach(function (q) {
    var k = Math.floor(q.x / 24) + ":" + Math.floor(q.y / 24);
    (petak[k] = petak[k] || []).push(q);
  });
  /* stasiun kecil asli di antara stasiun besar (sinyal-berhenti.js),
     peronnya juga rintangan pemandangan */
  var stasiunKecil = tempatStasiunKecil(jalur, r);
  stasiunKecil.forEach(function (st) {
    for (var s = st.s - 62; s <= st.s + 16; s += 6)
      [-7, -3.5, 0].forEach(function (d) {
        var q = titikSD(jalur, s, d);
        var k = Math.floor(q.x / 24) + ":" + Math.floor(q.y / 24);
        (petak[k] = petak[k] || []).push(q);
      });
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
        kind: p2.y > SKALA.mPerKm * 15 && rnd() < .38 ? "pine" : rnd() < .3 ? "palm" : "broad",
        seed: 11000 + (nomor++) * 29
      });
    }
  }
  tegak.sort(function (a, b) { return a.y - b.y; });

  return { jalur: jalur, ladang: ladang, tegak: tegak, relRapi: relRapi,
           stasiunKecil: stasiunKecil };
}

/* ================================================================
   GAMBAR DUNIA — kamera {x, y, px, ax, ay}: titik dunia (x, y)
   diletakkan di piksel layar (ax, ay), px piksel per meter.
   Mengembalikan sumber asap dalam piksel layar, atau null.
   ================================================================ */
/* bagian diam dunia: rumput, sawah, sungai, jalan, rel,
   stasiun, rumah, pohon. Digambar ke kanvas cadangan oleh
   gambarDuniaMengemudi di bawah, bukan tiap frame. */
function gambarDuniaStatis(c, w, h, dunia, kam) {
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
      /* rumpun rumput kecil hilang di zoom jauh, di layar
         tinggal bintik dan cuma membebani frame */
      for (i = 0; i < (kam.px >= 5 ? 9 : 0); i++) {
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

  /* rel rapi semua stasiun, double track, dan empat jalur
     Jatinegara Bekasi dalam satu gaya referensi Gemini Agus;
     papan namanya dikembalikan buat digambar paling atas */
  var papan = gambarRelRapi(c, dunia, lihat, kam.px)
    .concat(gambarStasiunKecil(c, dunia, lihat));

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

  c.restore();
  return papan;
}

/* Cache gambar diam: dunia statis digambar sekali ke kanvas
   cadangan yang lebih besar dari layar, frame berikutnya
   tinggal menempelkannya bergeser mengikuti kamera, lalu
   menggambar yang hidup saja: zona, sinyal, kereta, penanda,
   papan nama. Digambar ulang cuma kalau kamera hampir keluar
   dari cadangan, zoom berubah, atau layar berubah ukuran.
   Dulu emplasemen padat Manggarai Jatinegara digambar penuh
   tiap frame dan frame-nya parah kata Agus. */
function gambarDuniaMengemudi(c, w, h, dunia, kam, m, time) {
  var jalur = dunia.jalur;
  var lihat = {
    x0: kam.x - kam.ax / kam.px - 34, y0: kam.y - kam.ay / kam.px - 34,
    x1: kam.x + (w - kam.ax) / kam.px + 34, y1: kam.y + (h - kam.ay) / kam.px + 34
  };
  var MARGIN = 320, cache = dunia._cache;
  var geserX = cache ? (kam.x - cache.x) * kam.px : 0;
  var geserY = cache ? (kam.y - cache.y) * kam.px : 0;
  if (!cache || cache.w !== w || cache.h !== h ||
      Math.abs(cache.px / kam.px - 1) > .02 ||
      Math.abs(geserX) > MARGIN - 70 || Math.abs(geserY) > MARGIN - 70) {
    var dpr = c.getTransform().a || 1;
    var kanvas = cache && cache.kanvas || document.createElement("canvas");
    kanvas.width = Math.round((w + MARGIN * 2) * dpr);
    kanvas.height = Math.round((h + MARGIN * 2) * dpr);
    var cc = kanvas.getContext("2d");
    cc.setTransform(dpr, 0, 0, dpr, 0, 0);
    var papanCache = gambarDuniaStatis(cc, w + MARGIN * 2, h + MARGIN * 2, dunia,
      { x: kam.x, y: kam.y, px: kam.px, ax: kam.ax + MARGIN, ay: kam.ay + MARGIN });
    cache = dunia._cache = { kanvas: kanvas, x: kam.x, y: kam.y, px: kam.px,
                             w: w, h: h, papan: papanCache };
    geserX = 0; geserY = 0;
  }
  c.drawImage(cache.kanvas, -MARGIN - geserX, -MARGIN - geserY,
    w + MARGIN * 2, h + MARGIN * 2);
  var papan = cache.papan;
  c.save();
  c.translate(kam.ax, kam.ay);
  c.scale(kam.px, kam.px);
  c.translate(-kam.x, -kam.y);
  c.lineCap = "round"; c.lineJoin = "round";

  /* garis kuning titik pas dan sinyal per blok di atas relnya
     (sinyal-berhenti.js), di bawah kereta */
  gambarSinyalZona(c, dunia, m, lihat);

  /* ---------- rangkaian utuh mengikuti lengkung ---------- */
  var e = m.kereta;
  var kendaraan = [{ data: e, lok: true, s: m.posisi, L: e.length }];
  var kursor = m.posisi - e.length / 2;
  /* double heading: kepala kedua tepat di belakang kepala
     utama, gerbongnya sesudah itu. Paket satu sprite utuh dua
     gerbong menyatu, tidak ada kendaraan lain. */
  if (m.keretaKedua) {
    kursor -= SKALA.jarakGerbong;
    kendaraan.push({ data: m.keretaKedua, lok: true, kedua: true,
                     s: kursor - m.keretaKedua.length / 2, L: m.keretaKedua.length });
    kursor -= m.keretaKedua.length;
  }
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
    /* lokomotif yang jalan mundur tanpa diputar di tujuan
       badannya menghadap belakang, rangkaiannya tetap sama */
    var mundur = k.lok && m.lokMundur;
    var hasil = diSatuanGambar(c, k.x, k.y, k.a + (mundur ? Math.PI : 0), function () {
      return k.lok
        ? drawEngine(c, k.data, k.L * GAMBAR_M, 4.2 * GAMBAR_M)
        : drawWagon(c, k.data, k.L * GAMBAR_M, 4.05 * GAMBAR_M);
    });
    if (k.lok && !k.kedua && hasil && hasil.chimneyX)
      cerobongM = hasil.chimneyX / GAMBAR_M * (mundur ? -1 : 1);
  });

  /* gelombang klakson dari hidung lokomotif */
  var sejakKlakson = m.klaksonNyala
    ? (time - m.klaksonPada) % 780
    : time - (m.klaksonBerhenti || -9999);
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

  /* penanda ketuk berhenti dan bongkar muat di atas kereta */
  gambarPenandaBerhenti(c, dunia, m, lihat, kam, time);

  /* papan nama stasiun tegak, di atas segalanya supaya terbaca.
     Besarnya dijaga kira-kira sama di layar: zoom dekat tidak
     jadi raksasa menutup kereta, zoom jauh tetap terbaca. */
  var skalaPapan = clamp(8 / kam.px, .3, 1.8);
  papan.forEach(function (p) {
    c.save(); c.translate(p.x, p.y); c.scale(skalaPapan, skalaPapan);
    c.font = "800 3.1px 'Baloo 2', 'Nunito', sans-serif";
    var lebar = c.measureText(p.name).width + 4.6;
    c.fillStyle = "rgba(30,60,40,.4)";
    rr(c, -lebar / 2 + .25, -2.2 + .45, lebar, 4.4, 1.3); c.fill();
    c.fillStyle = "#ffffff";
    rr(c, -lebar / 2, -2.2, lebar, 4.4, 1.3); c.fill();
    c.fillStyle = "#d6453a"; circ(c, -lebar / 2 + 1.7, 0, .72); c.fill();
    c.fillStyle = "#fff"; circ(c, -lebar / 2 + 1.7, 0, .32); c.fill();
    c.fillStyle = "#1d2b26"; c.textAlign = "left"; c.textBaseline = "middle";
    c.fillText(p.name, -lebar / 2 + 3.1, .12);
    c.restore();
  });

  c.restore();

  if (keretaPaket(e)) return null;
  if (e.kind !== "steam" && m.throttle < 3 && m.kecepatan < 2) return null;
  var ax = lok.x + Math.cos(lok.a) * cerobongM;
  var ay = lok.y + Math.sin(lok.a) * cerobongM;
  return {
    x: kam.ax + (ax - kam.x) * kam.px,
    y: kam.ay + (ay - kam.y) * kam.px,
    kind: e.kind, scale: kam.px / 7
  };
}
