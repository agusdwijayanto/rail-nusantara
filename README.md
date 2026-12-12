# Rail Nusantara

Main langsung di sini: https://agusdwijayanto.github.io/rail-nusantara/

Game kereta Indonesia dari POV atas. Susun rangkaian lokomotif dan gerbong
model Indonesia, pilih rute antarstasiun Jabodetabek di peta asli
OpenStreetMap, atau jelajahi petanya dari Jakarta Kota sampai Bogor.
Dibuat dengan HTML, CSS, dan JavaScript biasa, tanpa server dan tanpa akun.

## Yang sudah bisa dimainkan

- **Menu awal** dengan dua pilihan: Mengemudi dan Jelajahi.
- **Pilih lokomotif Indonesia** di depo dengan meja putar: D 52 (uap),
  CC 201, CC 203, CC 206, CC 300 (diesel), dan KRL JR 205. Ada tab
  kategori Uap, Diesel, DMU, pencarian, filter favorit, dan dadu acak.
- **Pilih gerbong 13 kategori muatan**: Hasil tani, Bahan kimia, Bahan
  bangunan, Barang umum, Ternak, Tambang, Penumpang, Bubuk, Dingin,
  Kendaraan, Kayu, Khusus, dan Bahan bakar. Rangkaian dibatasi panjang
  dan berat tarikan lokomotif, gerbong bisa dibalik dan dilepas.
- **Panel Kereta Acak**: pilih kategori dulu, rangkaian yang teracak
  selalu satu kategori (Penumpang isinya gerbong penumpang saja), plus
  pilihan gerbong khusus dan gaya rangkaian.
- **Pilih rute di peta asli**: tentukan titik awal dan tujuan dari daftar
  atau dengan mengetuk stasiun di peta. Garis rute mengikuti rel asli,
  jaraknya dihitung dari panjang rel, dan ringkasannya menampilkan waktu,
  jumlah berhenti, bayaran, dan XP. Tujuan yang masih terkunci level
  ditandai. KRL sebagai unit tetap langsung masuk ke rute tanpa gerbong
  bebas. Tombol Mulai saat ini membuka panel perjalanan siap.
- **Peta Jelajahi Jabodetabek**: rel, posisi 12 stasiun, garis pantai,
  sungai, dan jalan besar dari data asli OpenStreetMap. Peta bisa digeser
  dan diperbesar, semua stasiunnya berlabel.

## Status

Irisan B sudah jadi: pilih rute titik awal dan tujuan, peta asli
OpenStreetMap untuk rute dan Jelajahi, garis rute mengikuti rel asli, dan
ringkasan perjalanan. Game ini dibangun per irisan dan belum selesai.
Yang belum jadi dan menyusul: mengemudi dengan throttle dan rem, sinyal,
nilai berhenti, bongkar muatan, dan layar Route Completed. Rencana
lengkapnya ada di [docs/STRUKTUR-PRD-TASK.md](docs/STRUKTUR-PRD-TASK.md).

## Data peta

Data peta © OpenStreetMap contributors, berlisensi ODbL. Data Jabodetabek
diambil dari ekstrak Geofabrik Jawa, disederhanakan, lalu dibundel di
`assets/data/jabodetabek.js`, jadi game tidak memuat tile peta dari server
luar. Atribusi OpenStreetMap juga tampil di peta rute dan Jelajahi.

## Struktur file

```
index.html                  struktur layar saja
assets/css/
  base.css                  dasar dan warna
  layar.css                 gaya tiap layar
  responsif.css             penyesuaian ukuran layar
  random.css                panel Kereta Acak
  rute.css                  layar pilih rute dan peta jaringan
assets/data/
  jabodetabek.js            data peta asli OpenStreetMap Jabodetabek
assets/js/
  util.js                   alat bantu kecil
  data-kereta.js            data lokomotif, gerbong, kategori
  keadaan.js                keadaan game
  sprite-kereta.js          muat dan gambar sprite
  gambar-kereta.js          gambar kereta di kanvas
  pemandangan.js            pemandangan tropis
  peta-jabodetabek.js       peta asli Jelajahi dan rute
  depo.js                   layar depo lokomotif
  stasiun.js                layar stasiun dan rangkaian
  kanvas.js                 pengelolaan kanvas
  antarmuka.js              panel, kartu, tab
  random.js                 panel Kereta Acak
  rute.js                   titik awal, tujuan, dan hitung rute
  kejadian.js               klik, ketuk, geser
assets/sprite/              gambar lokomotif dan gerbong (PNG)
docs/STRUKTUR-PRD-TASK.md   dokumen struktur, PRD, dan task
```

## Menjalankan lokal

Cukup server statis sederhana, misalnya dari folder repo ini:

```
python3 -m http.server 8000
```

Lalu buka http://localhost:8000 di browser. Tidak ada langkah build.
