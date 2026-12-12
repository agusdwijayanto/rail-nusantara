"use strict";
/* ================================================================
   SKALA DUNIA MENGEMUDI (irisan C)

   Jalurnya bentuk rel asli OpenStreetMap, jaraknya dipadatkan
   supaya perjalanan terasa pas dimainkan:

     1 km rel asli  =  90 meter dunia game   (sekitar 1 : 11,1)

   Jakarta Kota ke Bogor 55,0 km asli jadi sekitar 4.950 meter
   game. Pada 90 km/h (25 m/detik) itu sekitar 3,3 menit
   kecepatan penuh, dengan naik kecepatan dan pengereman
   sekitar 3,5 sampai 4 menit tanpa berhenti di tengah.
   Keretanya sendiri tidak dipadatkan: lokomotif dan gerbong
   digambar sepanjang meter aslinya, jadi lengkung rel terasa
   lebih tajam dari aslinya, seperti kereta mainan.
   Kecepatan, throttle, dan brake di panel adalah angka
   permainan di dunia yang sudah dipadatkan ini.
   ================================================================ */
var SKALA = {
  mPerKm: 90,
  jarakGerbong: .9,        /* meter celah sambungan antar gerbong */
  relBelakang: 175,        /* meter rel lurus di belakang titik awal,
                              supaya rangkaian panjang muat di stasiun */
  relDepan: 46,            /* meter rel sesudah tujuan sampai penahan ujung */
  radiusBerhenti: 38,      /* meter dari titik stasiun masih dihitung berhenti di situ */
  fisika: {
    /* tarikan penuh tanpa beban, km/h per detik, per kategori */
    tarik: { uap: 5.2, diesel: 7.2, dmu: 9.5 },
    bebanTarik: .48,       /* rangkaian seberat batas tarik kehilangan 48 persen tarikan */
    rem: 12,               /* pengereman penuh tanpa beban, km/h per detik */
    bebanRem: .28,         /* rangkaian terberat 28 persen lebih lama berhenti */
    seretDasar: .5,        /* meluncur: turun km/h per detik... */
    seretKecepatan: .014   /* ...ditambah sekian kali kecepatan sekarang */
  }
};
