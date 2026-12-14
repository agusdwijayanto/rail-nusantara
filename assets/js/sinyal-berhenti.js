"use strict";
/* ================================================================
   SINYAL PER BLOK, BERHENTI, BONGKAR MUAT (irisan D)

   Jalur kereta dibagi jadi blok-blok oleh sinyalnya: sinyal
   masuk dan keluar tiap stasiun, sinyal tengah di sambungan
   panjang. Satu blok cuma boleh diisi satu kereta. Itu fondasi
   multiplayer nanti, bukan hiasan: aspek sinyal dihitung dari
   isi blok di depannya, dan daftar keretanya sudah berbentuk
   daftar (kereta sendiri plus m.keretaLain yang sekarang
   kosong), jadi server nanti tinggal mengisi kereta pemain
   lain di jalur yang sama dan sinyalnya langsung benar.

   Aspeknya tiga seperti sinyal beneran:
   - merah: blok di depan terisi, atau sinyal keluar stasiun
     yang berhentinya belum selesai dibongkar;
   - kuning: blok di depan kosong, tapi sinyal berikutnya
     merah atau jalurnya habis di penahan ujung;
   - hijau: dua blok ke depan kosong.
   Di single player itu terasa nyata: mendekati stasiun
   berhenti sinyal masuknya kuning karena sinyal keluarnya
   merah, sesudah bongkar muat sinyal keluar jadi hijau, dan
   sinyal di belakang kereta merah lalu kuning lalu hijau lagi
   begitu bloknya kosong.

   Berhenti dinilai dari jarak lokomotif ke garis kuning titik
   pas di peron: pas di garis 100 persen, lewat atau kurang
   nilainya turun sesuai jarak. Keputusan Agus 13 Desember
   2026 sesudah main sendiri: pita hijau zona berhenti dihapus
   dari gambar, visualnya cuma garis kuning dan pin, karena
   tanpa legenda pemain bingung tanda-tandanya. Toleransi
   bongkarnya tetap ada di belakang layar supaya berhenti
   dekat garis tetap bisa bongkar. Legenda dan petunjuk
   tombolnya di Panduan menu utama, bukan nempel di layar
   mengemudi, atas kata Agus. Pil gelap mendekat sekian meter
   yang sempat ada
   dihapus atas kata Agus di hari yang sama sesudah lihat
   screenshotnya sendiri: tombol pintu cuma nongol kalau sudah
   berhenti di stasiun dan siap, hijau saja, selama mendekat
   atau belum siap tidak ada pil itu. Alasan belum siapnya
   tetap tampil kalau E ditekan atau pinnya diketuk.
   Pintunya atas kata Agus 13 Desember 2026, pola screenshot
   Drive versi kita: screenshot 40 ketuk bongkar di atas panel
   kontrol, screenshot 35 bar hitung mundur berangka 23 di
   tempat yang sama. Berhenti di toleransi garis kuning, ketuk
   pil di atas panel kontrol atau tekan E buat buka pintu
   penumpang atau pintu gerbong barang, bar hitung mundur 8
   sampai 10 detik jalan selama penumpang naik turun atau
   barang dibongkar. E cukup sekali atas kata Agus di hari yang
   sama sesudah main sendiri: bar habis pintunya tutup sendiri
   dan kereta langsung bisa jalan, tidak ada E kedua. Selama
   bar jalan kereta tidak bisa jalan, gasnya terkunci. Uang, XP, dan
   simpan itu irisan E; di sini nilainya dicatat dan
   ditampilkan di panel sampai tujuan.
   ================================================================ */

var ZONA_BERHENTI = 32;     /* toleransi belakang layar: meter dari garis kuning masih boleh bongkar */
var JARAK_DEKAT_BERHENTI = 300;  /* meter: pin mulai tampil, alasan E mulai dijawab */
var BATAS_KUNING = 60;      /* km/h: lewat sinyal kuning lebih kencang dari ini mengurangi bonus */
var BLOK_MAKS = 340;        /* meter: sambungan lebih panjang dari ini dapat sinyal tengah */

/* ---------- stasiun kecil asli di sepanjang rute ----------
   Datanya assets/data/stasiun-kecil.js, titik OpenStreetMap
   diproyeksikan ke rel rute ini di antara dua stasiun besarnya. */
function stasiunKecilSambungan(a, b) {
  return STASIUN_KECIL[a + "|" + b] || STASIUN_KECIL[b + "|" + a] || [];
}
function tempatStasiunKecil(jalur, r) {
  var hasil = [];
  for (var i = 0; i < r.stasiun.length - 1; i++) {
    var sA = jalur.stasiun[i].s, sB = jalur.stasiun[i + 1].s;
    stasiunKecilSambungan(r.stasiun[i], r.stasiun[i + 1]).forEach(function (st) {
      var p = kmKeM(kmDari(st.lon, st.lat)), best = null;
      jalur.pts.forEach(function (q) {
        if (q.s < sA - 10 || q.s > sB + 10) return;
        var d = Math.hypot(q.x - p[0], q.y - p[1]);
        if (!best || d < best.d) best = { s: q.s, d: d };
      });
      if (best) hasil.push({ name: st.name, s: best.s });
    });
  }
  return hasil.sort(function (a, b) { return a.s - b.s; });
}

