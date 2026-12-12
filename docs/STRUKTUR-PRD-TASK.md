# Rail Nusantara — Struktur, PRD, Task

Sumber: 41 screenshot Streamlined dari Drive Agus, dibaca urut dari awal.
Aturan Agus: gameplay sama seperti Drive, main dari POV atas, tema Indonesia,
stasiun Jabodetabek dulu, lokomotif dan gerbong model Indonesia.
Dokumen ini belum perintah bangun. Bangun per irisan sesudah Agus setuju.

## 1. STRUKTUR

### 1.1 Alur layar, urut seperti screenshot Drive

1. Layar muat. Screenshot 1: Loading game, tahap DATA, GAME, ASSETS.
2. Menu utama. Screenshot 2: latar dunia buram, judul besar di tengah atas,
   dua pilihan bundar Drive dan Explore.
3. Pilih lokomotif. Screenshot 3 sampai 6: tab DMU, STEAM, DIESEL bisa
   digeser panah, langkah Pick an engine aktif, 2nd engine terkunci,
   panel Choose an engine di kanan, kartu lokomotif di bawah, tombol hijau
   Wagons di kanan bawah, filter dan cari di kiri bawah, kontrol meja putar
   dan Stop di tengah bawah, ikon dadu di kiri tombol hijau.
4. Pilih gerbong. Screenshot 7 sampai 21: kategori muatan digeser panah,
   panel Length dan Weight di kiri atas, panel Choose a wagon di kanan,
   Flip dan Remove di tengah bawah, dadu di kiri tombol hijau Route,
   kartu gerbong di bawah.
5. Random train. Screenshot 22: panel kategori muatan, Special wagon,
   Style, tombol Reroll, Done, dan X.
6. Pilih titik awal. Screenshot 23 sampai 28: panel Starting Point di kiri,
   peta jaringan di kanan bisa digeser, tombol Pick a destination mati
   sebelum tujuan dipilih, ringkasan Time, Stops, Pay, XP kosong.
7. Pilih tujuan. Screenshot 29: panel Destination, daftar tujuan dengan
   bayaran, waktu, jumlah berhenti, kunci level, peta menandai titik awal
   dan tujuan, ringkasan Time, Stops, Pay, XP, tombol hijau Start.
8. Mengemudi. Screenshot 30, 31, 35, 36, 39, 40: dunia penuh, panel kontrol
   kanan bawah berisi throttle persen, brake persen, jarum kecepatan km/h,
   ikon lampu, klakson, kamera, dan kontrol lain. Penanda jarak ke target.
9. Peta saat mengemudi. Screenshot 32, 37, 38: peta besar menutup layar,
   garis rute, nama stasiun, Next tujuan berikutnya, zoom tambah kurang,
   tombol pusatkan, cari, dan X.
10. Toko. Screenshot 33: tab Gamepasses, Gulden, Clothing. Ini bagian
    Roblox, bukan inti gameplay.
11. Balik arah lokomotif. Screenshot 34: dialog Reverse the engine,
    pilihan Engine runs backwards dan Engine faces forward, Yes dan No.
    Screenshot 39: penanda Tap to reverse di titik balik.
12. Berhenti dan bongkar. Screenshot 35: penanda angka di stasiun.
    Screenshot 36: tulisan Stopped at nama tempat. Screenshot 40:
    Tap to unload livestock, ketuk untuk bongkar muatan.
13. Rute selesai. Screenshot 41: panel Route Completed berisi Stops
    Completed, Stopping Accuracy, Signal Bonus, Total uang dan XP,
    pertanyaan lanjut mengemudi, tombol Continue dan Leave.

### 1.2 Layout global semua layar

- Kiri atas: tombol hitam bundar menu, pesan, toko, dan panah kembali.
  Di Rail Nusantara cukup menu dan kembali, tanpa ikon Roblox.
- Kanan atas: pil hitam Level dan uang. Saat mengemudi pil melebar
  menampilkan XP sekarang dari XP naik level.
- Baris kedua: langkah atau tab kategori di tengah dengan panah kiri
  kanan, tab aktif putih, tab lain gelap tembus pandang.
