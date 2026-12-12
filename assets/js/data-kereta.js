"use strict";
/* ================================================================
   DATA — model asli bersprite (assets/sprite/), angka permainan dari data lama terdekat,
   gerbong tanpa sprite tetap gambar kode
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
   sprite lembar kedua dengan gerbong lembar pertama. */
var WAGON_CATS = [
  { id: "tani", label: "Hasil tani", wagons: [
    W("t1", "Hopper Gabah", "Gabah", 42, 13, "hopper", "#a86a34", "#7c4e22", { loadColor: "#e0b96a" }),
    W("t2", "Van Sayur Bogor", "Sayur & buah", 26, 12, "boxcar", "#3d7a52", "#f2e3c2"),
    W("t3", "Gerbong Jerami", "Jerami kering", 20, 12.5, "gondola", "#7d5533", "#5d4026", { loadColor: "#e6c877" })
  ]},
  { id: "kimia", label: "Bahan kimia", wagons: [
    W("km1", "Tangki Kimia", "Bahan kimia", 46, 13.5, "tanker", "#ece7da", "#e3a81e", { sprite: "tangki-kimia", gemuk: .85 }),
    W("km2", "Tangki Asam", "Asam industri", 48, 13.5, "tanker", "#5a5e60", "#c33b2e", { sprite: "tangki-asam", gemuk: .85 }),
    W("km3", "Gerbong Drum Kimia", "Drum kimia", 38, 13, "boxcar", "#3f6050", "#a8b0b2", { sprite: "drum-kimia", gemuk: .85 })
  ]},
  { id: "bangunan", label: "Bahan bangunan", wagons: [
    W("bg1", "Gerbong Semen Curah", "Semen curah", 50, 13.5, "hopper", "#c9c9c2", "#8a8d88", { covered: true, sprite: "semen-curah", gemuk: .85 }),
    W("bg2", "Gerbong Pasir Bangunan", "Pasir bangunan", 48, 13, "gondola", "#7a4632", "#5d3524", { loadColor: "#e3b877", sprite: "pasir-bangunan", gemuk: .85 }),
    W("bg3", "Gerbong Baja Bangunan", "Balok baja", 52, 14, "lumber", "#6e5a4a", "#8d97a0", { sprite: "baja-bangunan", gemuk: .85 })
  ]},
  { id: "umum", label: "Barang umum", wagons: [
    W("g4", "Gerbong Bagasi", "Bagasi & paket", 30, 14.5, "boxcar", "#3d4a44", "#f2e3c2", { sprite: "bagasi" }),
    W("g2", "Gerbong Kontainer", "2 kontainer", 38, 14, "container", "#4c565e", "#1f6b4a", { sprite: "kontainer" }),
    W("g1", "Boks Kayu Cokelat", "Peti & karung", 30, 12.5, "boxcar", "#8a5f3a", "#5d4026"),
    W("g3", "Datar Bata Merah", "Bata & semen", 44, 13, "bricks", "#4c565e", "#b85c42")
  ]},
  { id: "ternak", label: "Ternak", wagons: [
    W("n1", "Gerbong Sapi", "12 sapi", 34, 13, "livestock", "#7d5533", "#5d4026"),
    W("n2", "Gerbong Domba", "40 domba", 28, 12.5, "livestock", "#3d6b57", "#2a4d3e"),
    W("n3", "Gerbong Kuda", "8 kuda", 30, 13.5, "livestock", "#6b4a5e", "#4c3243")
  ]},
  { id: "tambang", label: "Tambang", wagons: [
    W("b1", "Gerbong Batubara", "Batubara", 52, 13.5, "gondola", "#6e4c36", "#4c3423", { loadColor: "#262b2e", sprite: "batubara" }),
    W("b2", "Gondola Kerikil", "Kerikil", 50, 13, "gondola", "#5d6a72", "#3d474f", { loadColor: "#9aa4a8" }),
    W("b3", "Hopper Pasir", "Pasir sungai", 44, 13, "hopper", "#8a7a62", "#66573f", { loadColor: "#d9c49a" })
  ]},
  { id: "penumpang", label: "Penumpang", wagons: [
    W("p1", "K1 Eksekutif", "48 penumpang", 34, 15, "coach", "#b9c2c6", "#dd7f26", { sprite: "k1-eksekutif" }),
    W("p2", "K3 Ekonomi", "56 penumpang", 32, 15, "coach", "#e2d5b8", "#2456a6", { sprite: "k3-ekonomi" }),
    W("p4", "Kereta Restorasi", "Ruang makan", 34, 15, "coach", "#b9c2c6", "#2b7568", { sprite: "restorasi" }),
    W("p3", "Panorama Nusantara", "40 penumpang", 34, 15, "coach", "#b9c2c6", "#2456a6", { panorama: true })
  ]},
  { id: "bubuk", label: "Bubuk", wagons: [
    W("bk1", "Gerbong Tepung Curah", "Tepung curah", 42, 13.5, "hopper", "#e3d7bd", "#b3a284", { covered: true, sprite: "tepung-curah", gemuk: .85 }),
    W("bk2", "Gerbong Pupuk Bubuk", "Pupuk bubuk", 44, 13, "hopper", "#8fb4c9", "#5f8499", { covered: true, sprite: "pupuk-bubuk", gemuk: .85 }),
    W("bk3", "Gerbong Kapur Bubuk", "Kapur bubuk", 40, 13, "gondola", "#e8e6e0", "#b9b6ae", { loadColor: "#f2f0ea", sprite: "kapur-bubuk", gemuk: .85 })
  ]},
  { id: "dingin", label: "Dingin", wagons: [
    W("c1", "Pendingin Ikan", "Ikan segar", 34, 13.5, "reefer", "#e6edef", "#2f7fc4"),
    W("c2", "Pendingin Susu", "Susu & keju", 32, 13, "reefer", "#dcebe2", "#2b7568"),
    W("c3", "Pendingin Buah", "Buah tropis", 30, 13, "reefer", "#e9e2d8", "#dd7f26")
  ]},
  { id: "kendaraan", label: "Kendaraan", wagons: [
    W("v1", "Pengangkut Mobil", "3 mobil", 30, 15, "cars", "#5d6a72", "#c9503c"),
    W("v2", "Pengangkut Van", "2 van", 32, 15, "cars", "#4c565e", "#2f6cab", { vans: true }),
    W("v3", "Datar Traktor", "2 traktor", 36, 14, "tractors", "#4c565e", "#3d7a52")
  ]},
  { id: "kayu", label: "Kayu", wagons: [
    W("y1", "Datar Jati", "Batang jati", 40, 14, "logs", "#4c565e", "#8a5f3a"),
    W("y2", "Datar Karet", "Batang karet", 42, 14, "logs", "#3d474f", "#6e4c2e"),
    W("y3", "Datar Papan", "Papan jadi", 34, 13.5, "lumber", "#4c565e", "#cfa06d")
  ]},
  { id: "khusus", label: "Khusus", wagons: [
    W("s3", "Kereta Pembangkit", "Pembangkit listrik", 34, 14.5, "boxcar", "#8a949a", "#f4c14e", { sprite: "pembangkit" }),
    W("s1", "Gerbong Derek", "Derek depo", 44, 13.5, "crane", "#4c565e", "#f0a13c"),
    W("s2", "Kereta Kru", "Ruang kru", 18, 9.5, "caboose", "#a8432f", "#f2e3c2")
  ]},
  { id: "bbm", label: "Bahan bakar", wagons: [
    W("k1", "Tangki BBM", "Bahan bakar", 46, 13.5, "tanker", "#d8e2e6", "#d6453a", { sprite: "tangki-bbm" }),
    W("k2", "Tangki Minyak", "Minyak mentah", 48, 14, "tanker", "#333d45", "#dd7f26"),
    W("k3", "Tangki CPO", "Minyak sawit", 40, 12.5, "tanker", "#1f6f6a", "#f2e3c2")
  ]}
];
var ALL_WAGONS = {};
WAGON_CATS.forEach(function (cat) { cat.wagons.forEach(function (w) { w.cat = cat.id; ALL_WAGONS[w.id] = w; }); });
