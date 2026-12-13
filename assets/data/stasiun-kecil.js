"use strict";
/* ================================================================
   STASIUN KECIL ASLI DI ANTARA STASIUN BESAR — OpenStreetMap
   (c) OpenStreetMap contributors, lisensi ODbL.

   Data bundel lama cuma memuat 12 stasiun besar, jadi stasiun
   kecilnya diambil 13 Desember 2026 dari OpenStreetMap juga
   (Nominatim, node railway=station; beberapa yang nodenya
   tidak ada dari bangunan stasiunnya). Nama dan koordinatnya
   asli apa adanya, termasuk ejaan OpenStreetMap seperti
   Bojonggede dan Jurangmangu. Titiknya diproyeksikan ke rel
   rute saat dunia dibangun, jaraknya dari rel hasil ukur di
   bawah 9 meter game buat yang dipakai.

   Di skala lama 1 km = 90 meter cuma 38 dari 49 yang muat,
   sisanya bertindih tenggorokan emplasemen stasiun besar atau
   cuma puluhan meter dari sebelahnya. Agus main langsung dan
   minta antarstasiun lebih berjarak, skalanya dinaikkan jadi
   1 km = 150 meter (assets/data/skala.js), dan sekarang semua
   49 muat hasil ukur 132 rute antarstasiun: tidak ada titik
   pas di tenggorokan emplasemen sisi peronnya dan tidak ada
   peron bertindih. Yang paling rapat Jayakarta, peronnya di
   sisi lawan kipas wesel Jakarta Kota, dan Karet ke BNI City
   62 meter game. Duri ke Tanah Abang dan Manggarai ke
   Jatinegara memang tidak punya stasiun kecil di antaranya.

   Aturan berhenti Agus: kereta penumpang berhenti di stasiun
   antara termasuk yang kecil ini, kereta barang jalan
   langsung ke tujuan dan bongkar di tujuan, penumpang boleh
   melewatkan stasiun dengan bayaran berkurang di irisan E.
   ================================================================ */
var STASIUN_KECIL = {
  "jakarta-kota|gambir": [
    { name: "Jayakarta", lon: 106.8230844, lat: -6.1413393 },
    { name: "Mangga Besar", lon: 106.826994, lat: -6.1497974 },
    { name: "Sawah Besar", lon: 106.8276428, lat: -6.1606672 },
    { name: "Juanda", lon: 106.8304609, lat: -6.1666746 }
  ],
  "gambir|manggarai": [
    { name: "Gondangdia", lon: 106.8325657, lat: -6.1859109 },
    { name: "Cikini", lon: 106.8412425, lat: -6.1985168 }
  ],
  "manggarai|depok": [
    { name: "Tebet", lon: 106.8584389, lat: -6.2263977 },
    { name: "Cawang", lon: 106.8586775, lat: -6.2420729 },
    { name: "Duren Kalibata", lon: 106.8551672, lat: -6.2552012 },
    { name: "Pasar Minggu Baru", lon: 106.8517685, lat: -6.2626599 },
    { name: "Pasar Minggu", lon: 106.8448558, lat: -6.2833322 },
    { name: "Tanjung Barat", lon: 106.8389492, lat: -6.3080407 },
    { name: "Lenteng Agung", lon: 106.8346791, lat: -6.3303079 },
    { name: "Universitas Pancasila", lon: 106.834263, lat: -6.3393452 },
    { name: "Universitas Indonesia", lon: 106.831782, lat: -6.3604315 },
    { name: "Pondok Cina", lon: 106.8323197, lat: -6.3690343 },
    { name: "Depok Baru", lon: 106.8216909, lat: -6.3911349 }
  ],
  "depok|bogor": [
    { name: "Citayam", lon: 106.8023619, lat: -6.4488237 },
    { name: "Bojonggede", lon: 106.795025, lat: -6.4932345 },
    { name: "Cilebut", lon: 106.8006884, lat: -6.5307239 }
  ],
  "jakarta-kota|duri": [
    { name: "Kampung Bandan", lon: 106.8284875, lat: -6.1327023 },
    { name: "Angke", lon: 106.8007792, lat: -6.1447372 }
  ],
  "tanah-abang|manggarai": [
    { name: "Karet", lon: 106.8160036, lat: -6.2008624 },
    { name: "BNI City", lon: 106.8197174, lat: -6.2015938 },
    { name: "Sudirman", lon: 106.8236386, lat: -6.2025162 }
  ],
  "jatinegara|bekasi": [
    { name: "Klender", lon: 106.8994133, lat: -6.2133188 },
    { name: "Buaran", lon: 106.92316, lat: -6.2156064 },
    { name: "Klender Baru", lon: 106.9401833, lat: -6.2176591 },
    { name: "Cakung", lon: 106.9524791, lat: -6.219081 },
    { name: "Kranji", lon: 106.9798267, lat: -6.2245133 }
  ],
  "bekasi|cikarang": [
    { name: "Bekasi Timur", lon: 107.0181046, lat: -6.2467953 },
    { name: "Tambun", lon: 107.0558194, lat: -6.2586465 },
    { name: "Cibitung", lon: 107.0837982, lat: -6.2618245 },
    { name: "Metland Telagamurni", lon: 107.111227, lat: -6.2574741 }
  ],
  "duri|tangerang": [
    { name: "Grogol", lon: 106.7891124, lat: -6.1621169 },
    { name: "Pesing", lon: 106.7718564, lat: -6.161249 },
    { name: "Taman Kota", lon: 106.7565787, lat: -6.1586214 },
    { name: "Bojong Indah", lon: 106.7361426, lat: -6.1602195 },
    { name: "Rawa Buaya", lon: 106.7227543, lat: -6.1627437 },
    { name: "Kalideres", lon: 106.7037221, lat: -6.1659768 },
    { name: "Poris", lon: 106.6807523, lat: -6.1697346 },
    { name: "Batu Ceper", lon: 106.6652091, lat: -6.1717576 },
    { name: "Tanah Tinggi", lon: 106.6460554, lat: -6.1752678 }
  ],
  "tanah-abang|serpong": [
    { name: "Palmerah", lon: 106.7972321, lat: -6.2079197 },
    { name: "Kebayoran", lon: 106.7825345, lat: -6.23723 },
    { name: "Pondok Ranji", lon: 106.7446926, lat: -6.2766831 },
    { name: "Jurangmangu", lon: 106.7291463, lat: -6.288582 },
    { name: "Sudimara", lon: 106.7126471, lat: -6.2968441 },
    { name: "Rawa Buntu", lon: 106.6761518, lat: -6.314884 }
  ]
};
