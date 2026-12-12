# Rail Nusantara

Main langsung di sini: https://agusdwijayanto.github.io/rail-nusantara/

Game kereta Indonesia dari POV atas. Susun rangkaian lokomotif dan gerbong
model Indonesia, lalu jelajahi peta Jabodetabek dari Jakarta Kota sampai
Bogor. Dibuat dengan HTML, CSS, dan JavaScript biasa, tanpa server dan
tanpa akun.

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
- **Peta Jelajahi Jabodetabek**: 12 stasiun dengan posisi kira-kira,
  geser peta untuk menjelajah.

## Status

Game ini dibangun per irisan dan belum selesai. Yang belum jadi dan
menyusul: pilih rute (titik awal dan tujuan), mengemudi dengan throttle
dan rem, sinyal, nilai berhenti, bongkar muatan, dan layar Route
Completed. Rencana lengkapnya ada di
[docs/STRUKTUR-PRD-TASK.md](docs/STRUKTUR-PRD-TASK.md).

## Struktur file

```
index.html                  struktur layar saja
assets/css/
  base.css                  dasar dan warna
  layar.css                 gaya tiap layar
  responsif.css             penyesuaian ukuran layar
  random.css                panel Kereta Acak
assets/js/
  util.js                   alat bantu kecil
  data-kereta.js            data lokomotif, gerbong, kategori
  keadaan.js                keadaan game
  sprite-kereta.js          muat dan gambar sprite
  gambar-kereta.js          gambar kereta di kanvas
  pemandangan.js            pemandangan tropis
  peta-jabodetabek.js       peta Jelajahi
  depo.js                   layar depo lokomotif
  stasiun.js                layar stasiun dan rangkaian
  kanvas.js                 pengelolaan kanvas
  antarmuka.js              panel, kartu, tab
  random.js                 panel Kereta Acak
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