- Panel kanan: mulai di bawah pil Level, berhenti sekitar 72 persen
  tinggi layar, tidak menutup tombol hijau dan kartu.
- Baris kontrol bawah: filter dan cari di kiri, kontrol tengah,
  dadu, lalu tombol hijau besar di kanan sekitar 73 sampai 83 persen
  tinggi layar, selalu kelihatan dan bisa ditekan.
- Kartu pilihan: paling bawah sekitar 84 sampai 98 persen tinggi layar,
  berderet ke kanan, kartu berikutnya mengintip di tepi, bisa ditarik
  geser. Kartu berisi nama, kecepatan atau berat, bintang favorit,
  harga dan kunci level bila belum punya.
- Panel gelap tembus pandang, sudut membulat, tulisan putih.
  Tombol lanjut selalu hijau. Kartu putih tulisan hitam.

### 1.3 Struktur file kode

Sudah terpecah dan dipertahankan, tidak balik satu file:

- index.html: struktur saja.
- assets/css/: dasar, layar, responsif.
- assets/js/: util, data kereta, keadaan, gambar kereta, sprite kereta,
  pemandangan, peta Jabodetabek, depo, stasiun, kanvas, antarmuka,
  kejadian. Irisan baru menambah file per tanggung jawab, contoh
  rute.js, mengemudi.js, random.js, simpan.js.
- assets/sprite/: PNG sprite lokomotif dan gerbong Indonesia.
- data terpisah dari kode gambar: lokomotif, gerbong, kategori,
  stasiun, jaringan rel, rute.

### 1.4 Data inti

- Lokomotif: id, nama model, tab Uap Diesel DMU, sprite, kecepatan maks,
  daya tarik ton, gerbong maks, panjang meter, harga, level kunci,
  favorit, punya atau belum.
- Gerbong: id, nama, kategori muatan, sprite, berat ton, panjang meter,
  kapasitas penumpang atau muatan, harga, level kunci, favorit.
- Kategori muatan dari Drive: Hasil tani, Bahan kimia, Bahan bangunan,
  Barang umum, Ternak, Tambang, Penumpang, Bubuk, Dingin, Kendaraan,
  Kayu, Khusus.
- Rangkaian: lokomotif terpilih, daftar gerbong urut, arah hadap tiap
  gerbong, total panjang, total berat, batas panjang dan berat.
- Stasiun: id, nama asli Jabodetabek, posisi peta, posisi dunia,
  peron, titik berhenti, jenis layanan penumpang atau barang.
- Jaringan: stasiun dan sambungan rel antarstasiun, jarak, waktu tempuh.
- Rute: titik awal, tujuan, daftar berhenti, waktu, bayaran, XP.
- Pemain: level, XP, uang Rupiah, lokomotif dan gerbong yang dimiliki,
  favorit, pengaturan.
- Perjalanan: posisi kereta di rel, kecepatan, throttle, brake,
  sinyal berikut, berhenti berikut, jarak ke target, nilai berhenti,
  nilai sinyal.

### 1.5 Yang sudah jadi sekarang

- Menu Mengemudi dan Jelajahi.
- Pilih lokomotif tab Uap Diesel DMU, sprite Indonesia CC 201, CC 203,
  CC 206, CC 300, D 52, KRL JR 205.
- Pilih gerbong per kategori, sprite K1, K3, restorasi, pembangkit,
  bagasi, tangki BBM, batubara, kontainer.
- Layout samain Drive, panel kanan tidak kepotong, kartu bisa digeser.
- Peta Jelajahi Jabodetabek 12 stasiun asli.
- File kode sudah terpecah.

### 1.6 Yang belum jadi

- Panel Random train kayak Drive. Dadu sekarang masih asal campur.
- Pilih titik awal dan tujuan, ringkasan rute, tombol Start.
- Mengemudi POV atas, throttle, brake, kecepatan, sinyal.
- Peta saat mengemudi, Next berhenti berikut.
- Berhenti dinilai, bongkar muatan, balik arah.
- Rute selesai, uang, XP, naik level.
- Simpan kemajuan, beli lokomotif dan gerbong, kunci level.
- Jelajahi bebas. Kereta kedua.

## 2. PRD