/* ---------- susunan berhenti dan sinyal satu rute ----------
   Aturan Agus: kereta penumpang berhenti di stasiun antara
   termasuk stasiun kecil, kereta barang jalan langsung ke
   tujuan dan bongkar di tujuan. Penumpang boleh melewatkan
   stasiun, bayarannya berkurang di irisan E; sinyal keluar
   stasiun besar yang belum dibongkar tetap merah, stasiun
   kecil sinyalnya sinyal blok biasa jadi melewatkannya tidak
   menerobos merah. */
function buatSinyalBerhenti(dunia, penumpang) {
  var jalur = dunia.jalur, susunan = dunia.relRapi.susunan;

  var berhentiBesar = susunan.slice(1).map(function (susun, i) {
    var st = susun.st;
    /* titik pas: lokomotif di ujung peron, rangkaian di
       belakangnya muat di peron. Stasiun berbalik berhentinya
       sebelum lengkung putar, zonanya tidak masuk lengkung. */
    var sPas = susun.jenis === "berbalik" ? st.s - 30 : st.s + 4;
    return {
      id: st.id, name: st.name, jenis: susun.jenis, susun: susun,
      s: st.s, sPas: sPas,
      zona0: sPas - ZONA_BERHENTI,
      zona1: susun.jenis === "berbalik" ? st.s - 14 : sPas + ZONA_BERHENTI,
      tujuan: i === susunan.length - 2,
      status: "belum", nilai: null, jarakPas: null
    };
  });
  var berhenti = penumpang
    ? berhentiBesar.concat(dunia.stasiunKecil.map(function (st) {
        return {
          id: "kecil:" + st.name, name: st.name, jenis: "kecil", susun: null,
          kecil: true, s: st.s, sPas: st.s + 4,
          zona0: st.s + 4 - ZONA_BERHENTI, zona1: st.s + 4 + ZONA_BERHENTI,
          tujuan: false, status: "belum", nilai: null, jarakPas: null
        };
      })).sort(function (a, b) { return a.sPas - b.sPas; })
    : berhentiBesar.slice(-1);
  function idxBerhenti(id) {
    for (var i = 0; i < berhenti.length; i++) if (berhenti[i].id === id) return i;
    return -1;
  }

  /* sinyal stasiun dulu: keluar titik awal, lalu masuk dan
     keluar tiap berhenti. Tujuan tidak punya sinyal keluar,
     di belakangnya penahan ujung, jadi sinyal masuknya kuning. */
  var sinyal = [];
  function tambahSinyal(s, jenis, nama, berhentiIdx) {
    /* jangan berdiri persis di tiang portal listrik (tiap 58 m) */
    if (Math.abs(s - Math.round(s / 58) * 58) < 4) s += 6;
    sinyal.push({ s: s, jenis: jenis, nama: nama || "",
                  berhentiIdx: berhentiIdx == null ? -1 : berhentiIdx,
                  dilewati: false });
  }
  tambahSinyal(susunan[0].kanan.sUjung - 6, "keluar", susunan[0].st.name, -1);
  berhentiBesar.forEach(function (b) {
    /* barang jalan langsung: sinyal stasiun antara tetap ada
       sebagai sinyal blok, cuma tidak ditahan merah */
    tambahSinyal(b.susun.kiri.sUjung - 16, "masuk", b.name, idxBerhenti(b.id));
    sinyal[sinyal.length - 1].zona0 = b.zona0;
    if (!b.tujuan)
      tambahSinyal(b.jenis === "berbalik" ? b.s - 4 : b.susun.kanan.sUjung - 6,
        "keluar", b.name, idxBerhenti(b.id));
  });
  /* stasiun yang berdesakan di skala game, contoh Jatinegara
     dan Manggarai yang cuma 368 meter, emplasemennya berdekatan
     dan sinyal masuk stasiun berikut bisa jatuh di belakang
     hidung kereta. Sinyal stasiun dipaksa urut searah rute,
     sinyal masuk tetap sebelum zona berhentinya. */
  sinyal.forEach(function (sig, i) {
    if (i) sig.s = Math.max(sig.s, sinyal[i - 1].s + 36);
    if (sig.jenis === "masuk") sig.s = Math.min(sig.s, sig.zona0 - 12);
  });
  /* di arah balik sinyal masuk stasiun besar bisa jatuh di
     peron stasiun kecil (peronnya s-48 sampai s+12, sinyal di
     d -4,9); geser ke luar peronnya */
  sinyal.forEach(function (sig) {
    dunia.stasiunKecil.forEach(function (st) {
      if (sig.s > st.s - 52 && sig.s < st.s + 16)
        sig.s = sig.jenis === "keluar" ? st.s + 48 : st.s - 60;
    });
  });
  sinyal.sort(function (a, b) { return a.s - b.s; });
  /* sinyal blok stasiun kecil di ujung peronnya, kalau tidak
     berdesakan dengan sinyal stasiun besar di dekatnya dan
     tidak berdiri di peron stasiun kecil sebelahnya, contoh
     Karet BNI City Sudirman yang rapat */
  if (penumpang) berhenti.filter(function (b) { return b.kecil; }).forEach(function (b) {
    var s = b.sPas + 36;
    if (sinyal.every(function (sig) { return Math.abs(sig.s - s) >= 42; }) &&
        dunia.stasiunKecil.every(function (st) {
          return st.name === b.name || s <= st.s - 52 || s >= st.s + 16;
        }))
      tambahSinyal(s, "tengah", b.name, -1);
  });
  sinyal.sort(function (a, b) { return a.s - b.s; });

  /* sinyal tengah: ruas panjang di antara dua sinyal stasiun
     dipecah jadi blok-blok sama panjang, digeser sedikit kalau
     jatuhnya di lengkung putar atau di peron stasiun kecil */
  function bebasPeronKecil(s) {
    /* margin belakang lebih lebar: tambahSinyal masih bisa
       menggeser 6 meter menghindari tiang portal listrik */
    return dunia.stasiunKecil.every(function (st) {
      return s <= st.s - 58 || s >= st.s + 16;
    });
  }
  var tengah = [];
  for (var i = 0; i < sinyal.length - 1; i++) {
    var dari = sinyal[i].s, sampai = sinyal[i + 1].s, ruas = sampai - dari;
    var blok = Math.ceil(ruas / BLOK_MAKS);
    for (var k = 1; k < blok; k++) {
      var s = dari + ruas * k / blok, coba = s;
      for (var g = 0; g <= 130 &&
             (radiusJalur(jalur, coba) < 40 || !bebasPeronKecil(coba)); g += 10)
        coba = s + (g % 20 ? -g : g);
      if (radiusJalur(jalur, coba) >= 40 && bebasPeronKecil(coba) &&
          coba > dari + 50 && coba < sampai - 50)
        tengah.push(coba);
    }
  }
  tengah.forEach(function (s) { tambahSinyal(s, "tengah", "", -1); });
  sinyal.sort(function (a, b) { return a.s - b.s; });

  return { berhenti: berhenti, sinyal: sinyal };
}

