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
  Kendaraan, Kayu, Khusus, dan Bahan bakar. Semua 65 gerbongnya
  bersprite model Indonesia. Rangkaian dibatasi panjang dan berat
  tarikan lokomotif, gerbong bisa dibalik dan dilepas.
- **Panel Kereta Acak**: pilih kategori dulu, rangkaian yang teracak
  selalu satu kategori (Penumpang isinya gerbong penumpang saja), plus
  pilihan gerbong khusus dan gaya rangkaian.
- **Pilih rute di peta asli**: tentukan titik awal dan tujuan dari daftar
  atau dengan mengetuk stasiun di peta. Garis rute mengikuti rel asli,
  jaraknya dihitung dari panjang rel, dan ringkasannya menampilkan waktu,
  jumlah berhenti, bayaran, dan XP. Tujuan yang masih terkunci level
  ditandai. KRL sebagai unit tetap langsung masuk ke rute tanpa gerbong
  bebas.
- **Mengemudi POV atas di rel asli**: tombol Mulai menjalankan kereta di
  jalur rel asli rute terpilih, dipadatkan 1 km asli = 90 meter game
  supaya Jakarta Kota ke Bogor sekitar 3,5 menit kecepatan penuh.
  Kamera mengikuti kereta dari atas, rangkaian utuh mengikuti lengkung
  rel dari dua bogie tiap kendaraan, stasiun berpapan nama di titik
  aslinya, sawah, sungai, jalan, rumah atap merah, dan pohon di
  sekitar rel. Semua jalur rel asli ikut digambar sesuai data
  OpenStreetMap: double track, empat jalur Jatinegara ke Bekasi,
  emplasemen dan wesel stasiun besar seperti Jakarta Kota,
  Manggarai, Depok, dan Bogor. Jarak antarjalur diperlebar dan tanah
  relnya digambar sempit, jadi tiap jalur emplasemen terpisah terbaca
  dengan bantalan kayu dan rumput di antaranya; jumlah dan bentuk
  jalurnya dari data asli.
  Panel throttle dan brake persen bisa diseret mouse dan jari, ada
  jarum dan angka km/h, lampu, klakson lokomotif dua nada rendah yang
  bunyinya memanjang selama ditahan, jeda, dan penanda stasiun
  berikut. Di PC bisa juga pakai keyboard: W/S throttle, spasi rem
  penuh, H ditahan klakson. Berat rangkaian
  berpengaruh dan kecepatan tidak lewat batas lokomotif.
- **Peta Jelajahi Jabodetabek**: rel, posisi 12 stasiun, garis pantai,
  sungai, dan jalan besar dari data asli OpenStreetMap. Peta bisa digeser
  dan diperbesar, semua stasiunnya berlabel.

## Status

Irisan C sudah jadi: mengemudi POV atas di rel asli dengan throttle,
rem, klakson, dan fisika sederhana, sesudah pilih rute di peta asli
OpenStreetMap di irisan B. Sesudahnya relnya diperbaiki dari cek
langsung: rangkaian mulus di tikungan, double track dan emplasemen
stasiun besar dari data asli, klakson lokomotif ditahan, gambar
emplasemen diperbaiki supaya tiap jalur terpisah terbaca, dan semua
65 gerbong sudah bersprite. Tabel cek semua stasiun dan sambungan ada
di dokumen proyek. Game ini dibangun per irisan dan belum
selesai. Yang belum jadi dan menyusul: sinyal, nilai berhenti, bongkar
muatan, uang dan XP, dan layar Rute Selesai. Rencana
lengkapnya ada di [docs/STRUKTUR-PRD-TASK.md](docs/STRUKTUR-PRD-TASK.md).

## Data peta

Data peta © OpenStreetMap contributors, berlisensi ODbL. Peta dasar
Jabodetabek diambil dari ekstrak Geofabrik Jawa dan semua jalur relnya
lewat Overpass API, disederhanakan, lalu dibundel di
`assets/data/jabodetabek.js` dan `assets/data/rel-detail.js`, jadi game
tidak memuat tile peta dari server
luar. Atribusi OpenStreetMap juga tampil di peta rute, Jelajahi, dan layar
mengemudi.

## Struktur file

```
index.html                  struktur layar saja
assets/css/
  base.css                  dasar dan warna
  layar.css                 gaya tiap layar
  responsif.css             penyesuaian ukuran layar
  random.css                panel Kereta Acak
  rute.css                  layar pilih rute dan peta jaringan
  mengemudi.css             layar dan panel mengemudi
assets/data/
  jabodetabek.js            data peta asli OpenStreetMap Jabodetabek
  rel-detail.js             semua jalur rel asli: double track, emplasemen, depo
  skala.js                  skala dan fisika dunia mengemudi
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
  mengemudi-dunia.js        jalur rel asli dan dunia POV atas
  mengemudi.js              fisika, kamera, dan panel mengemudi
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
