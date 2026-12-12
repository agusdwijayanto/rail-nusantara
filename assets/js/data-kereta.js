"use strict";
/* ================================================================
   DATA — model asli bersprite (assets/sprite/), angka permainan dari data lama terdekat.
   Semua lokomotif dan 65 gerbong sudah bersprite; gambar kode
   lama tinggal cadangan selama sprite belum termuat.
   ================================================================ */
var ENGINE_CATS = { uap: "Uap", diesel: "Diesel", dmu: "DMU" };
var ENGINES = [
  { id: "d52", cat: "uap", name: "D 52", sub: "Uap dengan tender", speed: 80, pull: 270, maxWagons: 5, length: 18,
    kind: "steam", tender: true, body: "#222629", accent: "#c9503c", roof: "#171b1e",
    sprite: "d52", asapX: .34,
    desc: "Lokomotif uap hitam besar, cerobong di depan dan tender batubara menyatu di belakangnya. Pelan, sabar, dan kuat di tanjakan ke Bogor." },

  { id: "cc201", cat: "diesel", name: "CC 201", sub: "Diesel jalur utama", speed: 90, pull: 310, maxWagons: 5, length: 17,
    kind: "hood", body: "#e3e7e4", accent: "#2456a6", roof: "#c8d0d2",
    sprite: "cc201", asapX: .18,
    desc: "Hidung panjang di depan, kabin di belakang, badan putih garis biru dan muka merah. Andalan jalur Jakarta sampai Bogor." },
  { id: "cc203", cat: "diesel", name: "CC 203", sub: "Diesel kabin depan", speed: 85, pull: 250, maxWagons: 4, length: 17,
    kind: "cab", body: "#e3e7e4", accent: "#2456a6", accent2: "#d6453a", roof: "#c8d0d2",
    sprite: "cc203", asapX: -.32,
    desc: "Kabinnya di depan, badannya kotak putih garis biru. Sama nyamannya menarik penumpang maupun gerbong barang." },
  { id: "cc206", cat: "diesel", name: "CC 206", sub: "Diesel dua kabin", speed: 110, pull: 430, maxWagons: 6, length: 19,
    kind: "cab", body: "#e3e7e4", accent: "#dd7f26", accent2: "#d6453a", roof: "#c8d0d2",
    sprite: "cc206", asapX: .20,
    desc: "Kabin besar di dua ujung, badan putih garis oranye. Yang paling kuat di depo, dan tahu itu." },
  { id: "cc300", cat: "diesel", name: "CC 300", sub: "Diesel merah", speed: 70, pull: 380, maxWagons: 6, length: 15.5,
    kind: "shunter", body: "#c93a30", accent: "#f2e3c2", roof: "#a82e26",
    sprite: "cc300", asapX: -.26,
    desc: "Badannya lebih pendek dan merah menyala dari ujung ke ujung. Pendek, berat, dan sangat kuat menarik gerbong barang." },

  { id: "jr205", cat: "dmu", name: "KRL JR 205", sub: "KRL komuter", speed: 100, pull: 130, maxWagons: 3, length: 18,
    kind: "dmu", body: "#c7ced2", accent: "#d6453a", roof: "#e6edef",
    sprite: "jr205", asapX: 0,
    desc: "KRL stainless silver garis merah, pantograf di atapnya. Kabin di dua ujung, jadi tidak perlu memutar di stasiun akhir." }
];
function engineById(id) { return ENGINES.filter(function (e) { return e.id === id; })[0]; }

function W(id, name, load, weight, length, type, body, accent, extra) {
  var w = { id: id, name: name, load: load, weight: weight, length: length, type: type, body: body, accent: accent };
  if (extra) for (var k in extra) w[k] = extra[k];
  return w;
}
/* Urutan kategori mengikuti referensi Drive, Bahan bakar yang
   sudah ada tetap dipertahankan di paling akhir. Sprite Bahan
   kimia, Bahan bangunan, dan Bubuk dari lembar Gemini Agus
   kedua; berat dan panjangnya angka permainan sejajar gerbong
   barang lain, bukan data asli. gemuk .85 menyamakan tinggi
   sprite lembar kedua dengan gerbong lembar pertama.
   Dua lembar Gemini Agus berikutnya mengisi tiap kategori
   jadi lima gerbong (Panorama Nusantara sekalian dapat sprite,
   datanya tetap); gemuk .76 dan .72 menyamakan tinggi kedua
   lembar itu dengan gerbong yang sudah terpasang, warna badan
   diambil dari sprite aslinya, berat dan panjang angka
   permainan sejajar gerbong sejenis. Dua lembar terakhir
   memberi sprite 23 gerbong yang masih gambar kode, datanya
   tidak berubah; gemuknya .75, dan di lembar paling akhir
   .70 buat boks dan tangki yang digambar lebih tinggi serta
   .78 buat gerbong datar, supaya tinggi tampilnya sama
   dengan sprite lain. */