/* ---------- isi blok dan aspek sinyal ---------- */
function ujungKereta(m, posisi) {
  return {
    depan: posisi + m.kereta.length / 2,
    belakang: posisi - m.panjang + m.kereta.length / 2
  };
}
function blokTerisi(m, s0, s1, posisi) {
  /* satu blok satu kereta: kereta sendiri dan, nanti di
     multiplayer, kereta pemain lain di jalur yang sama */
  var semua = [ujungKereta(m, posisi == null ? m.posisi : posisi)]
    .concat(m.keretaLain || []);
  return semua.some(function (k) { return k.depan > s0 && k.belakang < s1; });
}
function aspekSinyal(m, i, posisi) {
  var sig = m.sinyal[i];
  if (!sig) return "merah";              /* ujung jalur, penahan */
  /* sinyal keluar stasiun yang belum selesai dibongkar tetap
     merah sampai keretanya sendiri yang menerobosnya */
  if (sig.jenis === "keluar" && sig.berhentiIdx >= 0 && !sig.dilewati &&
      m.berhenti[sig.berhentiIdx].status !== "selesai")
    return "merah";
  var berikut = m.sinyal[i + 1];
  var s1 = berikut ? berikut.s : m.dunia.jalur.sMax + 60;
  if (blokTerisi(m, sig.s, s1, posisi)) return "merah";
  return aspekSinyal(m, i + 1, posisi) === "merah" ? "kuning" : "hijau";
}
function sinyalBerikut(m) {
  var depan = ujungKereta(m, m.posisi).depan;
  for (var i = 0; i < m.sinyal.length; i++)
    if (m.sinyal[i].s > depan + .5) return i;
  return -1;
}
function berhentiBerikut(m) {
  for (var i = 0; i < m.berhenti.length; i++)
    if (m.berhenti[i].status === "belum") return m.berhenti[i];
  return null;
}

/* ---------- nilai ketepatan berhenti ---------- */
function nilaiKetepatan(jarak) {
  /* pas di garis kuning 100, lewat atau kurang turun sesuai
     jarak sampai 20 di tepi toleransi bongkarnya */
  if (jarak <= 3) return 100;
  return Math.max(20, Math.round(100 - (jarak - 3) * 80 / (ZONA_BERHENTI - 3)));
}
function kataNilai(nilai) {
  return nilai >= 100 ? "Pas" : nilai >= 85 ? "Bagus"
    : nilai >= 60 ? "Cukup" : "Meleset";
}
function bonusSinyal(m) {
  return clamp(100 - m.nilaiSinyal.merah * 25 - m.nilaiSinyal.kuningKencang * 10, 0, 100);
}