### 2.1 Tujuan

Pemain menyusun rangkaian kereta Indonesia, memilih rute antarstasiun
Jabodetabek, mengemudi dari POV atas, berhenti tepat di tiap pemberhentian,
menjaga sinyal, lalu menerima uang dan XP untuk membuka lokomotif dan
gerbong berikutnya.

### 2.2 Aturan main

1. Menu: Mengemudi masuk alur rute. Jelajahi membuka peta bebas.
2. Pilih lokomotif dari tab Uap, Diesel, DMU. Kartu menunjukkan nama,
   kecepatan, daya tarik atau batas gerbong, bintang favorit, harga dan
   kunci level bila belum punya. Lokomotif terpilih tampil besar di depo
   meja putar, bisa diputar dan di-Stop. Tombol Gerbong aktif sesudah
   lokomotif dipilih.
3. DMU dan KRL adalah unit tetap: tidak pakai layar gerbong bebas,
   langsung ke rute. Di Drive, tab DMU tombolnya langsung Route dan
   panelnya Choose a unit, ada Length dan Units. Screenshot 5.
4. Pilih gerbong per kategori muatan. Tambah dan lepas gerbong, Flip
   membalik gerbong terpilih, panah memilih gerbong di rangkaian.
   Total panjang dan berat tidak boleh lewat batas. Kartu yang bikin
   rangkaian terlalu berat ditandai Train too heavy dan tidak bisa
   ditambah. Screenshot 22.
5. Random train: tekan dadu, panel muncul. Pemain memilih satu kategori
   muatan, contoh Penumpang berarti isinya gerbong penumpang saja.
   Pilihan Add a special wagon menyelipkan satu gerbong khusus.
   Style: Matching model sama, Mixed model campur satu kategori,
   Material bahan sama, Blocks gerbong sejenis berblok, Matching livery
   corak sama. Reroll mengacak ulang rangkaian utuh dalam batas panjang
   dan berat. Done menutup panel dan rangkaian dipakai.
6. Pilih titik awal dari daftar atau peta. Daftar menunjukkan bayaran,
   waktu. Peta bisa digeser dan diperbesar.
7. Pilih tujuan. Tiap tujuan menunjukkan bayaran, waktu, jumlah
   berhenti, kunci level. Ringkasan rute menampilkan Time, Stops, Pay,
   XP sebelum Start. Tombol Start hijau aktif sesudah tujuan dipilih.
8. Mengemudi POV atas mengikuti kereta dekat, bukan peta seluruh rute
   kecil. Throttle dan brake persen digeser, kecepatan km/h jarum dan
   angka, kereta meluncur saat throttle nol, rem memperlambat sampai
   berhenti. Sinyal di sepanjang rel harus dipatuhi untuk Signal Bonus.
9. Penanda target menunjukkan jarak meter ke berhenti berikut dan nama
   tempatnya. Peta saat mengemudi menunjukkan garis rute, posisi kereta,
   Next berhenti berikut.
10. Berhenti di zona peron atau titik bongkar. Ketepatan berhenti
    dinilai persen. Sesudah berhenti tepat, ketuk untuk bongkar muatan
    atau naik turun penumpang, lalu lanjut ke berhenti berikut.
11. Bila arah lokomotif perlu dibalik, penanda Tap to reverse muncul,
    dialog menanyakan lokomotif jalan mundur atau menghadap depan.
12. Rute selesai sesudah semua berhenti tuntas. Panel menunjukkan
    Stops Completed, Stopping Accuracy, Signal Bonus, Total uang dan
    XP. Continue lanjut memilih rute baru dengan rangkaian sama.
    Leave kembali ke menu.
13. Uang dan XP masuk ke pil kanan atas. XP cukup membuat level naik
    dan membuka lokomotif, gerbong, dan tujuan berkunci level.
14. Kemajuan tersimpan di perangkat: level, XP, uang, kepemilikan,
    favorit. Tanpa akun, tanpa server dulu.

### 2.3 Di luar lingkup awal

- Gamepass, toko uang asli, pakaian. Screenshot 33 tidak ditiru.
- Multiplayer, kereta pemain lain.
- Bangun rel bebas.
- Kereta kedua otomatis. Langkah 2nd engine tetap terkunci dulu.
- Wilayah di luar Jabodetabek.