var WAGON_CATS = [
  { id: "tani", label: "Hasil tani", wagons: [
    W("t1", "Hopper Gabah", "Gabah", 42, 13, "hopper", "#a86a34", "#7c4e22", { loadColor: "#e0b96a", sprite: "hopper-gabah", gemuk: .75 }),
    W("t2", "Van Sayur Bogor", "Sayur & buah", 26, 12, "boxcar", "#3d7a52", "#f2e3c2", { sprite: "van-sayur-bogor", gemuk: .75 }),
    W("t3", "Gerbong Jerami", "Jerami kering", 20, 12.5, "gondola", "#7d5533", "#5d4026", { loadColor: "#e6c877", sprite: "jerami", gemuk: .75 }),
    W("t4", "Gerbong Kopi", "Karung kopi", 32, 13, "boxcar", "#684838", "#e8d8c8", { sprite: "kopi", gemuk: .76 }),
    W("t5", "Gerbong Tebu", "Batang tebu", 36, 13.5, "gondola", "#385848", "#284838", { loadColor: "#a39a5c", sprite: "tebu", gemuk: .76 })
  ]},
  { id: "kimia", label: "Bahan kimia", wagons: [
    W("km1", "Tangki Kimia", "Bahan kimia", 46, 13.5, "tanker", "#ece7da", "#e3a81e", { sprite: "tangki-kimia", gemuk: .85 }),
    W("km2", "Tangki Asam", "Asam industri", 48, 13.5, "tanker", "#5a5e60", "#c33b2e", { sprite: "tangki-asam", gemuk: .85 }),
    W("km3", "Gerbong Drum Kimia", "Drum kimia", 38, 13, "boxcar", "#3f6050", "#a8b0b2", { sprite: "drum-kimia", gemuk: .85 }),
    W("km4", "Tangki Amonia", "Amonia cair", 46, 13.5, "tanker", "#eceae8", "#7fa8c8", { sprite: "tangki-amonia", gemuk: .76 }),
    W("km5", "Gerbong Cat Industri", "Drum cat", 38, 13, "boxcar", "#787888", "#b8b8b8", { sprite: "cat-industri", gemuk: .76 })
  ]},
  { id: "bangunan", label: "Bahan bangunan", wagons: [
    W("bg1", "Gerbong Semen Curah", "Semen curah", 50, 13.5, "hopper", "#c9c9c2", "#8a8d88", { covered: true, sprite: "semen-curah", gemuk: .85 }),
    W("bg2", "Gerbong Pasir Bangunan", "Pasir bangunan", 48, 13, "gondola", "#7a4632", "#5d3524", { loadColor: "#e3b877", sprite: "pasir-bangunan", gemuk: .85 }),
    W("bg3", "Gerbong Baja Bangunan", "Balok baja", 52, 14, "lumber", "#6e5a4a", "#8d97a0", { sprite: "baja-bangunan", gemuk: .85 }),
    W("bg4", "Gerbong Genteng", "Genteng", 46, 13, "gondola", "#683828", "#582818", { loadColor: "#c87858", sprite: "genteng", gemuk: .76 }),
    W("bg5", "Datar Besi Beton", "Besi beton", 52, 14, "lumber", "#484848", "#a8a8b8", { sprite: "besi-beton", gemuk: .76 })
  ]},
  { id: "umum", label: "Barang umum", wagons: [
    W("g4", "Gerbong Bagasi", "Bagasi & paket", 30, 14.5, "boxcar", "#3d4a44", "#f2e3c2", { sprite: "bagasi" }),
    W("g2", "Gerbong Kontainer", "2 kontainer", 38, 14, "container", "#4c565e", "#1f6b4a", { sprite: "kontainer" }),
    W("g1", "Boks Kayu Cokelat", "Peti & karung", 30, 12.5, "boxcar", "#8a5f3a", "#5d4026", { sprite: "boks-kayu", gemuk: .75 }),
    W("g3", "Datar Bata Merah", "Bata & semen", 44, 13, "bricks", "#4c565e", "#b85c42", { sprite: "bata-merah", gemuk: .75 }),
    W("g5", "Gerbong Paket Pos", "Paket & pos", 28, 14, "boxcar", "#c86828", "#e8e8e8", { sprite: "paket-pos", gemuk: .76 })
  ]},
  { id: "ternak", label: "Ternak", wagons: [
    W("n1", "Gerbong Sapi", "12 sapi", 34, 13, "livestock", "#7d5533", "#5d4026", { sprite: "sapi", gemuk: .75 }),
    W("n2", "Gerbong Domba", "40 domba", 28, 12.5, "livestock", "#3d6b57", "#2a4d3e", { sprite: "domba", gemuk: .75 }),
    W("n3", "Gerbong Kuda", "8 kuda", 30, 13.5, "livestock", "#6b4a5e", "#4c3243", { sprite: "kuda", gemuk: .75 }),
    W("n4", "Gerbong Ayam", "Ayam hidup", 24, 12.5, "livestock", "#987858", "#684828", { sprite: "ayam", gemuk: .76 }),
    W("n5", "Gerbong Kambing", "Kambing", 26, 12.5, "livestock", "#684838", "#482818", { sprite: "kambing", gemuk: .76 })
  ]},
  { id: "tambang", label: "Tambang", wagons: [
    W("b1", "Gerbong Batubara", "Batubara", 52, 13.5, "gondola", "#6e4c36", "#4c3423", { loadColor: "#262b2e", sprite: "batubara" }),
    W("b2", "Gondola Kerikil", "Kerikil", 50, 13, "gondola", "#5d6a72", "#3d474f", { loadColor: "#9aa4a8", sprite: "kerikil", gemuk: .75 }),
    W("b3", "Hopper Pasir", "Pasir sungai", 44, 13, "hopper", "#8a7a62", "#66573f", { loadColor: "#d9c49a", sprite: "hopper-pasir", gemuk: .75 }),
    W("b4", "Gerbong Nikel", "Bijih nikel", 52, 13.5, "gondola", "#484848", "#282828", { loadColor: "#6d7a72", sprite: "nikel", gemuk: .76 }),
    W("b5", "Hopper Bauksit", "Bauksit", 50, 13.5, "hopper", "#b86858", "#984838", { covered: true, sprite: "hopper-bauksit", gemuk: .76 })
  ]},
  { id: "penumpang", label: "Penumpang", wagons: [
    W("p1", "K1 Eksekutif", "48 penumpang", 34, 15, "coach", "#b9c2c6", "#dd7f26", { sprite: "k1-eksekutif" }),
    W("p5", "K2 Bisnis", "64 penumpang", 33, 15, "coach", "#b9c2c6", "#2b7568", { sprite: "k2-bisnis", gemuk: .76 }),
    W("p2", "K3 Ekonomi", "56 penumpang", 32, 15, "coach", "#e2d5b8", "#2456a6", { sprite: "k3-ekonomi" }),
    W("p4", "Kereta Restorasi", "Ruang makan", 34, 15, "coach", "#b9c2c6", "#2b7568", { sprite: "restorasi" }),
    W("p3", "Panorama Nusantara", "40 penumpang", 34, 15, "coach", "#b9c2c6", "#2456a6", { panorama: true, sprite: "panorama-nusantara", gemuk: .76 })
  ]},
  { id: "bubuk", label: "Bubuk", wagons: [
    W("bk1", "Gerbong Tepung Curah", "Tepung curah", 42, 13.5, "hopper", "#e3d7bd", "#b3a284", { covered: true, sprite: "tepung-curah", gemuk: .85 }),
    W("bk2", "Gerbong Pupuk Bubuk", "Pupuk bubuk", 44, 13, "hopper", "#8fb4c9", "#5f8499", { covered: true, sprite: "pupuk-bubuk", gemuk: .85 }),
    W("bk3", "Gerbong Kapur Bubuk", "Kapur bubuk", 40, 13, "gondola", "#e8e6e0", "#b9b6ae", { loadColor: "#f2f0ea", sprite: "kapur-bubuk", gemuk: .85 }),
    W("bk4", "Gerbong Gula Curah", "Gula curah", 42, 13.5, "hopper", "#e8e0d0", "#c8b8a8", { covered: true, sprite: "gula-curah", gemuk: .72 }),
    W("bk5", "Gerbong Garam", "Garam", 44, 13, "gondola", "#386888", "#2a4d66", { loadColor: "#f2f4f4", sprite: "garam", gemuk: .72 })
  ]},
  { id: "dingin", label: "Dingin", wagons: [
    W("c1", "Pendingin Ikan", "Ikan segar", 34, 13.5, "reefer", "#e6edef", "#2f7fc4", { sprite: "pendingin-ikan", gemuk: .75 }),
    W("c2", "Pendingin Susu", "Susu & keju", 32, 13, "reefer", "#dcebe2", "#2b7568", { sprite: "pendingin-susu", gemuk: .75 }),
    W("c3", "Pendingin Buah", "Buah tropis", 30, 13, "reefer", "#e9e2d8", "#dd7f26", { sprite: "pendingin-buah", gemuk: .70 }),
    W("c4", "Pendingin Daging", "Daging beku", 34, 13.5, "reefer", "#f0efe8", "#c84038", { sprite: "pendingin-daging", gemuk: .72 }),
    W("c5", "Pendingin Es Krim", "Es krim", 30, 13, "reefer", "#f0efe8", "#e8a8bc", { sprite: "pendingin-es-krim", gemuk: .72 })
  ]},
  { id: "kendaraan", label: "Kendaraan", wagons: [
    W("v1", "Pengangkut Mobil", "3 mobil", 30, 15, "cars", "#5d6a72", "#c9503c", { sprite: "pengangkut-mobil", gemuk: .78 }),
    W("v2", "Pengangkut Van", "2 van", 32, 15, "cars", "#4c565e", "#2f6cab", { vans: true, sprite: "pengangkut-van", gemuk: .78 }),
    W("v3", "Datar Traktor", "2 traktor", 36, 14, "tractors", "#4c565e", "#3d7a52", { sprite: "traktor", gemuk: .78 }),
    W("v4", "Pengangkut Motor", "Motor baru", 28, 15, "cars", "#757575", "#c9503c", { sprite: "pengangkut-motor", gemuk: .72 }),
    W("v5", "Pengangkut Bus", "1 bus", 34, 15, "cars", "#666666", "#2f6cab", { vans: true, sprite: "pengangkut-bus", gemuk: .72 })
  ]},
  { id: "kayu", label: "Kayu", wagons: [
    W("y1", "Datar Jati", "Batang jati", 40, 14, "logs", "#4c565e", "#8a5f3a", { sprite: "jati", gemuk: .78 }),
    W("y2", "Datar Karet", "Batang karet", 42, 14, "logs", "#3d474f", "#6e4c2e", { sprite: "karet", gemuk: .78 }),
    W("y3", "Datar Papan", "Papan jadi", 34, 13.5, "lumber", "#4c565e", "#cfa06d", { sprite: "papan", gemuk: .78 }),
    W("y4", "Datar Bambu", "Batang bambu", 32, 14, "logs", "#7a5c40", "#9aa05e", { sprite: "bambu", gemuk: .72 }),
    W("y5", "Gerbong Rotan", "Gulungan rotan", 28, 13.5, "gondola", "#785838", "#583818", { loadColor: "#b08c5a", sprite: "rotan", gemuk: .72 })
  ]},
  { id: "khusus", label: "Khusus", wagons: [
    W("s3", "Kereta Pembangkit", "Pembangkit listrik", 34, 14.5, "boxcar", "#8a949a", "#f4c14e", { sprite: "pembangkit" }),
    W("s1", "Gerbong Derek", "Derek depo", 44, 13.5, "crane", "#4c565e", "#f0a13c", { sprite: "derek", gemuk: .70 }),
    W("s2", "Kereta Kru", "Ruang kru", 18, 9.5, "caboose", "#a8432f", "#f2e3c2", { sprite: "kereta-kru", gemuk: .70 }),
    W("s4", "Kereta Ukur", "Ukur rel", 32, 14.5, "coach", "#c89838", "#b8b8b8", { sprite: "kereta-ukur", gemuk: .72 }),
    W("s5", "Gerbong Pemadam", "Air pemadam", 44, 13.5, "tanker", "#d84848", "#a8a8a8", { sprite: "pemadam", gemuk: .72 })
  ]},
  { id: "bbm", label: "Bahan bakar", wagons: [
    W("k1", "Tangki BBM", "Bahan bakar", 46, 13.5, "tanker", "#d8e2e6", "#d6453a", { sprite: "tangki-bbm" }),
    W("k2", "Tangki Minyak", "Minyak mentah", 48, 14, "tanker", "#333d45", "#dd7f26", { sprite: "tangki-minyak", gemuk: .70 }),
    W("k3", "Tangki CPO", "Minyak sawit", 40, 12.5, "tanker", "#1f6f6a", "#f2e3c2", { sprite: "tangki-cpo", gemuk: .70 }),
    W("k4", "Tangki LPG", "Gas LPG", 44, 13.5, "tanker", "#e8e8e8", "#c84038", { sprite: "tangki-lpg", gemuk: .72 }),
    W("k5", "Tangki Solar", "Solar", 48, 13.5, "tanker", "#383838", "#d8a820", { sprite: "tangki-solar", gemuk: .72 })
  ]}
];
var ALL_WAGONS = {};
WAGON_CATS.forEach(function (cat) { cat.wagons.forEach(function (w) { w.cat = cat.id; ALL_WAGONS[w.id] = w; }); });