/* penumpang, barang, campur, atau lokomotif saja */
function jenisMuatanDari(kereta, gerbong) {
  if (!kereta) return "kosong";
  /* paket badannya sendiri bawa penumpang; Mode Bebas ditambah
     gerbong barang jadinya campur, berhenti di stasiun antara
     dan pintunya penumpang plus bongkar */
  var penumpang = keretaPaket(kereta), barang = false;
  gerbong.forEach(function (id) {
    if (ALL_WAGONS[id].cat === "penumpang") penumpang = true; else barang = true;
  });
  return penumpang && barang ? "campur" : penumpang ? "penumpang"
    : barang ? "barang" : "kosong";
}
function jenisMuatan(m) { return jenisMuatanDari(m.kereta, m.gerbong); }
/* yang berhenti di stasiun antara: penumpang dan campur.
   Barang dan lokomotif saja jalan langsung ke tujuan. */
function keretaPenumpang(kereta, gerbong) {
  var j = jenisMuatanDari(kereta, gerbong);
  return j === "penumpang" || j === "campur";
}
var KATA_BONGKAR = {
  penumpang: "Naik turun penumpang",
  barang: "Bongkar muatan",
  campur: "Bongkar muat & penumpang",
  kosong: "Berhenti sebentar"
};
/* pintu kereta: penumpang pintu kereta, barang pintu gerbong.
   Barnya 8 sampai 10 detik atas kata Agus, bukan 30 seperti
   aslinya: berhenti belasan stasiun tidak jadi menit-menitan
   cuma nunggu pintu, tapi tetap terasa nunggu. */
var KATA_PINTU_BUKA = {
  penumpang: "Buka pintu",
  barang: "Buka pintu gerbong",
  campur: "Buka pintu & gerbong",
  kosong: "Buka pintu kabin"
};
var DURASI_PINTU = { penumpang: 8, campur: 9, barang: 10, kosong: 8 };

/* ---------- pesan di layar: dasar dan sementara ---------- */
function pesanKemudi(m, teks, detik) {
  m.pesan = { teks: teks, sampai: m.waktu + (detik || 2.6) };
}

/* ---------- langkah tiap bingkai: sinyal, berhenti, bongkar ---------- */
function updateSinyalBerhenti(m, posisiSebelum, dt) {
  /* pintu terbuka: bar hitung mundurnya jalan, kereta dikunci
     berhenti. Bar habis pintunya tutup sendiri (selesaiPintu)
     dan kereta langsung bisa jalan, E cukup sekali. */
  if (m.bongkar) {
    m.bongkar.maju += dt;
    if (m.bongkar.maju >= m.bongkar.durasi) selesaiPintu(m);
    return;
  }

  /* sinyal yang baru dilewati hidung lokomotif dinilai dari
     aspeknya sesaat sebelum dilewati, bukan sesudah bloknya
     terisi kereta sendiri */
  var depanSebelum = ujungKereta(m, posisiSebelum).depan;
  var depan = ujungKereta(m, m.posisi).depan;
  m.sinyal.forEach(function (sig, i) {
    if (sig.dilewati || depanSebelum >= sig.s || depan < sig.s) return;
    var aspek = aspekSinyal(m, i, posisiSebelum);
    sig.dilewati = true;
    sig.aspekDilewati = aspek;
    m.nilaiSinyal.total++;
    if (aspek === "merah") {
      m.nilaiSinyal.merah++;
      pesanKemudi(m, "Sinyal merah diterobos" + (sig.nama ? " di " + sig.nama : ""), 3.2);
    } else if (aspek === "kuning" && m.kecepatan > BATAS_KUNING) {
      m.nilaiSinyal.kuningKencang++;
      pesanKemudi(m, "Sinyal kuning " + Math.round(m.kecepatan) +
        " km/h · pelan-pelan, maks " + BATAS_KUNING, 2.8);
    }
  });

  /* berhenti yang toleransinya sudah lewat tanpa dibongkar
     terlewat. Tujuan tidak bisa terlewat, penahan ujungnya di
     dalam toleransi garis kuningnya. */
  var berikut = berhentiBerikut(m);
  if (berikut && !berikut.tujuan && m.posisi > berikut.zona1) {
    berikut.status = "terlewat";
    berikut.nilai = 0;
    pesanKemudi(m, berikut.name + " terlewat", 3);
  }
}

/* berhenti penuh di toleransi garis kuning berikutnya: boleh
   bongkar. Kecepatan di bawah 0,5 km/h dihitung berhenti dan
   dikunci 0 di fisika, jadi kereta tidak merayap nyaris diam
   tanpa pernah siap. */
function berhentiSiapBongkar(m) {
  var b = berhentiBerikut(m);
  return b && !m.bongkar && m.kecepatan < .5 &&
    m.posisi >= b.zona0 && m.posisi <= b.zona1 ? b : null;
}
/* Pintu dibuka, satu-satunya gerakan pemainnya: nilai
   ketepatannya dikunci dari posisi berhenti ini, bar hitung
   mundur 8 sampai 10 detik jalan di atas panel kontrol seperti
   screenshot Drive 35, orang atau petinya bergerak di peron
   selama bar. m.bongkar itu sesi pintu terbuka ini, ada cuma
   selama barnya jalan. */
