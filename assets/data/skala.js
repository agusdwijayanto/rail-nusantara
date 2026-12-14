"use strict";
/* ================================================================
   SKALA DUNIA MENGEMUDI (irisan C, dinaikkan di irisan D)

   Jalurnya bentuk rel asli OpenStreetMap, jaraknya dipadatkan
   supaya perjalanan terasa pas dimainkan:

     1 km rel asli  =  150 meter dunia game   (sekitar 1 : 6,7)

   Awalnya 1 km = 90 meter. Agus main langsung 13 Desember 2026
   dan menilai antarstasiun terlalu dekat-dekat, dan 11 dari 49
   stasiun kecil asli tidak muat karena bertindih tenggorokan
   emplasemen stasiun besar. Skala 150 hasil ukur semua 132 rute
   antarstasiun, bukan tebakan: di 130 Jayakarta, Juanda,
   Gondangdia, dan Angke titik pasnya masih di dalam
   tenggorokan emplasemen, di 150 semua 49 stasiun kecil muat.
   Yang paling rapat tinggal Jayakarta, peronnya di sisi lawan
   kipas wesel Jakarta Kota jadi tidak bertindih jalur, dan
   Karet ke BNI City yang jaraknya 62 meter game. Lebih besar
   dari 150 perjalanan jauhnya yang jadi korban, jadi berhenti
   di sini.

   Jakarta Kota ke Bogor 54,8 km asli jadi sekitar 8.108 meter
   game, Jakarta Kota ke Gambir 783 meter, Manggarai ke
   Jatinegara 368 meter. Pada 90 km/h (25 m/detik) Jakarta Kota
   ke Bogor sekitar 5,4 menit kecepatan penuh, dengan naik
   kecepatan dan pengereman sekitar 6 menit tanpa berhenti di
   tengah; lokomotif 110 km/h lebih cepat lagi. Keretanya
   sendiri tidak dipadatkan: lokomotif dan gerbong digambar
   sepanjang meter aslinya, jadi lengkung rel terasa lebih
   tajam dari aslinya, seperti kereta mainan.
   Kecepatan, throttle, dan brake di panel adalah angka
   permainan di dunia yang sudah dipadatkan ini.
   ================================================================ */
var SKALA = {
  mPerKm: 150,
  jarakGerbong: .9,        /* meter celah sambungan antar gerbong */
  relBelakang: 175,        /* meter rel lurus di belakang titik awal,
                              supaya rangkaian panjang muat di stasiun */
  relDepan: 46,            /* meter rel sesudah tujuan sampai penahan ujung */
  radiusBerhenti: 38,      /* meter dari titik stasiun masih dihitung berhenti di situ */
  fisika: {
    /* tarikan penuh tanpa beban, km/h per detik, per kategori */
    tarik: { uap: 5.2, diesel: 7.2, krl: 9.5, lrt: 10.5, mrt: 10, cepat: 11.5 },
    bebanTarik: .48,       /* rangkaian seberat batas tarik kehilangan 48 persen tarikan */
    rem: 12,               /* pengereman penuh tanpa beban, km/h per detik */
    bebanRem: .28,         /* rangkaian terberat 28 persen lebih lama berhenti */
    seretDasar: .5,        /* meluncur: turun km/h per detik... */
    seretKecepatan: .014   /* ...ditambah sekian kali kecepatan sekarang */
  }
};
