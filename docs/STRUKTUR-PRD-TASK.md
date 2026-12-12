# Rail Nusantara — Struktur, PRD, Task

Diperbarui 13 Desember 2026 atas arahan Agus: peta memakai map asli,
irisan C mengemudi POV atas di rel asli selesai.

Sumber gameplay: 41 screenshot Streamlined dari Drive Agus, dibaca urut.
Aturan Agus: gameplay sama seperti Drive, main dari POV atas, tema Indonesia,
stasiun Jabodetabek dulu lalu meluas ke seluruh Jawa sebelum pulau lain,
lokomotif dan gerbong model Indonesia,
peta memakai data asli, bukan gambar kira-kira.
Bangun per irisan sesudah Agus setuju. Tiap irisan dites, Agus cek langsung,
lalu di-push ke GitHub supaya link live ikut baru.
Kalau butuh gambar atau sprite baru, minta Agus buatkan di Gemini dengan
prompt dari Muse, seperti lembar lokomotif dan gerbong sebelumnya.

Repo publik: https://github.com/agusdwijayanto/rail-nusantara
Main langsung: https://agusdwijayanto.github.io/rail-nusantara/

## 1. STRUKTUR

### 1.1 Alur layar, urut seperti screenshot Drive

1. Layar muat. Screenshot 1: Loading game, tahap DATA, GAME, ASSETS.
2. Menu utama. Screenshot 2: latar dunia buram, judul besar tengah atas,
   dua pilihan bundar Mengemudi dan Jelajahi.
3. Pilih lokomotif. Screenshot 3 sampai 6: tab Uap, Diesel, DMU digeser
   panah, langkah Pilih lokomotif aktif, Lokomotif kedua terkunci, panel
   kanan, kartu lokomotif bawah, tombol hijau Gerbong, filter, cari,
   meja putar dan Stop, dadu lokomotif acak.
4. Pilih gerbong. Screenshot 7 sampai 21: 13 kategori muatan digeser
   panah, panel Panjang dan Berat kiri atas, panel kanan, Balik, Lepas,
   dadu Kereta Acak, tombol hijau Rute, kartu gerbong bawah.
5. Kereta Acak. Screenshot 22: panel kategori, gerbong khusus, gaya,
   Acak Lagi, Done, X. Sudah jadi.
6. Pilih titik awal. Screenshot 23 sampai 28: panel Titik Awal kiri,
   peta asli Jabodetabek kanan bisa digeser dan diperbesar, ringkasan
   Waktu, Berhenti, Bayaran, XP, tombol Pilih Tujuan mati sebelum
   titik awal dipilih.
7. Pilih tujuan. Screenshot 29: panel Tujuan, daftar tujuan bayaran
   waktu berhenti kunci level, peta asli menandai awal dan tujuan,
   garis rute menyala mengikuti rel asli, ringkasan terisi, tombol
   hijau Mulai.
8. Mengemudi. Screenshot 30, 31, 35, 36, 39, 40: dunia POV atas
   mengikuti kereta di atas jalur rel asli yang diskalakan, panel
   kontrol kanan bawah throttle persen, brake persen, jarum km/h,
   lampu, klakson. Penanda jarak ke target.
9. Peta saat mengemudi. Screenshot 32, 37, 38: peta asli besar menutup
   layar, garis rute, posisi kereta, Next berhenti berikut, zoom,
   pusatkan, cari, X.
10. Jelajahi. Dari menu: peta asli Jabodetabek bebas digeser dan
    diperbesar, semua stasiun berlabel, ketuk stasiun menampilkan
    namanya. Tanpa rangkaian, tanpa rute, tanpa nilai.
11. Balik arah lokomotif. Screenshot 34 dan 39: penanda ketuk untuk
    balik, dialog lokomotif jalan mundur atau menghadap depan.
12. Berhenti dan bongkar. Screenshot 35, 36, 40: penanda di stasiun,
    tulisan Berhenti di, ketuk bongkar muatan atau naik turun penumpang.
13. Rute selesai. Screenshot 41: Stops Completed, Stopping Accuracy,
    Signal Bonus, Total uang dan XP, Continue, Leave.

Toko gamepass screenshot 33 tidak ditiru, itu bagian Roblox.

### 1.2 Peta asli

- Sumber data: OpenStreetMap, diambil dari ekstrak Geofabrik Jawa,
  dipotong wilayah Jabodetabek. Overpass API publik memblokir IP Muse,
  jadi tidak dipakai.