function bukaPintu(m) {
  var b = berhentiSiapBongkar(m);
  if (!b) return false;
  b.jarakPas = Math.abs(m.posisi - b.sPas);
  b.nilai = nilaiKetepatan(b.jarakPas);
  m.throttle = 0; m.kecepatan = 0;
  var jenis = jenisMuatan(m);
  m.bongkar = { berhenti: b, jenis: jenis, maju: 0, durasi: DURASI_PINTU[jenis] };
  sinkronPanelKemudi(false);
  return true;
}
/* Bar habis: pintunya tutup sendiri, berhenti ini selesai,
   sinyal keluarnya bisa hijau, gasnya bebas lagi dan kereta
   langsung bisa jalan tanpa E kedua. Di tujuan panel sampai
   tujuan yang muncul. */
function selesaiPintu(m) {
  var b = m.bongkar.berhenti;
  m.bongkar = null;
  m.throttle = 0; m.kecepatan = 0;
  b.status = "selesai";
  if (b.tujuan) sampaiTujuan(m);
  else pesanKemudi(m, "Pintu tertutup · " + b.name +
    " selesai · ketepatan " + b.nilai + "% · bisa jalan", 3);
  sinkronPanelKemudi(false);
}
/* Satu gerakan buat ketukan pil, tombol E, dan ketukan pin:
   siap membuka pintu, bar masih jalan atau belum siap
   alasannya ditampilkan, tidak diam saja. */
function tekanPintu(m) {
  if (m.bongkar) {
    pesanKemudi(m, "Pintu masih terbuka · " +
      Math.ceil(m.bongkar.durasi - m.bongkar.maju) + " detik lagi", 2.6);
    return false;
  }
  if (bukaPintu(m)) return true;
  var k = keadaanBongkar(m);
  if (k && k.alasan) pesanKemudi(m, k.alasan, 3.2);
  return false;
}

/* Keadaan berhenti berikutnya, satu sumber buat tombol pintu
   dan alasan E atau ketukan pin. Tombolnya sendiri
   cuma nongol hijau waktu siap atas kata Agus 13 Desember
   2026: pil gelap mendekat sekian meter dihapus, selama
   mendekat atau belum siap layar bersih. Yang tinggal dari
   keadaan belum siap cuma alasannya, tampil kalau E ditekan
   atau pin kuningnya diketuk, tidak diam saja.
   Kereta tidak bisa mundur di fisika game ini, jadi lewat garis
   di stasiun antara artinya terlewat dan penahan tujuan selalu
   di dalam toleransi. */
function keadaanBongkar(m) {
  var b = berhentiBerikut(m);
  if (!b || m.bongkar) return null;
  var jenis = jenisMuatan(m);
  var jarak = b.sPas - m.posisi;
  if (jarak <= JARAK_DEKAT_BERHENTI) {
    if (berhentiSiapBongkar(m)) {
      var meleset = Math.abs(m.posisi - b.sPas);
      var nilai = nilaiKetepatan(meleset);
      return {
        keadaan: "siap", berhenti: b, label: KATA_PINTU_BUKA[jenis],
        sub: b.name + " · ketepatan " + nilai + "% · " +
          (nilai >= 100 ? "Pas di garis kuning"
            : Math.round(meleset) + " m dari garis"),
        alasan: ""
      };
    }
    var alasan;
    if (m.posisi >= b.zona0 && m.posisi <= b.zona1) {
      alasan = "Belum siap · berhenti penuh dulu di garis kuning " + b.name;
    } else if (m.posisi < b.zona0) {
      alasan = "Belum siap · garis kuning " + b.name + " " +
        Math.max(1, Math.round(jarak)) + " m lagi, berhenti pas di garisnya";
    } else {
      alasan = "Belum siap · sudah lewat garis kuning " + b.name;
    }
    return { keadaan: "belum", berhenti: b, alasan: alasan };
  }
  /* barang dan lokomotif saja jalan langsung: E dekat stasiun
     antara dijawab alasannya, pilnya tetap tidak nongol */
  if (!keretaPenumpang(m.kereta, m.gerbong)) {
    var jalur = m.dunia.jalur, dekat = null;
    jalur.stasiun.slice(1, -1).concat(m.dunia.stasiunKecil).forEach(function (st) {
      var d = st.s - m.posisi;
      if (d >= -10 && d <= JARAK_DEKAT_BERHENTI && (!dekat || d < dekat.d))
        dekat = { name: st.name, d: d };
    });
    if (dekat) return {
      keadaan: "langsung", berhenti: b,
      alasan: "Jalan langsung ke " + b.name + ", tidak berhenti di " + dekat.name
    };
  }
  return null;
}

/* tulisan tengah atas: pesan sementara menang, selain itu
   nama stasiun tempat kereta berhenti penuh */
function tulisanKemudi(m) {
  if (m.pesan && m.waktu < m.pesan.sampai) return m.pesan.teks;
  if (m.kecepatan >= .5) return "";
  var b = berhentiBerikut(m);
  if (b && m.posisi >= b.zona0 && m.posisi <= b.zona1) return "Berhenti di " + b.name;
  var terakhir = null;
  m.berhenti.forEach(function (x) {
    if (x.status === "selesai" && m.posisi >= x.zona0 && m.posisi <= x.zona1) terakhir = x;
  });
  if (terakhir) return "Berhenti di " + terakhir.name;
  if (m.posisi < 60) return "Berhenti di " + m.dunia.jalur.stasiun[0].name;
  return "";
}

