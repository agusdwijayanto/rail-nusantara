"use strict";
/* ================================================================
   REL RAPI SEMUA STASIUN DAN DOUBLE TRACK — gaya game.

   Patokannya gambar referensi Gemini buatan Agus, yang dulu
   jadi sampel Jakarta Kota dan disetujui Agus di Space, lalu
   atas kata Agus dipakai ke semua stasiun: bantalan kayu
   cokelat rapat teratur, tanah rel abu-abu kecokelatan
   bertekstur batu kecil dengan bahu pasir, dua batang baja
   terang, jalur sejajar rapi, peron abu-abu garis kuning
   dengan kanopi hijau, gedung stasiun atap merah, sinyal
   lampu, portal tiang listrik kereta. Sudut referensinya
   agak dari samping, game tetap tegak lurus dari atas; yang
   ditiru gaya rel dan stasiunnya.

   Cara gambarnya bukan garis mentah OpenStreetMap. Di skala
   game garis mentah itu bergelombang, saling menyilang kayak
   benang kusut, ada garis baja telanjang dan ujung jalur
   berhenti di rumput, dinilai Agus dan Muse langsung di 12
   stasiun. Di sini satu pembangun umum menyusun semua jalur
   di rangka rute, s meter sepanjang jalur kereta dan d meter
   menyamping (positif ke kanan arah jalan), dari data aslinya
   di assets/data/rel-detail.js:

   - jalur kereta di d 0, jalur sebelah di kanan seperti
     jalan kiri kereta Indonesia, double track di semua
     sambungan;
   - Jatinegara ke Bekasi empat jalur, satu-satunya sambungan
     empat jalur hasil cek data;
   - emplasemen tiap stasiun sebanyak jalur aslinya di titik
     stasiun (Jakarta Kota 11, Manggarai 13, Jatinegara,
     Bekasi, Cikarang, Bogor 8, Serpong 7, Tanah Abang dan
     Tangerang 6, Duri 5, Gambir dan Depok 4), di sisi fisik
     emplasemen aslinya, sejajar lurus di peron lalu menyatu
     halus sebagai satu kipas wesel, tidak ada yang menyilang;
   - stasiun awal, tujuan, dan stasiun berbalik arah jadi
     stasiun ujung: semua jalur berhenti di penahan ujung,
     kipas weselnya di sisi rute saja.

   Jumlah jalur tidak dikurangi dan double track tetap, itu
   fondasi multiplayer nanti: satu jalur arah pergi, satu
   jalur arah pulang, emplasemen buat simpangan. Yang
   dirapikan gambarnya, bukan jaringannya. Satu gaya yang sama
   dari ujung ke ujung perjalanan, tidak ada batas sampel.
   ================================================================ */

var REL_SEBELAH = 9;        /* jalur sebelah, kanan arah jalan */
/* jarak jalur dari jalur kereta, sama seperti sampel Jakarta
   Kota yang disetujui: peron di celah pertama, peron kedua di
   celah yang lebih lebar sesudah jalur keempat */
var REL_JARAK = [9, 16.8, 23.6, 30.4, 38.9, 45.7, 52.5, 59.3, 66.1, 72.9, 79.7, 86.5];