- Yang diambil: garis rel kereta asli, posisi stasiun asli, dan lapisan
  pendukung seperlunya seperti garis pantai, sungai, danau, dan jalan
  besar supaya peta terbaca sebagai Jabodetabek beneran.
- Data disederhanakan dan dibundel jadi file data sendiri di game.
  Game tetap jalan tanpa internet, tidak memuat tile dari server luar.
- Atribusi OpenStreetMap contributors tampil kecil di tiap peta.
  Lisensi data ODbL, atribusi wajib, tidak boleh dihapus.
- Satu data peta dipakai bersama oleh layar Titik Awal, Tujuan,
  Jelajahi, peta saat mengemudi, dan jalur dunia mengemudi. Tidak ada
  peta gambar kira-kira yang terpisah-pisah.
- Posisi 12 stasiun utama adalah titik aslinya: Jakarta Kota, Gambir,
  Manggarai, Tanah Abang, Duri, Jatinegara, Bekasi, Cikarang, Depok,
  Bogor, Tangerang, Serpong.
- Jarak antarstasiun dihitung dari panjang rel aslinya, bukan garis
  lurus. Waktu, bayaran, dan XP diturunkan dari jarak itu.
- Dunia mengemudi mengikuti bentuk rel asli yang diskalakan supaya
  perjalanan terasa pas dimainkan, tidak selama perjalanan aslinya.
  Skalanya dikunci di irisan C dan dicatat di assets/data/skala.js:
  1 km rel asli = 90 meter dunia game, sekitar 1 : 11,1. Jakarta
  Kota ke Bogor 55,0 km asli jadi 4.938 meter game, CC 201 dengan
  2 gerbong kecepatan penuh 90 km/h sampai dalam 3 menit 28 detik
  hasil tes. Keretanya sendiri tidak dipadatkan, lokomotif dan
  gerbong digambar sepanjang meter aslinya.
- Kalau data asli gagal diambil, dilaporkan apa adanya ke Agus.
  Tidak diam-diam balik ke gambar kira-kira.

### 1.3 Layout global semua layar

- Kiri atas: tombol hitam bundar menu dan panah kembali.
- Kanan atas: pil hitam Level dan uang. Saat mengemudi pil melebar
  menampilkan XP sekarang dari XP naik level.
- Baris kedua: langkah atau tab kategori tengah dengan panah kiri
  kanan, tab aktif putih, tab lain gelap tembus pandang.
- Panel kanan berhenti sekitar 72 persen tinggi layar, tidak menutup
  tombol hijau dan kartu.
- Baris kontrol bawah: filter dan cari kiri, kontrol tengah, dadu,
  tombol hijau besar kanan sekitar 73 sampai 83 persen tinggi layar,
  selalu kelihatan dan bisa ditekan.
- Kartu pilihan paling bawah sekitar 84 sampai 98 persen tinggi layar,
  berderet ke kanan, kartu berikutnya mengintip, bisa ditarik geser.
- Layar rute: panel daftar kiri, peta asli kanan, ringkasan dan tombol
  lanjut di bawah peta, sama seperti screenshot Drive 23 sampai 29.
- Panel gelap tembus pandang sudut membulat tulisan putih, tombol
  lanjut hijau, kartu putih tulisan hitam.

### 1.4 Struktur file kode

Terpecah per tanggung jawab, tidak balik satu file:

- index.html: struktur saja.
- assets/css/: dasar, layar, responsif, random, rute, mengemudi.
- assets/js/: util, data kereta, keadaan, gambar kereta, sprite kereta,
  pemandangan, peta, depo, stasiun, kanvas, antarmuka, kejadian,
  random, rute, mengemudi-dunia, mengemudi, simpan. Satu file satu
  tanggung jawab.
- assets/sprite/: PNG sprite lokomotif dan gerbong Indonesia.
- assets/data/: data peta asli Jabodetabek hasil sederhanakan,
  jaringan rel dan stasiun, dan skala dunia mengemudi. Data pisah
  dari kode.
- docs/STRUKTUR-PRD-TASK.md: dokumen ini ikut di repo.
- README.md: link live biasa di atas, cara main, status, struktur,
  cara jalanin lokal, atribusi OpenStreetMap.

### 1.5 Data inti

- Lokomotif: id, nama model, tab, sprite, kecepatan maks, daya tarik,
  gerbong maks, panjang, harga, level kunci, favorit, kepemilikan.