### 2.4 Kriteria berhasil

- Alur utuh bisa dimainkan dari menu sampai Route Completed tanpa macet.
- Random Penumpang tidak pernah berisi tangki atau gerbong barang.
- Rangkaian tidak pernah lewat batas panjang dan berat.
- Tombol hijau selalu kelihatan di layar Agus dan HP miring tegak.
- Berhenti tepat dinilai lebih tinggi dari berhenti meleset.
- Uang, XP, level berubah sesudah rute selesai dan tetap sesudah muat ulang.
- Agus cek langsung tiap irisan, kata Agus yang menentukan.

## 3. TASK

Dikerjakan per irisan, satu irisan dites dan dicek Agus sebelum lanjut.

### Irisan A. Random train kayak Drive

1. Panel Random train dari tombol dadu layar gerbong: kategori muatan,
   Add a special wagon, Style Matching Mixed Material Blocks Matching
   livery, Reroll, Done, X.
2. Reroll menyusun rangkaian utuh satu kategori dalam batas panjang
   dan berat lokomotif terpilih.
3. Tes: kategori Penumpang hasilnya gerbong penumpang saja, Reroll
   berkali-kali tidak campur barang, Done rangkaian tetap, X batal.

### Irisan B. Pilih rute

1. Layar titik awal: daftar stasiun Jabodetabek, peta jaringan bisa
   digeser, ringkasan kosong, tombol Pilih tujuan mati dulu.
2. Layar tujuan: daftar tujuan bayaran waktu berhenti kunci level,
   peta menandai awal dan tujuan, ringkasan Time Stops Pay XP,
   tombol Start.
3. Data jaringan rel Jabodetabek dan hitung rute antarstasiun.
4. Tes: Jakarta Kota ke Bogor ringkasannya masuk akal, Start aktif
   hanya sesudah tujuan dipilih, kembali tidak menghilangkan rangkaian.

### Irisan C. Mengemudi POV atas

1. Dunia POV atas mengikuti kereta: rel, stasiun, sawah, sungai,
   bangunan Indonesia, sprite rangkaian utuh lokomotif di depan.
2. Panel kontrol throttle brake persen, jarum dan angka km/h,
   lampu dan klakson.
3. Fisika sederhana: throttle menambah kecepatan, meluncur, brake
   memperlambat, batas kecepatan lokomotif, berat rangkaian berpengaruh.
4. Tes: kereta jalan mengikuti rel tanpa keluar jalur, berhenti penuh
   dengan brake 100 persen, kecepatan tidak lewat batas lokomotif.

### Irisan D. Sinyal, berhenti, bongkar

1. Sinyal di rel, penanda jarak dan nama berhenti berikut.
2. Zona berhenti peron, nilai ketepatan persen, tulisan Berhenti di.
3. Ketuk bongkar muatan atau naik turun penumpang per berhenti.
4. Balik arah lokomotif bila rute membutuhkannya.
5. Tes: berhenti tepat nilai tinggi, meleset nilai turun, semua
   berhenti tuntas membuka Route Completed.

### Irisan E. Hasil, uang, XP, simpan

1. Panel Route Completed persis susunan Drive: Stops Completed,
   Stopping Accuracy, Signal Bonus, Total, Continue, Leave.
2. Uang Rupiah dan XP masuk, level naik, tersimpan di perangkat.
3. Beli lokomotif dan gerbong, kunci level di kartu dan tujuan.
4. Tes: selesai rute, muat ulang halaman, uang XP level tetap.

### Irisan F. Peta mengemudi dan Jelajahi

1. Peta besar saat mengemudi: garis rute, posisi, Next, zoom, pusatkan.
2. Jelajahi bebas di peta Jabodetabek.
3. Tes: peta mengikuti posisi kereta, Next berubah sesudah berhenti.

### Irisan G. Poles akhir

1. Layar muat DATA GAME ASSETS.
2. Suara kereta, klakson, rem.
3. Tes penuh HP miring tegak dan layar Agus, perbaiki yang Agus temukan.