function relHalus(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function titikSD(jalur, s, d) {
  var p = titikJalurLuas(jalur, s);
  return { x: p.x - Math.sin(p.a) * d, y: p.y + Math.cos(p.a) * d, a: p.a, s: s, d: d };
}
/* radius lengkung jalur kereta di s, meter game. Tikungan biasa
   tersempit sekitar 45, lengkung putar berbalik arah di bawah
   30; bedanya dipakai supaya kipas wesel tidak masuk lengkung
   putar dan portal serta sinyal tidak berdiri di situ. */
function radiusJalur(jalur, s) {
  var p1 = titikJalurLuas(jalur, s - 10), p2 = titikJalurLuas(jalur, s + 10);
  var da = p2.a - p1.a;
  while (da > Math.PI) da -= Math.PI * 2;
  while (da < -Math.PI) da += Math.PI * 2;
  return Math.abs(da) > .001 ? 20 / Math.abs(da) : 9999;
}

/* Satu jalur rel adalah profil jarak menyampingnya: titik
   [s, d] berurutan, di antaranya dihaluskan. Kipas wesel,
   wesel silang, dan jalur lurus semuanya bentuk yang sama,
   jadi tanah rel, bantalan, dan bajanya satu kode gambar. */
function buatLane(jenis, profil, penahan) {
  var bersih = [];
  profil.forEach(function (q) {
    if (!bersih.length || q[0] > bersih[bersih.length - 1][0] + .5) bersih.push(q);
    else bersih[bersih.length - 1] = q;
  });
  return {
    jenis: jenis, profil: bersih,
    s0: bersih[0][0], s1: bersih[bersih.length - 1][0],
    penahan: penahan || []
  };
}
function dLane(lane, s) {
  var p = lane.profil;
  if (s <= p[0][0]) return p[0][1];
  for (var i = 1; i < p.length; i++) {
    if (s > p[i][0]) continue;
    var t = (s - p[i - 1][0]) / Math.max(.001, p[i][0] - p[i - 1][0]);
    return lerp(p[i - 1][1], p[i][1], relHalus(t));
  }
  return p[p.length - 1][1];
}
function titikLane(jalur, lane, s) {
  var q = titikSD(jalur, s, dLane(lane, s));
  var s2 = s + 1.4 <= lane.s1 ? s + 1.4 : s - 1.4;
  var q2 = titikSD(jalur, s2, dLane(lane, s2));
  q.a = s2 > s ? Math.atan2(q2.y - q.y, q2.x - q.x)
               : Math.atan2(q.y - q2.y, q.x - q2.x);
  return q;
}

/* ================================================================
   SUSUNAN STASIUN — satu pembangun buat 12 stasiun.
   Jenisnya dari tempat stasiun di rute: awal dan tujuan
   stasiun ujung, tengah tembus dua kipas, berbalik stasiun
   ujung yang jalur keretanya memutar keluar.
   ================================================================ */
function susunStasiun(jalur, st, i) {
  var data = EMPLASEMEN_OSM[st.id];
  var jenis = i === 0 ? "awal"
    : i === jalur.stasiun.length - 1 ? "tujuan"
    : st.berbalik ? "berbalik" : "tengah";
  /* sisi emplasemen dari arah peta aslinya, jadi tetap di sisi
     fisik yang sama dari rute arah mana pun. Arah jalurnya
     diambil sedikit di belakang titik stasiun buat stasiun
     berbalik, di titiknya sendiri jalur sudah mulai memutar. */
  var a = titikJalurLuas(jalur, st.s + (jenis === "berbalik" ? -34 : 0)).a;
  var arahYard = data.arah * Math.PI / 180;
  var sisi = -Math.sin(a) * Math.cos(arahYard) + Math.cos(a) * Math.sin(arahYard) >= 0 ? 1 : -1;
  /* jalur emplasemen: semua jalur aslinya selain jalur kereta
     dan jalur sebelah. Kalau emplasemennya sesisi dengan jalur
     sebelah, jalur pertamanya di belakang jalur sebelah. */
  var mulai = sisi > 0 ? 1 : 0;
  var yard = REL_JARAK.slice(mulai, mulai + data.jalur - 2)
    .map(function (d) { return sisi * d; });
  var lebar = Math.abs(yard[yard.length - 1]);
  var kipas = Math.round(44 + lebar * .78);
  var susun = {
    st: st, i: i, jenis: jenis, sisi: sisi, yard: yard,
    jumlah: data.jalur,
    /* kipas menyatu ke jalur kereta, atau ke jalur sebelah
       kalau emplasemennya di sisi itu, supaya tidak menyilang */
    targetKiri: sisi > 0 ? REL_SEBELAH : 0,
    targetKanan: sisi > 0 ? REL_SEBELAH : 0,
    kiri: null, kanan: null
  };
  if (jenis === "awal") {
    susun.kiri = { penahan: true, sCore: st.s - 138, sUjung: st.s - 138 };
    susun.kanan = { penahan: false, sCore: st.s + 14, kipas: kipas };
  } else if (jenis === "tujuan") {
    susun.kiri = { penahan: false, sCore: st.s - 82, kipas: kipas };
    susun.kanan = { penahan: true, sCore: st.s + 40, sUjung: st.s + 40 };
  } else if (jenis === "berbalik") {
    /* emplasemen berhenti sebelum jalur kereta mulai memutar,
       supaya jalur, peron, dan gedungnya tetap lurus dan tidak
       ikut melengkung di lengkung putar */
    susun.kiri = { penahan: false, sCore: st.s - 86, kipas: Math.round(kipas * .82) };
    susun.kanan = { penahan: true, sCore: st.s - 10, sUjung: st.s - 10 };
  } else {
    susun.kiri = { penahan: false, sCore: st.s - 82, kipas: kipas };
    susun.kanan = { penahan: false, sCore: st.s + 22, kipas: kipas };
  }
  /* Kipas tidak boleh masuk lengkung putar berbalik arah,
     contoh kipas belakang Jakarta Kota di rute Duri ke Gambir
     yang di belakangnya ada lengkung Kampung Bandan. Kalau
     lengkung putar ada di dalam jangkauan kipas, kipasnya
     dipendekkan sampai sebelum lengkung itu. */
  [["kiri", -1], ["kanan", 1]].forEach(function (x) {
    var sisiSusun = susun[x[0]];
    if (sisiSusun.penahan) return;
    for (var d = 12; d <= sisiSusun.kipas + 8; d += 4) {
      if (radiusJalur(jalur, sisiSusun.sCore + x[1] * d) < 34) {
        sisiSusun.kipas = Math.max(34, d - 10);
        break;
      }
    }
    sisiSusun.sUjung = sisiSusun.sCore + x[1] * sisiSusun.kipas;
  });
  return susun;
}

/* Profil satu jalur emplasemen dari susunan stasiunnya. Kipas
   weselnya berurutan seperti wesel beneran: jalur dalam
   menyatu duluan, jalur luar paling akhir, jadi tenggorokannya
   menyebar sepanjang kipas dan tidak jadi satu titik baja
   rapat tempat semua jalur bertumpuk. */
function profilYard(susun, d, kiri, kanan) {
  var p = [];
  function ujungKipas(sisiSusun, target, arah) {
    var faktor = .36 + .64 * Math.min(1, Math.abs(d - target) / 68);
    return sisiSusun.sCore + arah * sisiSusun.kipas * faktor;
  }
  if (kiri) {
    if (!susun.kiri.penahan)
      p.push([ujungKipas(susun.kiri, susun.targetKiri, -1), susun.targetKiri]);
    p.push([susun.kiri.sCore, d]);
  }
  if (kanan) {
    p.push([susun.kanan.sCore, d]);
    if (!susun.kanan.penahan)
      p.push([ujungKipas(susun.kanan, susun.targetKanan, 1), susun.targetKanan]);
  }
  return p;
}
function penahanYard(susun, d, kiri, kanan) {
  var p = [];
  if (kiri && susun.kiri.penahan) p.push({ s: susun.kiri.sUjung - 1.2, d: d });
  if (kanan && susun.kanan.penahan) p.push({ s: susun.kanan.sUjung + 1.2, d: d });
  return p;
}

function buatRelRapi(jalur) {
  var susunan = jalur.stasiun.map(function (st, i) { return susunStasiun(jalur, st, i); });
  var lanes = [];
  var awal = susunan[0], tujuan = susunan[susunan.length - 1];

  /* sambungan empat jalur: dua jalur emplasemen pertama kedua
     stasiunnya adalah jalur fisik yang sama dan jalan terus di
     tengah, jalur emplasemen sisanya menyatu ke jalur terluar
     pasangan itu supaya tidak menyilangnya */
  var empat = {};
  for (var i = 0; i < susunan.length - 1; i++) {
    var A = susunan[i], B = susunan[i + 1];
    var isEmpat = EMPAT_JALUR_OSM.some(function (e) {
      return (e[0] === A.st.id && e[1] === B.st.id) ||
             (e[1] === A.st.id && e[0] === B.st.id);
    });
    if (isEmpat && A.sisi === B.sisi) {
      empat[i] = true;
      A.targetKanan = A.yard[1];
      B.targetKiri = B.yard[1];
    } else if (A.sisi === B.sisi && !A.kanan.penahan && !B.kiri.penahan &&
               B.kiri.sUjung - A.kanan.sUjung < 20) {
      /* dua kipas sesisi yang berdesakan dipendekkan berdua,
         tetap ada double track bersih di antaranya. Kipas di
         sisi lawan boleh lewat, jalurnya tidak bertemu. */
      var lebih = 20 - (B.kiri.sUjung - A.kanan.sUjung);
      A.kanan.kipas = Math.max(36, A.kanan.kipas - lebih / 2);
      B.kiri.kipas = Math.max(36, B.kiri.kipas - lebih / 2);
      A.kanan.sUjung = A.kanan.sCore + A.kanan.kipas;
      B.kiri.sUjung = B.kiri.sCore - B.kiri.kipas;
    }
  }

  /* jalur kereta dan jalur sebelah dari penahan ke penahan.
     Di stasiun berbalik jalur kereta memutar keluar apa
     adanya, jalur sebelah ikut sejajar di lengkung putarnya. */
  [0, REL_SEBELAH].forEach(function (d, n) {
    lanes.push(buatLane(n ? "sebelah" : "kereta",
      [[awal.kiri.sUjung, d], [tujuan.kanan.sUjung, d]],
      [{ s: awal.kiri.sUjung - 1.2, d: d }, { s: tujuan.kanan.sUjung + 1.2, d: d }]));
  });

  susunan.forEach(function (susun, n) {
    susun.yard.forEach(function (d, k) {
      /* dua jalur pertama sambungan empat jalur dibuat sekali
         sebagai jalur tembus di bawah, bukan dua kipas */
      if (k < 2 && (empat[n] || empat[n - 1])) return;
      lanes.push(buatLane("emplasemen", profilYard(susun, d, true, true),
        penahanYard(susun, d, true, true)));
    });
  });
  Object.keys(empat).forEach(function (n) {
    var A = susunan[+n], B = susunan[+n + 1];
    [0, 1].forEach(function (k) {
      var d = A.yard[k];
      lanes.push(buatLane("utama",
        profilYard(A, d, true, false).concat(profilYard(B, d, false, true)),
        penahanYard(A, d, true, false).concat(penahanYard(B, d, false, true))));
    });
  });

  /* satu wesel silang di tengah sambungan yang cukup panjang,
     di double track bersih di luar kipas dan lengkung putar */
  for (var j = 0; j < susunan.length - 1; j++) {
    var dari = susunan[j].kanan.sUjung + 34, sampai = susunan[j + 1].kiri.sUjung - 34;
    if (sampai - dari < 150) continue;
    var tengah = (dari + sampai) / 2;
    if (radiusJalur(jalur, tengah) < 60) continue;
    lanes.push(buatLane("silang",
      [[tengah - 24, j % 2 ? REL_SEBELAH : 0],
       [tengah + 24, j % 2 ? 0 : REL_SEBELAH]]));
  }

  /* rintangan pemandangan: tanah rel, peron, gedung, dan jalan
     stasiun, supaya pohon dan rumah hiasan tidak berdiri di situ */
  var rintangan = [];
  /* tepi tanah rel tidak berubah selama perjalanan, jadi
     diingat per setengah meter: dulu dihitung ulang dari semua
     jalur ribuan kali tiap frame, itu yang bikin frame parah
     di emplasemen padat Manggarai Jatinegara */
  var tepiIngat = {};
  function tepiDi(s) {
    var kunci = Math.round(s * 2);
    if (tepiIngat[kunci]) return tepiIngat[kunci];
    var d0 = 0, d1 = REL_SEBELAH;
    lanes.forEach(function (lane) {
      if (s < lane.s0 - 2 || s > lane.s1 + 2) return;
      var d = dLane(lane, clamp(s, lane.s0, lane.s1));
      d0 = Math.min(d0, d); d1 = Math.max(d1, d);
    });
    return tepiIngat[kunci] = [d0 - 4.2, d1 + 4.2];
  }
  for (var s = awal.kiri.sUjung; s <= tujuan.kanan.sUjung; s += 6) {
    var tepi = tepiDi(s);
    for (var d2 = tepi[0]; d2 <= tepi[1]; d2 += 6) rintangan.push(titikSD(jalur, s, d2));
  }
  susunan.forEach(function (susun) {
    var g = gedungStasiun(susun);
    for (var s2 = g.s0 - 8; s2 <= g.s1 + 8; s2 += 6)
      for (var d3 = Math.min(g.dJalan, 0) - 6; d3 <= Math.max(g.dJalan, 0) + 6; d3 += 6)
        rintangan.push(titikSD(jalur, s2, d3));
  });

  return { lanes: lanes, susunan: susunan, rintangan: rintangan, tepiDi: tepiDi };
}

/* tempat peron, gedung, dan jalan satu stasiun. Gedungnya di
   sisi lawan emplasemen supaya dekat dan kelihatan, peron
   tengahnya di celah jalur kereta dan jalur berikutnya. */
function gedungStasiun(susun) {
  var st = susun.st, sisi = susun.sisi;
  var rentang = {
    awal: [st.s - 126, st.s + 26], tengah: [st.s - 88, st.s + 28],
    tujuan: [st.s - 88, st.s + 32], berbalik: [st.s - 92, st.s - 4]
  }[susun.jenis];
  /* gedung sesisi jalur sebelah: peronnya di belakang jalur
     sebelah. Gedung di sisi kosong: peronnya rapat jalur kereta. */
  var sesisiSebelah = sisi < 0;
  return {
    s0: rentang[0], s1: rentang[1],
    peronTengah: sisi > 0 ? [2.9, 6.1] : [-6.1, -2.9],
    peronGedung: sesisiSebelah ? [11.7, 15.3] : [-6.1, -2.9],
    dGedung: sesisiSebelah ? 22.5 : -14.5,
    dJalan: sesisiSebelah ? 32.5 : -24.5,
    sGedung: st.s - (susun.jenis === "awal" || susun.jenis === "berbalik" ? 48 : 30)
  };
}

/* ================================================================
   GAMBAR REL RAPI — semua dalam meter dunia, tegak dari atas.
   Yang digambar cuma rentang s yang kelihatan di kamera;
   lengkung putar bisa membuat dua rentang kelihatan sekaligus.
   Mengembalikan papan nama stasiun buat digambar paling atas.
   ================================================================ */
function rentangKelihatan(jalur, lihat) {
  var rentang = [];
  jalur.pts.forEach(function (p) {
    if (p.x < lihat.x0 || p.x > lihat.x1 || p.y < lihat.y0 || p.y > lihat.y1) return;
    var akhir = rentang[rentang.length - 1];
    if (akhir && p.s - akhir[1] < 44) akhir[1] = p.s;
    else rentang.push([p.s, p.s]);
  });
  if (!rentang.length) rentang.push([jalur.sMin, jalur.sMin]);
  var hasil = [];
  rentang.forEach(function (r) {
    var akhir = hasil[hasil.length - 1];
    if (akhir && r[0] - 30 <= akhir[1]) akhir[1] = Math.max(akhir[1], r[1] + 30);
    else hasil.push([r[0] - 30, r[1] + 30]);
  });
  return hasil;
}
function diRentang(rentang, s, margin) {
  return rentang.some(function (r) { return s >= r[0] - (margin || 0) && s <= r[1] + (margin || 0); });
}

function gambarRelRapi(c, dunia, lihat, px) {
  var jalur = dunia.jalur, rel = dunia.relRapi;
  var rentang = rentangKelihatan(jalur, lihat);
  /* lihat punya margin 34 meter buat jangkauan rentang s, tapi
     yang digambar cuma yang beneran masuk layar ditambah
     sedikit. Dulu batu dan bantalan 34 meter di luar layar
     ikut digambar tiap frame. Detail kecil juga mengikuti
     zoom: batu tanah rel dan bantalan rapat penuh di zoom
     dekat dan standar, dikurangi saat jauh karena di layar
     tinggal seukuran piksel. Jumlah jalur dan gayanya sama. */
  var ketat = { x0: lihat.x0 + 26, y0: lihat.y0 + 26,
                x1: lihat.x1 - 26, y1: lihat.y1 - 26 };
  px = px || 10;
  var batuFaktor = px >= 7 ? 1 : px >= 4.5 ? .4 : .15;
  var jarakBantalan = px >= 7 ? 1.5 : px >= 4.5 ? 3 : 4.5;
  function kelihatan(q, m) {
    return q.x >= ketat.x0 - (m || 0) && q.x <= ketat.x1 + (m || 0) &&
           q.y >= ketat.y0 - (m || 0) && q.y <= ketat.y1 + (m || 0);
  }
  /* pita di rangka rute: s0..s1, d0..d1, mengikuti lengkung */
  function pita(s0, s1, d0, d1, warna) {
    c.fillStyle = warna;
    c.beginPath();
    var s, q;
    for (s = s0; s <= s1; s += 4) { q = titikSD(jalur, s, d0); if (s === s0) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y); }
    q = titikSD(jalur, s1, d0); c.lineTo(q.x, q.y);
    for (s = s1; s >= s0; s -= 4) { q = titikSD(jalur, s, d1); c.lineTo(q.x, q.y); }
    q = titikSD(jalur, s0, d1); c.lineTo(q.x, q.y);
    c.closePath(); c.fill();
  }
  function garisSD(s0, s1, d, lebar, warna, putus) {
    c.save();
    if (putus) c.setLineDash(putus);
    c.strokeStyle = warna; c.lineWidth = lebar;
    c.beginPath();
    for (var s = s0; s <= s1; s += 3) {
      var q = titikSD(jalur, s, d);
      if (s === s0) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y);
    }
    var akhir = titikSD(jalur, s1, d);
    c.lineTo(akhir.x, akhir.y);
    c.stroke();
    c.restore();
  }
  function kotakSD(s, d, panjang, lebar, warna, r) {
    var q = titikSD(jalur, s, d);
    c.save(); c.translate(q.x, q.y); c.rotate(q.a);
    c.fillStyle = warna;
    rr(c, -panjang / 2, -lebar / 2, panjang, lebar, r == null ? .3 : r); c.fill();
    c.restore();
    return q;
  }
  var stasiunKelihatan = rel.susunan.filter(function (susun) {
    return rentang.some(function (r) {
      return susun.kiri.sUjung - 40 <= r[1] && susun.kanan.sUjung + 40 >= r[0];
    });
  });

  /* ---------- jalan dan halaman stasiun ---------- */
  stasiunKelihatan.forEach(function (susun) {
    var g = gedungStasiun(susun);
    var d0 = Math.min(g.dJalan - 3.5, g.dJalan + 3.5), d1 = Math.max(g.dJalan - 3.5, g.dJalan + 3.5);
    pita(g.s0 - 4, g.s1 + 4, d0, d1, "#7e7c74");
    garisSD(g.s0 - 4, g.s1 + 4, d0, .3, "rgba(150,140,118,.9)");
    garisSD(g.s0 - 4, g.s1 + 4, d1, .3, "rgba(150,140,118,.9)");
    garisSD(g.s0, g.s1, g.dJalan, .28, "rgba(244,227,188,.9)", [3, 3]);
    var tepiPeron = g.dJalan > 0 ? g.peronGedung[1] : g.peronGedung[0];
    pita(g.sGedung - 46, g.sGedung + 46,
      Math.min(tepiPeron, g.dJalan > 0 ? d0 : d1),
      Math.max(tepiPeron, g.dJalan > 0 ? d0 : d1), "#bfb49c");
  });

  /* ---------- tanah rel: satu hamparan batu seperti referensi,
     bahu pasir di tepinya, lebarnya mengikuti jalur yang ada di
     tiap titik, jadi menyempit sendiri di kipas wesel dan lega
     lagi di emplasemen berikutnya tanpa batas gaya ---------- */
  rentang.forEach(function (r) {
    var s0 = Math.max(r[0], rel.lanes[0].s0 - 5), s1 = Math.min(r[1], rel.lanes[0].s1 + 5);
    if (s1 <= s0) return;
    /* titik contoh rapat di ujung jalur supaya tepi tanah rel
       berhenti tegak di penahan, tidak miring panjang */
    var contoh = [];
    for (var s = s0; s <= s1; s += 3) contoh.push(s);
    contoh.push(s1);
    rel.lanes.forEach(function (lane) {
      [lane.s0 - 4.5, lane.s0 - .5, lane.s1 + .5, lane.s1 + 4.5].forEach(function (x) {
        if (x > s0 && x < s1) contoh.push(x);
      });
    });
    contoh.sort(function (a, b) { return a - b; });
    function hamparan() {
      c.beginPath();
      contoh.forEach(function (s, n) {
        var q = titikSD(jalur, s, rel.tepiDi(s)[0]);
        if (n) c.lineTo(q.x, q.y); else c.moveTo(q.x, q.y);
      });
      contoh.slice().reverse().forEach(function (s) {
        var q = titikSD(jalur, s, rel.tepiDi(s)[1]);
        c.lineTo(q.x, q.y);
      });
      c.closePath();
    }
    hamparan();
    c.fillStyle = "#c9b183"; c.fill();
    c.strokeStyle = "#c9b183"; c.lineWidth = 2.4; c.stroke();
    hamparan();
    c.fillStyle = "#93836c"; c.fill();
    c.strokeStyle = "rgba(90,78,60,.55)"; c.lineWidth = .35; c.stroke();

    /* batu kecil tanah rel, benihnya dari petak s-nya sendiri
       supaya tidak berubah saat dunia bergeser. Satu lintasan
       buat empat warnanya, dulu empat lintasan penuh. */
    var warnaBatu = ["rgba(70,60,46,.65)", "rgba(178,164,138,.8)",
                     "rgba(120,106,86,.75)", "rgba(205,192,164,.7)"];
    var jalurBatu = warnaBatu.map(function () { return new Path2D(); });
    for (var sel = Math.floor(s0 / 1.6); sel * 1.6 <= s1; sel++) {
      var sSel = sel * 1.6, tepi = rel.tepiDi(sSel + .8);
      var pusat = titikJalurLuas(jalur, sSel);
      if (!kelihatan(pusat, 95)) continue;
      var rnd = mulberry((Math.imul(sel, 2654435761) ^ 20261213) | 0);
      var jumlah = Math.round((tepi[1] - tepi[0]) * .36 * batuFaktor);
      var cosB = Math.cos(pusat.a), sinB = Math.sin(pusat.a);
      for (var n = 0; n < jumlah; n++) {
        var ds = rnd() * 1.6, d = tepi[0] + .4 + rnd() * (tepi[1] - tepi[0] - .8);
        var rr2 = .16 + rnd() * .24;
        var x = pusat.x + cosB * ds - sinB * d;
        var y = pusat.y + sinB * ds + cosB * d;
        if (x < ketat.x0 || x > ketat.x1 || y < ketat.y0 || y > ketat.y1) continue;
        jalurBatu[n % 4].moveTo(x + rr2, y);
        jalurBatu[n % 4].arc(x, y, rr2, 0, Math.PI * 2);
      }
    }
    warnaBatu.forEach(function (warna, wi) {
      c.fillStyle = warna;
      c.fill(jalurBatu[wi]);
    });
  });

  /* ---------- bantalan kayu rapat, lalu dua baja terang.
     Bantalan di petak s yang sama buat semua jalur, jadi
     barisnya sejajar rapi seperti referensi. Jalur yang sudah
     menyatu ke jalur tujuannya berhenti bantalannya, tidak ada
     baja telanjang dan tidak ada bantalan dobel di wesel. ---------- */
  var lanesKelihatan = rel.lanes.filter(function (lane) {
    return rentang.some(function (r) { return lane.s0 <= r[1] && lane.s1 >= r[0]; });
  });
  /* satu lintasan buat tiga warna bantalan, dulu tiga lintasan
     penuh atas semua jalur yang kelihatan */
  var warnaBantalan = ["#6b4e33", "#5d4330", "#75573a"];
  var jalurBantalan = warnaBantalan.map(function () { return new Path2D(); });
  var laneUtama = rel.lanes.filter(function (l) {
    return l.jenis === "kereta" || l.jenis === "sebelah";
  });
  lanesKelihatan.forEach(function (lane, gi) {
    rentang.forEach(function (r) {
      var s0 = Math.max(lane.s0, r[0]), s1 = Math.min(lane.s1, r[1]);
      for (var s = Math.ceil(s0 / jarakBantalan) * jarakBantalan; s <= s1; s += jarakBantalan) {
        var d = dLane(lane, s);
        /* sudah menyatu ke jalur utamanya: bantalannya jalur
           itu yang gambar. Antar jalur emplasemen sendiri
           bantalannya jalan terus sampai menyatu, kalau tidak
           tenggorokan wesel jadi baja telanjang berantai. */
        if (lane.jenis === "emplasemen" || lane.jenis === "utama") {
          var dekat = laneUtama.some(function (lain) {
            return lain !== lane && s >= lain.s0 && s <= lain.s1 &&
              Math.abs(dLane(lain, s) - d) < .9;
          });
          if (dekat) continue;
        }
        var q = titikLane(jalur, lane, s);
        if (!kelihatan(q, 3)) continue;
        var cos = Math.cos(q.a), sin = Math.sin(q.a);
        var bentuk = jalurBantalan[Math.abs(Math.round(s / 1.5) + gi * 2) % 3];
        [[-.31, -1.8], [.31, -1.8], [.31, 1.8], [-.31, 1.8]].forEach(function (p, j) {
          var x = q.x + cos * p[0] - sin * p[1], y = q.y + sin * p[0] + cos * p[1];
          if (j) bentuk.lineTo(x, y); else bentuk.moveTo(x, y);
        });
        bentuk.closePath();
      }
    });
  });
  warnaBantalan.forEach(function (warna, wi) {
    c.fillStyle = warna;
    c.fill(jalurBantalan[wi]);
  });
  /* titik tiap jalur dihitung sekali per frame lalu dipakai
     dua batang baja dua warnanya; dulu geometri yang sama
     dihitung empat kali penuh, belasan ribu titik jalur */
  var titikBaja = [];
  lanesKelihatan.forEach(function (lane) {
    rentang.forEach(function (r) {
      var s0 = Math.max(lane.s0, r[0] - 4), s1 = Math.min(lane.s1, r[1] + 4);
      if (s1 <= s0) return;
      var pts = [];
      for (var s = s0; s <= s1 + .01; s += 2.5) pts.push(titikLane(jalur, lane, Math.min(s, s1)));
      titikBaja.push(pts);
    });
  });
  function baja(geser, lebar, warna) {
    c.strokeStyle = warna; c.lineWidth = lebar;
    c.beginPath();
    titikBaja.forEach(function (pts) {
      pts.forEach(function (q, j) {
        var x = q.x - Math.sin(q.a) * geser, y = q.y + Math.cos(q.a) * geser;
        if (j) c.lineTo(x, y); else c.moveTo(x, y);
      });
    });
    c.stroke();
  }
  [-1.18, 1.18].forEach(function (o) {
    baja(o, .4, "#453a30");
    baja(o, .17, "#e9eff1");
  });
  /* penahan ujung tiap jalur yang berhenti, tidak ada rel
     berhenti tiba-tiba di rumput */
  lanesKelihatan.forEach(function (lane) {
    lane.penahan.forEach(function (p) {
      if (!diRentang(rentang, p.s, 12)) return;
      var q = titikSD(jalur, p.s, p.d);
      if (!kelihatan(q, 8)) return;
      diSatuanGambar(c, q.x, q.y, q.a, function () { drawBufferStop(c, 0, 0, 2.4 * GAMBAR_M, 0); });
    });
  });

  /* ---------- peron abu-abu garis kuning dan kanopi hijau ---------- */
  function peron(s0, s1, d0, d1, kuning) {
    pita(s0 - .4, s1 + .4, d0 - .35, d1 + .35, "rgba(60,58,50,.45)");
    pita(s0, s1, d0, d1, "#c9c5ba");
    c.strokeStyle = "rgba(120,116,104,.55)"; c.lineWidth = .14;
    for (var s = s0 + 6; s < s1; s += 6) {
      var a = titikSD(jalur, s, d0 + .2), b = titikSD(jalur, s, d1 - .2);
      line(c, a.x, a.y, b.x, b.y);
    }
    kuning.forEach(function (d) { garisSD(s0 + 1, s1 - 1, d, .42, "#e9c44a"); });
    [d0 + .18, d1 - .18].forEach(function (d) {
      garisSD(s0, s1, d, .2, "rgba(255,255,255,.85)");
    });
  }
  function kanopi(s0, s1, d0, d1) {
    var tengah = (d0 + d1) / 2;
    pita(s0 + .7, s1 + .7, d0 - .7, d1 - .7, "rgba(40,60,42,.35)");
    pita(s0, s1, d0, tengah, "#35705c");
    pita(s0, s1, tengah, d1, "#2b6150");
    c.strokeStyle = "rgba(18,46,38,.5)"; c.lineWidth = .16;
    for (var s = s0 + 4.5; s < s1; s += 4.5) {
      var a = titikSD(jalur, s, d0 + .15), b = titikSD(jalur, s, d1 - .15);
      line(c, a.x, a.y, b.x, b.y);
    }
    garisSD(s0, s1, tengah, .4, "#1e4a3d");
    garisSD(s0, s1, tengah - .45, .18, "rgba(200,235,215,.5)");
    garisSD(s0, s1, d0 + .12, .24, "#1e4a3d");
    garisSD(s0, s1, d1 - .12, .24, "#1e4a3d");
  }
  /* sinyal lampu jalur sebelah dan emplasemen: kepala hitam
     dua lampu terbaca dari atas. Sinyal jalur kereta sendiri
     per blok dan beneran mengatur kereta, di sinyal-berhenti.js. */
  function sinyal(s, d, hijau) {
    var q = titikSD(jalur, s, d);
    if (!kelihatan(q, 6)) return;
    c.save(); c.translate(q.x, q.y); c.rotate(q.a);
    c.fillStyle = "rgba(40,60,42,.35)"; ell(c, .5, .6, 1.5, 1); c.fill();
    c.fillStyle = "#b9b2a2"; rr(c, -1.1, -1.1, 2.2, 2.2, .4); c.fill();
    c.fillStyle = "#2c3438"; circ(c, 0, 0, .42); c.fill();
    c.fillStyle = "#1c2226"; rr(c, -1.5, -.62, 3, 1.24, .55); c.fill();
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = .14;
    rr(c, -1.5, -.62, 3, 1.24, .55); c.stroke();
    c.fillStyle = hijau ? "#5a2320" : "#e5483c"; circ(c, -.72, 0, .42); c.fill();
    c.fillStyle = hijau ? "#3ecf6e" : "#1d3a28"; circ(c, .72, 0, .42); c.fill();
    c.fillStyle = "rgba(255,255,255,.9)";
    circ(c, hijau ? .58 : -.86, -.14, .14); c.fill();
    c.restore();
  }
  /* portal tiang listrik kereta di atas jalur utama */
  function portal(s, d0, d1) {
    var a = titikSD(jalur, s, d0), b = titikSD(jalur, s, d1);
    if (!kelihatan(a, 30) && !kelihatan(b, 30)) return;
    var a2 = titikSD(jalur, s + 1.1, d0), b2 = titikSD(jalur, s + 1.1, d1);
    c.strokeStyle = "rgba(40,60,42,.28)"; c.lineWidth = .7;
    line(c, a2.x, a2.y, b2.x, b2.y);
    [-.38, .38].forEach(function (ds) {
      var p = titikSD(jalur, s + ds, d0), q = titikSD(jalur, s + ds, d1);
      c.strokeStyle = "#3a444a"; c.lineWidth = .3;
      line(c, p.x, p.y, q.x, q.y);
    });
    c.strokeStyle = "rgba(58,68,74,.8)"; c.lineWidth = .14;
    for (var d = d0 + 1.5; d < d1; d += 3) {
      var p2 = titikSD(jalur, s - .38, d), q2 = titikSD(jalur, s + .38, d + 1.5);
      line(c, p2.x, p2.y, q2.x, q2.y);
    }
    [d0, d1].forEach(function (d) {
      kotakSD(s, d, 1.7, 1.7, "#b9b2a2", .3);
      var q = titikSD(jalur, s, d);
      c.fillStyle = "#3a444a"; circ(c, q.x, q.y, .48); c.fill();
      c.fillStyle = "#7d8a90"; circ(c, q.x, q.y, .2); c.fill();
    });
    rel.lanes.forEach(function (lane) {
      if (lane.jenis === "emplasemen" || lane.jenis === "silang" ||
          s < lane.s0 || s > lane.s1) return;
      var d = dLane(lane, s);
      if (d < d0 || d > d1) return;
      var q = titikSD(jalur, s, d);
      c.fillStyle = "#2c3438"; circ(c, q.x, q.y, .3); c.fill();
    });
  }

  var papan = [];
  stasiunKelihatan.forEach(function (susun) {
    var st = susun.st, g = gedungStasiun(susun), sisi = susun.sisi;
    function kuningDi(p) {
      return [p[0] + .65, p[1] - .65];
    }
    peron(g.s0, g.s1, g.peronTengah[0], g.peronTengah[1], kuningDi(g.peronTengah));
    peron(g.s0 + 4, g.s1 - 2, g.peronGedung[0], g.peronGedung[1],
      [g.dJalan > 0 ? g.peronGedung[0] + .65 : g.peronGedung[1] - .65]);
    /* peron ketiga di celah lebar emplasemen, kalau jalurnya cukup */
    var adaPeronYard = susun.yard.some(function (d) { return Math.abs(Math.abs(d) - 38.9) < .1; });
    var peronYard = sisi > 0 ? [33.2, 36.1] : [-36.1, -33.2];
    if (adaPeronYard)
      peron(Math.max(g.s0 + 10, susun.kiri.sCore + 4), Math.min(g.s1 - 6, susun.kanan.sCore - 2),
        peronYard[0], peronYard[1], kuningDi(peronYard));
    var kanopiS = [g.sGedung - 34, g.sGedung + 38];
    kanopi(kanopiS[0], kanopiS[1], g.peronTengah[0] - .3, g.peronTengah[1] + .3);
    kanopi(kanopiS[0] + 4, kanopiS[1] - 6, g.peronGedung[0] - .3, g.peronGedung[1] + .3);
    if (adaPeronYard)
      kanopi(g.sGedung - 20, g.sGedung + 24, peronYard[0] - .3, peronYard[1] + .3);

    /* bangku, peti, dan lampu peron di luar kanopi */
    var dTengah = (g.peronTengah[0] + g.peronTengah[1]) / 2;
    var dGedungPeron = (g.peronGedung[0] + g.peronGedung[1]) / 2;
    [[g.s0 + 14, dTengah], [g.s0 + 30, dTengah], [g.s1 - 10, dTengah],
     [g.s0 + 18, dGedungPeron], [g.s1 - 14, dGedungPeron]].forEach(function (p) {
      kotakSD(p[0], p[1], 3.4, 1.1, "#8a5f3a", .25);
      kotakSD(p[0], p[1], 3.4, .35, "#6e4a2c", .15);
    });
    [[g.s0 + 38, dGedungPeron], [g.s1 - 22, dTengah]].forEach(function (p, n) {
      var q = titikSD(jalur, p[0], p[1]);
      if (kelihatan(q, 6))
        diSatuanGambar(c, q.x, q.y, q.a, function () { drawCrate(c, 0, 0, 1.7 * GAMBAR_M, n * .2); });
    });
    [g.s0 + 8, g.sGedung - 42, g.s1 - 6].forEach(function (s) {
      [[s, dTengah], [s + 6, dGedungPeron]].forEach(function (p) {
        var q = titikSD(jalur, p[0], p[1]);
        if (kelihatan(q, 6))
          diSatuanGambar(c, q.x, q.y, 0, function () { drawLamp(c, 0, 0, 1.2); });
      });
    });

    /* gedung stasiun atap merah, besarnya mengikuti stasiunnya,
       plus gudang kecil di sampingnya */
    var gedung = titikSD(jalur, g.sGedung, g.dGedung);
    var benih = 6100 + susun.i * 131 + susun.jumlah * 17;
    var sayap = 20 + susun.jumlah * 1.6;
    diSatuanGambar(c, gedung.x, gedung.y, gedung.a, function () {
      drawRoof(c, -(sayap * .72) * GAMBAR_M, 0, sayap * GAMBAR_M, 10 * GAMBAR_M, 0, "#a84a3a",
        { seed: benih });
      drawRoof(c, (sayap * .72) * GAMBAR_M, 0, sayap * GAMBAR_M, 10 * GAMBAR_M, 0, "#a84a3a",
        { seed: benih + 1 });
      drawRoof(c, 0, 0, 24 * GAMBAR_M, 13.5 * GAMBAR_M, 0, "#96402f",
        { seed: benih + 2, dormers: true });
    });
    var gudang = titikSD(jalur, g.sGedung + sayap * 1.45 + 12, g.dGedung);
    if (kelihatan(gudang, 14))
      diSatuanGambar(c, gudang.x, gudang.y, gudang.a, function () {
        drawRoof(c, 0, 0, 15 * GAMBAR_M, 8 * GAMBAR_M, 0, "#7d5a48", { seed: benih + 3 });
      });

    /* sinyal jalur sebelah dan sinyal emplasemen; sinyal blok
       jalur kereta digambar sinyal-berhenti.js di atas rel ini */
    if (!susun.kanan.penahan || susun.jenis === "berbalik") {
      var sSinyal = susun.jenis === "berbalik" ? st.s - 16 : susun.kanan.sCore + 10;
      sinyal(sSinyal, REL_SEBELAH + 4.8, false);
    }
    if (!susun.kiri.penahan) {
      sinyal(susun.kiri.sCore - 10, REL_SEBELAH + 4.8, true);
    }
    susun.yard.forEach(function (d, n) {
      if (n % 2 || n === 0) return;
      sinyal(susun.jenis === "tujuan" ? susun.kiri.sCore - 6
        : susun.jenis === "berbalik" ? susun.kanan.sCore - 8 : susun.kanan.sCore + 4,
        d - sisi * 3.4, n % 4 === 0);
    });

    /* tiang lampu dan kelapa rapi di belakang emplasemen */
    var dBelakang = susun.yard[susun.yard.length - 1] + sisi * 8;
    for (var s = susun.kiri.sCore + 12; s <= susun.kanan.sCore; s += 36) {
      var q = titikSD(jalur, s, dBelakang - sisi * 2.5);
      if (kelihatan(q, 8))
        diSatuanGambar(c, q.x, q.y, 0, function () { drawLamp(c, 0, 0, 1.5); });
    }
    for (var s2 = susun.kiri.sCore + 6; s2 <= susun.kanan.sCore + 4; s2 += 17.5) {
      var q2 = titikSD(jalur, s2, dBelakang + sisi * 3);
      if (kelihatan(q2, 8))
        diSatuanGambar(c, q2.x, q2.y, 0, function () {
          drawTree(c, 0, 0, 3.4 * GAMBAR_M, 7100 + Math.round(s2 * 10), "palm");
        });
    }

    var pPapan = titikSD(jalur, st.s + (susun.jenis === "berbalik" ? -20 : 10), dTengah);
    papan.push({ name: st.name, x: pPapan.x, y: pPapan.y });
  });

  /* ---------- portal dan sinyal tengah rute ---------- */
  rentang.forEach(function (r) {
    for (var s = Math.ceil(r[0] / 58) * 58; s <= r[1]; s += 58) {
      if (s < rel.lanes[0].s0 + 8 || s > rel.lanes[0].s1 - 8) continue;
      if (radiusJalur(jalur, s) < 34) continue;
      var d0 = 0, d1 = REL_SEBELAH;
      rel.lanes.forEach(function (lane) {
        if (lane.jenis === "emplasemen" || lane.jenis === "silang" ||
            s < lane.s0 || s > lane.s1) return;
        var d = dLane(lane, s);
        d0 = Math.min(d0, d); d1 = Math.max(d1, d);
      });
      portal(s, d0 - 5.2, d1 + 5.2);
    }
    for (var s2 = Math.ceil((r[0] - 230) / 460) * 460 + 230; s2 <= r[1]; s2 += 460) {
      if (s2 < rel.lanes[0].s0 + 60 || s2 > rel.lanes[0].s1 - 60) continue;
      if (radiusJalur(jalur, s2) < 45) continue;
      if (rel.susunan.some(function (susun) {
        return s2 > susun.kiri.sUjung - 26 && s2 < susun.kanan.sUjung + 26;
      })) continue;
      sinyal(s2 + 14, REL_SEBELAH + 4.8, false);
    }
  });

  return papan;
}