- Gerbong: id, nama, kategori, sprite, berat, panjang, kapasitas,
  harga, level kunci, favorit, jenis bodi dan warna buat gaya acak.
- Kategori 13: Hasil tani, Bahan kimia, Bahan bangunan, Barang umum,
  Ternak, Tambang, Penumpang, Bubuk, Dingin, Kendaraan, Kayu, Khusus,
  Bahan bakar.
- Rangkaian: lokomotif, daftar gerbong urut dan arah hadapnya, total
  panjang dan berat, batasnya.
- Stasiun: id, nama asli, koordinat asli, titik di peta, peron, titik
  berhenti, layanan penumpang atau barang, level kunci tujuan.
- Jaringan: garis rel asli tersederhanakan, sambungan antarstasiun,
  jarak rel asli km, waktu tempuh permainan.
- Rute: titik awal, tujuan, jalur rel yang dilewati, daftar berhenti,
  jarak, waktu, bayaran, XP.
- Pemain: level, XP, uang Rupiah, kepemilikan, favorit, pengaturan.
- Perjalanan: posisi di jalur rel, kecepatan, throttle, brake, sinyal
  berikut, berhenti berikut, jarak target, nilai berhenti dan sinyal.

### 1.6 Yang sudah jadi

- Menu Mengemudi dan Jelajahi.
- Pilih lokomotif sprite Indonesia: D 52, CC 201, CC 203, CC 206,
  CC 300, KRL JR 205.
- Pilih gerbong 13 kategori, sprite Indonesia termasuk Bahan kimia,
  Bahan bangunan, Bubuk dari lembar Gemini Agus.
- Panel Kereta Acak kayak Drive, kategori tidak campur.
- Layout samain Drive, panel tidak kepotong, kartu bisa digeser.
- File terpecah, repo publik dan GitHub Pages live, README ada link.
- Pilih rute Titik Awal dan Tujuan di peta asli OpenStreetMap,
  garis rute mengikuti rel asli, ringkasan waktu berhenti bayaran
  XP, Jelajahi peta asli yang sama (irisan B).
- Tiap kategori gerbong isinya 5, kartu bawah bisa diseret mouse
  di PC dan usap jari di HP.
- Mengemudi POV atas di rel asli (irisan C): kamera mengikuti
  kereta dari atas, skala 1 km asli = 90 m game, stasiun berpapan
  nama di titik relnya, sawah sungai jalan rumah atap merah dan
  pohon di sekitar rel, sprite rangkaian utuh mengikuti lengkung.
  Panel throttle dan brake persen bisa diseret mouse dan jari,
  jarum dan angka km/h, lampu, klakson bunyi, jeda, keluar ke rute
  dengan rangkaian utuh. Keyboard PC: W S atau panah atas bawah
  throttle, spasi rem penuh, H klakson. Fisika: tarik, meluncur,
  rem sampai berhenti penuh, batas kecepatan lokomotif, berat
  rangkaian berpengaruh. Berhenti di stasiun terdeteksi sederhana,
  sampai tujuan tampil panel sederhana tanpa uang dan XP dulu.

### 1.7 Yang belum jadi

- Sinyal, nilai berhenti, bongkar, balik arah (irisan D).
- Rute selesai, uang, XP, naik level, simpan, beli, kunci level.
- Peta saat mengemudi. Jelajahi bebas peta asli.
- Kereta kedua, perluasan peta seluruh Jawa, pulau lain sesudahnya.

## 2. PRD

### 2.1 Tujuan

Pemain menyusun rangkaian kereta Indonesia, memilih rute antarstasiun
asli Jabodetabek di peta asli, mengemudi dari POV atas mengikuti rel
aslinya, berhenti tepat di tiap pemberhentian, menjaga sinyal, lalu
menerima uang dan XP untuk membuka lokomotif dan gerbong berikutnya.

### 2.2 Aturan main

1. Menu: Mengemudi masuk alur rute. Jelajahi membuka peta asli bebas.
2. Pilih lokomotif dari tab Uap, Diesel, DMU. Kartu nama, kecepatan,
   daya tarik, favorit, harga dan kunci level. Pratinjau besar di depo
   meja putar bisa diputar dan di-Stop.
3. DMU dan KRL unit tetap: langsung Rute, tidak pakai gerbong bebas.
4. Pilih gerbong per kategori. Tambah, lepas, balik. Total panjang dan
   berat tidak lewat batas. Yang bikin terlalu berat ditandai dan
   tidak bisa ditambah.