/* ================================================================
   GAMBAR DI DUNIA — garis kuning titik pas dan sinyal di atas rel,
   penanda ketuk dan bongkar muat di atas kereta.
   ================================================================ */
function pitaSD(c, jalur, s0, s1, d0, d1, warna) {
  c.fillStyle = warna;
  c.beginPath();
  var s, q;
  for (s = s0; s <= s1; s += 3) { q = titikSD(jalur, s, d0); if (s === s0) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y); }
  q = titikSD(jalur, s1, d0); c.lineTo(q.x, q.y);
  for (s = s1; s >= s0; s -= 3) { q = titikSD(jalur, s, d1); c.lineTo(q.x, q.y); }
  q = titikSD(jalur, s0, d1); c.lineTo(q.x, q.y);
  c.closePath(); c.fill();
}
function garisTegakSD(c, jalur, s, d0, d1, lebar, warna) {
  var a = titikSD(jalur, s, d0), b = titikSD(jalur, s, d1);
  c.strokeStyle = warna; c.lineWidth = lebar;
  line(c, a.x, a.y, b.x, b.y);
}
function diLihat(lihat, q, m) {
  return q.x >= lihat.x0 - (m || 0) && q.x <= lihat.x1 + (m || 0) &&
         q.y >= lihat.y0 - (m || 0) && q.y <= lihat.y1 + (m || 0);
}

/* stasiun kecil: peron abu-abu garis kuning dan kanopi hijau
   gaya referensi yang sama, bangku, dan papan namanya
   dikembalikan buat digambar paling atas. Tanpa emplasemen,
   sinyalnya sinyal blok di ujung peron. Bagian diam dunia,
   jadi ikut cache gambar statis. */
function gambarStasiunKecil(c, dunia, lihat) {
  var jalur = dunia.jalur, papan = [];
  dunia.stasiunKecil.forEach(function (st) {
    if (!diLihat(lihat, titikSD(jalur, st.s, 0), 80)) return;
    /* peron 60 meter: stasiun kecil terdekat Karet ke BNI City
       62 meter game di skala 150, peronnya tidak bertindih */
    var s0 = st.s - 48, s1 = st.s + 12, d0 = -6.4, d1 = -3.1;
    pitaSD(c, jalur, s0 - .4, s1 + .4, d0 - .35, d1 + .35, "rgba(60,58,50,.45)");
    pitaSD(c, jalur, s0, s1, d0, d1, "#c9c5ba");
    c.strokeStyle = "rgba(120,116,104,.55)"; c.lineWidth = .14;
    for (var s = s0 + 6; s < s1; s += 6) {
      var a = titikSD(jalur, s, d0 + .2), b = titikSD(jalur, s, d1 - .2);
      line(c, a.x, a.y, b.x, b.y);
    }
    c.strokeStyle = "#e9c44a"; c.lineWidth = .42;
    c.beginPath();
    for (var s2 = s0 + 1; s2 <= s1 - 1; s2 += 3) {
      var q = titikSD(jalur, s2, d1 - .65);
      if (s2 === s0 + 1) c.moveTo(q.x, q.y); else c.lineTo(q.x, q.y);
    }
    c.stroke();
    /* kanopi hijau di tengah peron */
    var k0 = st.s - 34, k1 = st.s + 2, tengah = (d0 + d1) / 2;
    pitaSD(c, jalur, k0 + .7, k1 + .7, d0 - 1, d1 - .4, "rgba(40,60,42,.35)");
    pitaSD(c, jalur, k0, k1, d0 - .3, tengah, "#35705c");
    pitaSD(c, jalur, k0, k1, tengah, d1 + .3, "#2b6150");
    c.strokeStyle = "rgba(18,46,38,.5)"; c.lineWidth = .16;
    for (var s3 = k0 + 4.5; s3 < k1; s3 += 4.5) {
      var a3 = titikSD(jalur, s3, d0 - .15), b3 = titikSD(jalur, s3, d1 + .15);
      line(c, a3.x, a3.y, b3.x, b3.y);
    }
    c.strokeStyle = "#1e4a3d"; c.lineWidth = .4;
    c.beginPath();
    for (var s4 = k0; s4 <= k1; s4 += 3) {
      var q4 = titikSD(jalur, s4, tengah);
      if (s4 === k0) c.moveTo(q4.x, q4.y); else c.lineTo(q4.x, q4.y);
    }
    c.stroke();
    /* bangku di luar kanopi */
    [st.s - 42, st.s + 7].forEach(function (s5) {
      var q5 = titikSD(jalur, s5, tengah);
      c.save(); c.translate(q5.x, q5.y); c.rotate(q5.a);
      c.fillStyle = "#8a5f3a"; rr(c, -1.7, -.55, 3.4, 1.1, .25); c.fill();
      c.fillStyle = "#6e4a2c"; rr(c, -1.7, -.18, 3.4, .35, .15); c.fill();
      c.restore();
    });
    var p = titikSD(jalur, st.s + 2, tengah);
    papan.push({ name: st.name, x: p.x, y: p.y });
  });
  return papan;
}