5. Kereta Acak: kategori dipilih dulu, Penumpang isinya gerbong
   penumpang saja. Gerbong khusus satu bila dinyalakan. Gaya Seragam,
   Campur, Bahan sama, Berblok, Corak sama. Acak Lagi menyusun ulang
   dalam batas. Done memakai, X membatalkan.
6. Titik awal dipilih dari daftar atau ketuk stasiun di peta asli.
   Daftar menunjukkan perkiraan bayaran dan waktu. Peta digeser dan
   diperbesar, atribusi OpenStreetMap kelihatan.
7. Tujuan dipilih dari daftar atau peta. Tiap tujuan bayaran, waktu,
   jumlah berhenti, kunci level. Garis rute menyala mengikuti rel
   asli dari awal ke tujuan. Ringkasan Waktu, Berhenti, Bayaran, XP
   tampil sebelum Mulai. Mulai aktif hanya untuk tujuan tidak terkunci.
8. Jarak rute dari panjang rel asli. Contoh Jakarta Kota ke Bogor
   lewat Manggarai dan Depok, lebih jauh, lebih lama, berhenti lebih
   banyak, bayaran lebih besar dari Jakarta Kota ke Manggarai.
9. Mengemudi POV atas mengikuti kereta dekat di jalur rel asli yang
   diskalakan. Throttle dan brake persen, kecepatan km/h, meluncur,
   rem sampai berhenti. Sinyal dipatuhi untuk Signal Bonus.
10. Penanda target jarak meter dan nama berhenti berikut. Peta saat
    mengemudi peta asli yang sama: garis rute, posisi kereta, Next.
11. Berhenti di zona peron atau titik bongkar, ketepatan dinilai
    persen, ketuk bongkar atau naik turun penumpang, lanjut berikutnya.
12. Balik arah bila rute membutuhkan: penanda ketuk untuk balik,
    dialog jalan mundur atau menghadap depan.
13. Rute selesai: Stops Completed, Stopping Accuracy, Signal Bonus,
    Total uang dan XP, Continue rute baru rangkaian sama, Leave menu.
14. Uang dan XP masuk pil kanan atas, level naik membuka lokomotif,
    gerbong, tujuan. Kemajuan tersimpan di perangkat, tanpa akun.
15. Jelajahi: peta asli bebas, geser dan perbesar, ketuk stasiun
    menampilkan nama, tidak mengubah rangkaian atau kemajuan.

### 2.3 Di luar lingkup awal

- Gamepass, toko uang asli, pakaian.
- Multiplayer, kereta pemain lain, bangun rel bebas.
- Kereta kedua otomatis, tetap terkunci dulu.
- Wilayah di luar Jawa dulu. Perluasan sesudah Jabodetabek adalah
  seluruh Jawa, baru pulau lain sesudah Jawa beres.
- Tile peta dari server luar.

### 2.4 Kriteria berhasil

- Alur utuh menu sampai Rute Selesai tanpa macet.
- Peta terbaca sebagai Jabodetabek asli: Bogor di selatan, Bekasi dan
  Cikarang di timur, Tangerang dan Serpong di barat, Jakarta Kota di
  utara dekat laut, relnya berbentuk seperti aslinya.
- Garis rute mengikuti rel asli, jarak dan ringkasan masuk akal.
- Random Penumpang tidak pernah campur barang, rangkaian tidak lewat
  batas, tombol hijau selalu kelihatan di layar Agus dan HP.
- Berhenti tepat dinilai lebih tinggi dari meleset, uang XP level
  berubah dan tetap sesudah muat ulang.
- Tiap irisan dites, Agus cek langsung, lalu push dan link live
  diverifikasi 200. Kata Agus yang menentukan.

## 3. TASK

Per irisan, dites, Agus cek, push, baru lanjut.

### Irisan A. Kereta Acak dan kategori lengkap. SELESAI

Panel Kereta Acak kayak Drive, 13 kategori termasuk Bahan kimia,
Bahan bangunan, Bubuk bersprite Gemini Agus, repo publik dan Pages live.

### Irisan B. Pilih rute dengan peta asli. SELESAI

1. Ambil data OpenStreetMap Jabodetabek dari ekstrak Geofabrik Jawa:
   rel asli, stasiun asli, pantai sungai jalan besar seperlunya.
   Sederhanakan, bundel file data sendiri, atribusi tampil di peta.
2. Layar Titik Awal: daftar stasiun, peta asli geser dan perbesar,
   ringkasan kosong, tombol Pilih Tujuan mati dulu.