var LAMPU_SINYAL = [
  { aspek: "merah", x: -1.55, nyala: "#ff4a3c", mati: "#4a201c", cahaya: "rgba(255,74,60,.40)" },
  { aspek: "kuning", x: 0, nyala: "#ffc21e", mati: "#4d3d14", cahaya: "rgba(255,194,30,.42)" },
  { aspek: "hijau", x: 1.55, nyala: "#2fe06e", mati: "#173a26", cahaya: "rgba(47,224,110,.38)" }
];
function gambarSinyalZona(c, dunia, m, lihat) {
  var jalur = dunia.jalur;

  /* berhenti berikutnya: cuma garis kuning titik pas di rel,
     keputusan Agus sesudah main sendiri. Pita hijau zona yang
     lama dihapus, toleransi bongkarnya tetap di belakang layar
     dan tombolnya yang menjelaskan keadaan pemain. */
  var b = berhentiBerikut(m);
  if (b && diLihat(lihat, titikSD(jalur, b.sPas, 0), 60)) {
    garisTegakSD(c, jalur, b.sPas, -3.4, 3.4, .9, "rgba(74,56,10,.55)");
    garisTegakSD(c, jalur, b.sPas, -3.4, 3.4, .55, "#ffd166");
    garisTegakSD(c, jalur, b.sPas, -3.4, 3.4, .2, "#fff3d0");
  }

  /* sinyal blok jalur kereta: kepala hitam tiga lampu di kiri
     arah jalan, merah paling dekat kereta yang datang, lampu
     yang nyala bercahaya supaya terbaca dari POV atas jauh
     sekalipun. Gayanya sekeluarga sinyal referensi Gemini. */
  m.sinyal.forEach(function (sig, i) {
    var q = titikSD(jalur, sig.s, -4.9);
    if (!diLihat(lihat, q, 8)) return;
    var aspek = aspekSinyal(m, i);
    c.save(); c.translate(q.x, q.y); c.rotate(q.a);
    c.fillStyle = "rgba(40,60,42,.35)"; ell(c, .6, .7, 2.2, 1.3); c.fill();
    c.fillStyle = "#b9b2a2"; rr(c, -1.3, -1.3, 2.6, 2.6, .5); c.fill();
    c.fillStyle = "#2c3438"; circ(c, 0, 0, .5); c.fill();
    c.fillStyle = "#161c20"; rr(c, -2.55, -.88, 5.1, 1.76, .8); c.fill();
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = .18;
    rr(c, -2.55, -.88, 5.1, 1.76, .8); c.stroke();
    LAMPU_SINYAL.forEach(function (l) {
      if (l.aspek === aspek) {
        c.fillStyle = l.cahaya; circ(c, l.x, 0, 1.35); c.fill();
        c.fillStyle = l.nyala; circ(c, l.x, 0, .62); c.fill();
        c.fillStyle = "rgba(255,255,255,.95)"; circ(c, l.x - .18, -.2, .2); c.fill();
      } else {
        c.fillStyle = l.mati; circ(c, l.x, 0, .58); c.fill();
      }
    });
    c.restore();
  });
}

/* penanda ketuk di titik pas dan orang atau peti yang bergerak
   selama bongkar muat. Posisi layarnya disimpan supaya ketukan
   di kanvas tahu penandanya di mana. */