3. Layar Tujuan: daftar tujuan bayaran waktu berhenti kunci level,
   garis rute menyala mengikuti rel asli, ringkasan terisi, Mulai.
4. Hitung rute dari jaringan rel asli: jarak, berhenti, waktu,
   bayaran, XP. KRL langsung Rute tanpa gerbong.
5. Jelajahi diganti peta asli yang sama.
6. Tes: Jakarta Kota ke Bogor lewat Manggarai Depok, ringkasan dicatat,
   tujuan terkunci tidak bisa dipilih, kembali rangkaian utuh,
   peta digeser, atribusi kelihatan. Push, link live 200.

### Irisan C. Mengemudi POV atas di rel asli. SELESAI

1. Dunia POV atas mengikuti kereta: jalur rel asli diskalakan
   1 km asli = 90 m game (assets/data/skala.js), stasiun di titik
   aslinya dengan peron dan papan nama, sungai jalan dan pantai
   data asli yang sama, sawah kebun rumah atap merah dan pohon
   hiasan yang tidak menimpa rel, sungai, atau jalan. Sprite
   rangkaian utuh lokomotif di depan mengikuti lengkung, KRL
   JR 205 tanpa gerbong juga jalan. Tombol Mulai langsung masuk
   layar mengemudi, panel perjalanan siap lama dihapus.
2. Panel throttle brake persen bisa diseret mouse dan jari, jarum
   dan angka km/h, lampu, klakson dua nada bunyi, penanda stasiun
   berikut dan jaraknya, jeda, keluar ke rute rangkaian utuh.
   Keyboard: W S atau panah atas bawah throttle, spasi rem penuh,
   H klakson, petunjuk tombol kecil tampil.
3. Fisika sederhana: throttle, meluncur, brake sampai berhenti
   penuh, batas kecepatan lokomotif tidak lewat, berat rangkaian
   berpengaruh. Berhenti penuh di dekat stasiun menampilkan
   namanya, sampai tujuan panel sederhana tanpa uang dan XP.
   Nilai ketepatan, sinyal, bongkar, Rute Selesai tetap irisan
   D dan E.
4. Tes Playwright 1220x586 dan HP miring 844x390 lolos semua:
   CC 201 + 2 gerbong Jakarta Kota ke Bogor, throttle diseret
   kecepatan naik dari 0, lepas throttle meluncur turun, brake
   sampai 0, kecepatan tertinggi teramati 90 km/h pas batas
   CC 201, kecepatan penuh sampai Bogor 3 menit 28 detik,
   klakson kepicu dan bunyi, berhenti di Gambir terdeteksi,
   rangkaian berat lebih lambat naik dan lebih lama berhenti,
   keluar rangkaian utuh, KRL JR 205 langsung rute lalu mengemudi
   batas 100 km/h. Regresi menu, lokomotif, 13 kategori isi 5
   seret mouse, Kereta Acak, rute, Jelajahi tetap jalan. Rute lain
   dan arah balik juga dites sampai. Push dikerjakan Muse.

### Irisan D. Sinyal, berhenti, bongkar

1. Sinyal di rel, penanda jarak dan nama berhenti berikut.
2. Zona berhenti, nilai ketepatan, tulisan Berhenti di.
3. Ketuk bongkar atau naik turun penumpang, balik arah lokomotif.
4. Tes: tepat nilai tinggi, meleset turun, semua berhenti membuka
   Rute Selesai. Push, link live 200.

### Irisan E. Hasil, uang, XP, simpan

1. Panel Rute Selesai susunan Drive, Continue dan Leave.
2. Uang Rupiah, XP, level naik, tersimpan di perangkat.
3. Beli lokomotif dan gerbong, kunci level kartu dan tujuan.
4. Tes: selesai rute, muat ulang, uang XP level tetap. Push.

### Irisan F. Peta mengemudi dan Jelajahi bebas

1. Peta asli besar saat mengemudi: garis rute, posisi, Next, zoom,
   pusatkan, cari stasiun.
2. Jelajahi bebas: ketuk stasiun nama tampil, cari stasiun.
3. Tes: peta mengikuti kereta, Next berubah sesudah berhenti. Push.

### Irisan G. Poles akhir

1. Layar muat DATA GAME ASSETS, suara kereta klakson rem.
2. Tes penuh HP miring tegak dan layar Agus, perbaiki temuan Agus.
3. Push terakhir, README status diperbarui, link live diverifikasi.