function gambarPenandaBerhenti(c, dunia, m, lihat, kam, time) {
  var jalur = dunia.jalur;
  m.penandaLayar = null;
  var b = m.bongkar ? m.bongkar.berhenti : berhentiBerikut(m);
  if (!b) return;
  var q = titikSD(jalur, b.sPas, -7.6);
  if (!diLihat(lihat, q, 10)) return;
  var siap = !!berhentiSiapBongkar(m);
  var jenis = jenisMuatan(m);

  /* orang dan peti bergerak selama bar pintu jalan; bar habis
     mereka sudah di dalam dan pintunya tutup sendiri */
  if (m.bongkar) gambarBongkarMuat(c, dunia, m, b);

  /* penanda cuma muncul kalau kereta sudah dekat garis kuning,
     supaya dunia jauh tidak ramai pin */
  if (!m.bongkar && b.sPas - m.posisi > JARAK_DEKAT_BERHENTI) return;
  var lompat = reducedMotion || m.bongkar ? 0 : Math.abs(Math.sin(time / 340)) * 1.1;
  var r = siap || m.bongkar ? 3.4 : 2.9;
  c.save(); c.translate(q.x, q.y - lompat);
  c.fillStyle = "rgba(30,60,40,.35)"; ell(c, 0, r + 1.6 + lompat, 1.7, .6); c.fill();
  c.fillStyle = siap || m.bongkar ? "#35a35c" : "#f4c14e";
  c.beginPath();
  c.moveTo(0, r + 2.2);
  c.quadraticCurveTo(-r, r * .2, -r, -r * .25);
  c.arc(0, -r * .25, r, Math.PI, 0);
  c.quadraticCurveTo(r, r * .2, 0, r + 2.2);
  c.closePath(); c.fill();
  c.strokeStyle = "rgba(255,255,255,.95)"; c.lineWidth = .34; c.stroke();
  c.fillStyle = "#ffffff"; circ(c, 0, -r * .25, r * .68); c.fill();
  /* isi pin: orang buat penumpang, peti buat barang */
  c.translate(0, -r * .25);
  if (jenis === "barang") {
    c.fillStyle = "#a8743c"; rr(c, -1.35, -1.15, 2.7, 2.3, .25); c.fill();
    c.strokeStyle = "#7c5326"; c.lineWidth = .3;
    rr(c, -1.35, -1.15, 2.7, 2.3, .25); c.stroke();
    line(c, -1.35, 0, 1.35, 0);
    line(c, 0, -1.15, 0, 1.15);
  } else {
    c.fillStyle = "#1d2b26";
    circ(c, 0, -1.05, .62); c.fill();
    rr(c, -.78, -.28, 1.56, 1.7, .7); c.fill();
  }
  if (m.bongkar) {
    /* lingkaran maju bongkar muat mengelilingi pin */
    c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = .55; c.lineCap = "round";
    c.beginPath();
    c.arc(0, 0, r * .92, -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * clamp(m.bongkar.maju / m.bongkar.durasi, 0, 1));
    c.stroke();
  }
  c.restore();
  m.penandaLayar = {
    x: kam.ax + (q.x - kam.x) * kam.px,
    y: kam.ay + (q.y - kam.y) * kam.px
  };
}

function gambarBongkarMuat(c, dunia, m, b) {
  var jalur = dunia.jalur;
  var dPeron = b.kecil ? -4.7
    : (function (g) { return (g.peronTengah[0] + g.peronTengah[1]) / 2; })(gedungStasiun(b.susun));
  var maju = m.bongkar.maju, jenis = m.bongkar.jenis;
  /* titik tengah tiap gerbong, atau lokomotif kalau sendirian */
  var titik = [], kursor = m.posisi - m.kereta.length / 2 -
    (m.keretaKedua ? SKALA.jarakGerbong + m.keretaKedua.length : 0);
  m.gerbong.forEach(function (id) {
    var wg = ALL_WAGONS[id];
    kursor -= SKALA.jarakGerbong;
    titik.push({ s: kursor - wg.length / 2, penumpang: wg.cat === "penumpang" });
    kursor -= wg.length;
  });
  if (titik.length && keretaPaket(m.kereta))
    titik.unshift({ s: m.posisi, penumpang: true });
  if (!titik.length) {
    /* paket: orang di dua gerbongnya; lokomotif saja di kabinnya */
    if (keretaPaket(m.kereta) && m.kereta.length > 24)
      titik.push({ s: m.posisi + m.kereta.length / 4, penumpang: true },
                 { s: m.posisi - m.kereta.length / 4, penumpang: true });
    else titik.push({ s: m.posisi, penumpang: jenis === "penumpang" });
  }
  var baju = ["#d6453a", "#2456a6", "#e9c44a", "#35a35c", "#e07b2a", "#7a4a9e", "#e8e3d8"];
  titik.forEach(function (t, gi) {
    var orang = jenis === "penumpang" || (jenis === "campur" && t.penumpang);
    var jumlah = orang ? 5 : 3;
    for (var i = 0; i < jumlah; i++) {
      /* bolak-balik peron dan gerbong, fasenya beda-beda */
      var fase = (maju * (orang ? .55 : .38) + i / jumlah + gi * .17) % 1;
      var pergi = i % 2 === 0;
      var t2 = pergi ? fase : 1 - fase;
      var d = lerp(dPeron, Math.sign(dPeron) * 1.6, t2);
      var s = t.s + (i - (jumlah - 1) / 2) * 2.4 + Math.sin(fase * Math.PI * 2 + i) * .5;
      var q = titikSD(jalur, s, d);
      if (orang) {
        c.fillStyle = "rgba(30,60,40,.3)"; ell(c, q.x + .2, q.y + .3, .62, .34); c.fill();
        c.fillStyle = baju[(gi * 3 + i) % baju.length]; circ(c, q.x, q.y, .58); c.fill();
        c.fillStyle = "#3a2c22"; circ(c, q.x, q.y, .3); c.fill();
      } else {
        c.save(); c.translate(q.x, q.y); c.rotate(q.a);
        c.fillStyle = "rgba(30,60,40,.3)"; rr(c, -.7, -.5, 1.7, 1.3, .2); c.fill();
        c.fillStyle = "#a8743c"; rr(c, -.85, -.7, 1.7, 1.4, .2); c.fill();
        c.strokeStyle = "#7c5326"; c.lineWidth = .16;
        rr(c, -.85, -.7, 1.7, 1.4, .2); c.stroke();
        line(c, -.85, 0, .85, 0);
        c.restore();
      }
    }
  });
}
