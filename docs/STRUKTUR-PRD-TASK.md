# Rail Nusantara — Struktur, PRD, Task

Diperbarui 13 Desember 2026 atas arahan Agus: peta memakai map asli,
irisan C mengemudi POV atas di rel asli selesai, lalu diperbaiki
atas cek langsung Agus: rangkaian mulus di tikungan, double track
dan rel emplasemen stasiun besar dari data asli, klakson lokomotif
ditahan. Cek berikutnya: gambar emplasemen diperbaiki supaya tiap
jalur terpisah terbaca, dan 23 sprite gerbong terakhir terpasang,
semua 65 gerbong sekarang bersprite. Cek Agus berikutnya: rel masih
kurang bersih dibanding rel satu jalur yang awal, jadi gaya gambar
rel dibersihkan tanpa mengurangi jalur, dan multiplayer dicatat
sebagai arah update nanti dengan double track sebagai fondasinya.
Irisan D selesai di Space 13 Desember 2026, lalu dibersihkan
atas cek main Agus di hari yang sama, tetap menunggu Agus cek
langsung sebelum push: sinyal per blok, garis kuning titik pas
tanpa pita hijau, tombol pintu di atas panel kontrol yang cuma
nongol hijau kalau sudah berhenti siap di stasiun (pil gelap
mendekat dihapus atas kata Agus), layar mengemudi bersih dari
petunjuk tombol legenda dan atribusi (petunjuk dan legenda di
Panduan menu utama, atribusi OpenStreetMap ODbL di Kredit menu
utama, kecil di peta rute dan Jelajahi),
pintu E cukup sekali dengan bar hitung mundur pola Drive, bar
habis pintu tutup sendiri dan kereta langsung bisa jalan, gas
terkunci selama bar, keyboard L lampu lokomotif, balik arah
lokomotif, zoom POV atas
mengemudi, skala dinaikkan 1 km = 150 meter supaya
antarstasiun berjarak dan semua 49 stasiun kecil asli muat,
dan perbaikan frame emplasemen padat Manggarai Jatinegara.
Task D disetujui Agus dan sudah di-push live. Irisan E
dikerjakan barengan tambah kereta Indonesia di Space
13 Desember 2026, belum push dan repo belum disinkronkan,
menunggu Agus cek bersih: delapan kereta paket dari lembar
Gemini Agus (KRL seri 7000 dan 8500, CLI-125, LRT Jabodebek,
LRT Jakarta, MRT Jakarta Ratangga, Whoosh KCIC400AF, KA
Bandara Soetta), panel Rute Selesai, uang XP level tersimpan
di perangkat, beli lokomotif dan gerbong, kunci level kartu
dan tujuan, double heading, dan
saklar Mode Bebas keputusan Agus. Sesudahnya Agus minta Mode
Developer di menu utama seperti Panduan dan Kredit, di Space
dulu belum push: nyala full akses level max uang tidak
terbatas semua lokomotif gerbong tujuan dan double heading
terbuka tanpa beli dan bertanda DEV, mati balik ke simpanan
normal persis karena simpanan normalnya tidak pernah disentuh
selama developer nyala. Koreksi Agus 14 Desember 2026:
gamepass tidak bisa dibeli dari uang di in game, pilihan
nomor 2, kecuali Mode Developer nyala bisa akses. Jadi double
heading gamepass beneran uang asli, tampil terkunci bertanda
Gamepass tanpa tombol beli Rupiah, level berapa pun tetap
terkunci, pembayaran Google Play belum ada jalurnya. Harga
Rp6 juta level 4 versi irisan E dihapus. Di Space dulu,
belum push.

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
   dua pilihan bundar Mengemudi dan Jelajahi, tombol kecil Panduan
   dan Kredit di bawahnya atas kata Agus 13 Desember 2026. Panduan
   isinya tombol W S spasi E H L roda mouse cubit, garis kuning
   titik pas, pin kuning belum siap hijau siap, sinyal merah
   kuning hijau, aturan penumpang berhenti barang langsung.
   Kredit isinya atribusi OpenStreetMap contributors jelas dengan
   lisensi ODbL. Layar mengemudi bersih dari tulisan itu.
3. Pilih lokomotif. Screenshot 3 sampai 6: tab Uap, Diesel, KRL,
   LRT, MRT, Kereta Cepat digeser panah, langkah Pilih kereta
   dan Kereta kedua, panel kanan, kartu bawah dengan lencana
   harga atau kunci level, tombol hijau besar Gerbong, Rute,
   atau Beli, filter, cari, meja putar dan Stop, dadu acak.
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
    tulisan Berhenti di, pil di atas panel kontrol. Screenshot 40
    Tap to unload livestock di atas kontrol, screenshot 35 bar
    hitung mundur berangka 23 di tempat yang sama waktu berhenti.
    Versi kita: tombolnya cuma nongol hijau kalau sudah berhenti
    siap di stasiun, ketuk atau E sekali buka pintu, bar hitung
    mundur, bar habis pintu tutup sendiri dan langsung bisa jalan.
13. Rute selesai. Screenshot 41: Berhenti selesai, Ketepatan
    berhenti, Bonus sinyal, Total uang Rupiah dan XP, Lanjut
    rute baru, Putar balik dan jalan pulang, Keluar ke menu.

Double heading-nya gamepass beneran seperti screenshot 33,
koreksi Agus 14 Desember 2026: tidak bisa dibeli uang dalam
game dan tidak terbuka dari level, tampil terkunci bertanda
Gamepass. Pembayaran uang asli nanti di Google Play, jalurnya
belum ada. Kecuali Mode Developer nyala, bisa akses full.

### 1.2 Peta asli

- Sumber data: OpenStreetMap. Peta dasar dari ekstrak Geofabrik Jawa,
  dipotong wilayah Jabodetabek. Semua jalur relnya diambil ulang
  13 Desember 2026 lewat Overpass API (snapshot 12 Desember 2026,
  waktu itu jalurnya terbuka): setiap way railway=rail adalah satu
  jalur sendiri, jadi double track, emplasemen, wesel, dan depo
  ikut apa adanya di assets/data/rel-detail.js. Yang dibuang cuma
  rel lebar 1435 mm (kereta cepat), industri, dan wisata.
- Yang diambil: garis rel kereta asli, posisi stasiun asli, dan lapisan
  pendukung seperlunya seperti garis pantai, sungai, danau, dan jalan
  besar supaya peta terbaca sebagai Jabodetabek beneran.
- Data disederhanakan dan dibundel jadi file data sendiri di game.
  Game tetap jalan tanpa internet, tidak memuat tile dari server luar.
- Atribusi OpenStreetMap contributors tampil jelas di Kredit menu
  utama dengan lisensi ODbL, dan kecil di peta rute dan Jelajahi.
  Di layar mengemudi tidak ada atas kata Agus, tapi tidak dihapus
  total. Lisensi data ODbL, atribusi wajib.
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
  Skalanya dicatat di assets/data/skala.js: awalnya 1 km rel
  asli = 90 meter dunia game di irisan C, dinaikkan di irisan D
  atas cek main Agus karena antarstasiun terlalu dekat-dekat
  dan 11 dari 49 stasiun kecil asli tidak muat. Sekarang 1 km
  = 150 meter, sekitar 1 : 6,7, hasil ukur 132 rute: di 130
  Jayakarta, Juanda, Gondangdia, dan Angke titik pasnya masih
  di tenggorokan emplasemen, di 150 semua 49 muat. Jakarta
  Kota ke Bogor 54,8 km asli jadi sekitar 8.108 meter game,
  barang CC 201 gas penuh 5 menit 34 detik hasil simulasi
  fisika aslinya. Keretanya sendiri tidak dipadatkan,
  lokomotif dan gerbong digambar sepanjang meter aslinya.
- Jarak antarjalur asli cuma 4 sampai 5 meter, di skala game
  kurang dari setengah meter, jadi jarak menyamping antarjalur
  diperlebar dan emplasemen dipanjangkan di sekitar stasiun,
  seperti kereta mainan. Jumlah jalur, urutan, dan bentuknya
  tetap dari data asli. Lengkung rute dihaluskan supaya radius
  200 meter asli yang jadi 30 meter game tidak mematahkan
  rangkaian. Satu pengecualian jujur: Jakarta Kota ke Duri di
  rel asli harus berbalik arah di Kampung Bandan; di game titik
  itu lengkung putar mulus, karena kereta tidak berhenti dan
  berbalik di tengah perjalanan.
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
- assets/css/: dasar, layar, responsif, random, rute, mengemudi,
  panduan, kemajuan.
- assets/js/: util, data kereta, keadaan, gambar kereta, sprite kereta,
  pemandangan, peta, depo, stasiun, kanvas, antarmuka, kejadian,
  random, rute, mengemudi-dunia, mengemudi, simpan. Satu file satu
  tanggung jawab.
- assets/sprite/: PNG sprite lokomotif dan gerbong Indonesia.
- assets/data/: data peta asli Jabodetabek hasil sederhanakan,
  jaringan rel dan stasiun, semua jalur rel detail
  (rel-detail.js), dan skala dunia mengemudi. Data pisah
  dari kode.
- docs/STRUKTUR-PRD-TASK.md: dokumen ini ikut di repo.
- README.md: link live biasa di atas, cara main, status, struktur,
  cara jalanin lokal, atribusi OpenStreetMap.

### 1.5 Data inti

- Lokomotif dan kereta paket: id, nama model, tab, sprite,
  kecepatan maks, daya tarik, gerbong maks, kapasitas penumpang
  paket, panjang, harga, level kunci, favorit, kepemilikan.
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
- Pemain: XP, uang Rupiah, kepemilikan lokomotif dan gerbong,
  Mode Bebas, zoom terakhir. Level selalu dihitung dari XP.
  Tersimpan di perangkat, tanpa akun. Double heading tidak
  ada di simpanan normal karena gamepass uang asli; simpanan
  lama yang sempat menulisnya diabaikan.
- Mode Developer: saklarnya sendiri di kunci perangkat yang
  terpisah dari simpanan pemain. Nyala aksesnya dibuka di
  fungsi kepemilikan dan kunci, bukan dengan mengubah
  kemajuan, jadi uang XP level dan kepemilikan normal tidak
  pernah tertimpa.
- Perjalanan: posisi di jalur rel, kecepatan, throttle, brake, sinyal
  berikut, berhenti berikut, jarak target, nilai berhenti dan sinyal.

### 1.6 Yang sudah jadi

- Menu Mengemudi dan Jelajahi.
- Pilih kereta sprite Indonesia: D 52, CC 201, CC 203, CC 206,
  CC 300, dan sembilan paket KRL JR 205, KRL seri 7000 dan
  8500, CLI-125, KA Bandara Soetta, LRT Jabodebek, LRT Jakarta,
  MRT Jakarta, Whoosh KCIC400AF.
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
  kereta dari atas, skala 1 km asli = 150 m game sesudah
  dinaikkan di irisan D, stasiun berpapan
  nama di titik relnya, sawah sungai jalan rumah atap merah dan
  pohon di sekitar rel, sprite rangkaian utuh mengikuti lengkung.
  Panel throttle dan brake persen bisa diseret mouse dan jari,
  jarum dan angka km/h, lampu, klakson bunyi, jeda, keluar ke rute
  dengan rangkaian utuh. Keyboard PC: W S atau panah atas bawah
  throttle, spasi rem penuh, H klakson, E pintu, L lampu
  lokomotif, roda mouse zoom; petunjuk tombol dan legendanya di
  Panduan menu utama, layar mengemudi bersih.
  Fisika: tarik, meluncur,
  rem sampai berhenti penuh, batas kecepatan lokomotif, berat
  rangkaian berpengaruh. Berhenti di stasiun terdeteksi sederhana,
  sampai tujuan tampil panel sederhana tanpa uang dan XP dulu.
- Perbaikan cek langsung Agus 13 Desember 2026: rute antarstasiun
  dihitung ulang dari graf rel asli dan tinggal di satu jalur
  beneran (patahan wesel dan bentuk belah ketupat hilang), tiap
  kendaraan diposisikan dari dua bogienya, sudut antar gerbong
  terburuk 38 derajat di tikungan Jakarta Kota dan di bawah 30
  derajat di sambungan lain. Semua jalur rel asli digambar di
  layar mengemudi sesuai data masing-masing, tidak disamaratakan.
  Klakson diganti klakson lokomotif Indonesia dua nada rendah,
  ditahan tombol atau H bunyinya memanjang, dilepas berhenti
  dengan ekor pendek.

### 1.7 Yang belum jadi

- Peta saat mengemudi. Jelajahi bebas peta asli.
- Kereta kedua otomatis yang jalan sendiri, perluasan peta
  seluruh Jawa, pulau lain sesudahnya. Double heading dua
  kepala yang dikemudikan pemain sudah jadi di irisan E.

## 2. PRD

### 2.1 Tujuan

Pemain menyusun rangkaian kereta Indonesia, memilih rute antarstasiun
asli Jabodetabek di peta asli, mengemudi dari POV atas mengikuti rel
aslinya, berhenti tepat di tiap pemberhentian, menjaga sinyal, lalu
menerima uang dan XP untuk membuka lokomotif dan gerbong berikutnya.

### 2.2 Aturan main

1. Menu: Mengemudi masuk alur rute. Jelajahi membuka peta asli bebas.
2. Pilih kereta dari tab Uap, Diesel, KRL, LRT, MRT, Kereta
   Cepat. Kartu nama, kecepatan, daya tarik atau penumpang,
   favorit, harga dan kunci level. Yang belum dibeli tetap bisa
   dipratinjau di meja putar, tombol hijau besarnya jadi tombol
   beli. Langkah Kereta kedua buat double heading.
3. KRL, LRT, MRT, KA Bandara, dan Whoosh kereta paket satu unit
   utuh dua gerbong menyatu. Standarnya penumpang saja,
   langsung Rute, tidak pakai gerbong bebas, Whoosh tidak
   mungkin bawa hasil ternak. Keputusan Agus 13 Desember 2026:
   saklar Mode Bebas di menu utama yang dia nyalakan sendiri;
   nyala semua paket termasuk Whoosh boleh bawa gerbong
   kategori apa saja termasuk tambang dan ternak dan layar
   gerbong terbuka, mati balik realistis dan gerbong paket
   dilepas. Pilihannya tersimpan di perangkat.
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
11. Berhenti pas di garis kuning titik pas di peron, keputusan
    Agus 13 Desember 2026: visualnya cuma garis kuning dan pin,
    tanpa pita hijau zona. Ketepatan dinilai persen dari jarak
    ke garis, pas 100 persen, lewat atau kurang turun sesuai
    jarak, toleransi bongkar tetap di belakang layar. Tombol
    pintu di atas panel kontrol cuma nongol hijau kalau sudah
    berhenti siap di stasiun, pil gelap mendekat sekian meter
    dihapus atas kata Agus; petunjuk tombol dan legendanya di
    Panduan menu utama, atribusi OpenStreetMap di Kredit menu
    utama, layar mengemudi bersih. Pintu atas
    kata Agus, pola Drive screenshot 35 dan 40: berhenti di
    toleransi garis kuning, ketuk tombol atau tekan E sekali
    buka pintu penumpang atau pintu gerbong barang, bar hitung
    mundur 8 sampai 10 detik jalan di atas panel kontrol selama
    penumpang naik turun atau barang dibongkar, bar habis
    pintunya tutup sendiri dan kereta langsung bisa jalan,
    tidak ada E kedua. Selama bar jalan kereta tidak bisa
    jalan, gasnya terkunci. Keyboard L lampu lokomotif nyala
    mati sama dengan tombol panel.
    Aturan Agus 13 Desember 2026: kereta penumpang berhenti di
    stasiun antara termasuk stasiun kecil asli, kereta barang
    jalan langsung ke tujuan dan bongkar di tujuan, penumpang
    boleh melewatkan stasiun dengan bayaran berkurang di irisan E.
12. Balik arah bila rute membutuhkan: penanda ketuk untuk balik,
    dialog jalan mundur atau menghadap depan.
13. Rute selesai: Berhenti selesai, Ketepatan berhenti, Bonus
    sinyal, Total uang Rupiah dan XP, Lanjut rute baru rangkaian
    sama dari stasiun tujuan, Putar balik dan jalan pulang,
    Keluar ke menu. Melewatkan stasiun dan menerobos sinyal
    mengurangi uang dan XP.
14. Uang dan XP masuk pil kanan atas dengan bar XP, level naik
    membuka lokomotif, gerbong, tujuan. Lokomotif dan gerbong
    dibeli pakai uang hasil rute, gerbong sekali per model.
    Double heading dua lokomotif uap atau diesel di depan itu
    gamepass uang asli, koreksi Agus 14 Desember 2026: tidak
    bisa dibeli uang dalam game, level berapa pun tetap
    terkunci bertanda Gamepass tanpa tombol beli Rupiah,
    pembayaran Google Play belum ada jalurnya, kecuali Mode
    Developer nyala bisa akses full. Tarikan gabungan,
    gerbong boleh tiga lebih banyak, kecepatan ikut kepala
    terlambat. Kereta paket tidak pakai kepala kedua. Kemajuan, Mode
    Bebas, dan zoom terakhir tersimpan di perangkat, tanpa akun.
15. Jelajahi: peta asli bebas, geser dan perbesar, ketuk stasiun
    menampilkan nama, tidak mengubah rangkaian atau kemajuan.
16. Mode Developer, kata Agus 13 Desember 2026, saklar di menu
    utama seperti Panduan dan Kredit, kuning kalau nyala
    supaya tidak ketukar Mode Bebas yang hijau. Nyala full
    akses: level max, uang tidak terbatas, semua lokomotif,
    gerbong, tujuan, dan double heading terbuka tanpa beli,
    Kereta Acak semua kategori, pil Level semua layar
    bertanda DEV kuning dengan LEVEL MAX dan Rp tak terbatas.
    Mode Bebas bisa dinyalakan sekalian, jadi Whoosh bawa
    tambang dan ternak juga bisa. Simpanan normal tidak
    disentuh selama developer nyala dan hasil rute developer
    tidak masuk simpanan, panel hasilnya bilang begitu;
    yang tetap tersimpan cuma zoom dan saklar Mode Bebas.
    Dimatikan uang XP level dan kepemilikan balik persis,
    gerbong dan kepala kedua yang belum dibeli dilepas dari
    rangkaian, lokomotif yang belum dibeli tetap boleh
    dipratinjau seperti biasa. Pilihannya tersimpan di
    perangkat di kunci sendiri.

### 2.3 Di luar lingkup awal

- Toko uang asli dan pembayaran Google Play-nya, pakaian.
  Gamepass double heading-nya tampil terkunci saja sampai
  jalurnya ada, kecuali Mode Developer.
- Multiplayer, kereta pemain lain, bangun rel bebas.
- Kereta kedua otomatis yang jalan sendiri.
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
- Mode Developer nyala semuanya terbuka dan bertanda jelas,
  dimatikan simpanan normal balik persis, pilihan saklarnya
  tetap sesudah muat ulang.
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
   1 km asli = 90 m game waktu itu, dinaikkan jadi 150 di
   irisan D (assets/data/skala.js), stasiun di titik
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

### Perbaikan rel dan klakson dari cek langsung Agus. SELESAI

1. Rangkaian mulus. Penyebab patah di screenshot Agus bukan cuma
   gambar gerbong: jalur rute lama hasil rute terpendek punya
   patahan berbalik arah 174 derajat di wesel Jakarta Kota dan
   meleset sampai 6 meter dari relnya di beberapa tempat. Semua
   sambungan dihitung ulang dari graf rel OpenStreetMap, rel
   utama didahulukan, berbalik arah dilarang, jarak rute ke relnya
   sekarang di bawah 1,5 meter di semua titik cek. Tiap lokomotif
   dan gerbong diposisikan dari dua titik bogie depan belakang.
   Sudut antar gerbong terburuk hasil ukur semua sambungan dua
   arah: 38 derajat Jakarta Kota, 29 Kampung Bandan, 27 Duri
   Tangerang, sisanya 26 ke bawah. Bentuk belah ketupat aneh
   hilang bersama patahan weselnya.
2. Semua jalur rel asli dari data, dicek satu-satu dengan garis
   tegak lurus tiap 250 meter (jalur utama dalam 45 meter rute,
   700 meter ujung dilewati). Tidak ada sambungan single track
   di 12 stasiun ini:

   | Sambungan | Menurut data OpenStreetMap |
   |---|---|
   | Jakarta Kota - Gambir | double, 2 di semua 17 titik cek |
   | Gambir - Manggarai | double, 3 sampai 4 dekat Manggarai |
   | Manggarai - Depok | double |
   | Depok - Bogor | double |
   | Jakarta Kota - Duri | double, 4 di sekitar Kampung Bandan |
   | Duri - Tanah Abang | double, 2 di semua titik cek |
   | Tanah Abang - Manggarai | double, 4 dekat ujungnya |
   | Manggarai - Jatinegara | double di tengah, 4 dekat Jatinegara |
   | Jatinegara - Bekasi | empat jalur, 4 di semua 54 titik cek |
   | Bekasi - Cikarang | double |
   | Duri - Tangerang | double, 4 di sekitar km 15 sampai 17 dari Duri |
   | Tanah Abang - Serpong | double |

   Catatan jujur: Manggarai ke Jatinegara di data OpenStreetMap
   tengahnya cuma 2 jalur utama dalam 45 meter rute, pasangan
   jalurnya baru muncul dekat Jatinegara. Digambar apa adanya
   dari data, tidak ditambah karangan.
3. Emplasemen semua stasiun dari data yang sama. Jalur yang
   memotong garis tegak lurus di titik stasiun (semua rel dalam
   70 meter) dan jumlah way rel dalam 500 meter:

   | Stasiun | Jalur di titik stasiun | Way rel < 500 m |
   |---|---:|---:|
   | Jakarta Kota | 11 | 71 |
   | Gambir | 4 | 14 |
   | Manggarai | 13 | 151 |
   | Tanah Abang | 6 | 52 |
   | Duri | 5 | 38 |
   | Jatinegara | 8 | 69 |
   | Bekasi | 8 | 53 |
   | Cikarang | 8 | 52 |
   | Depok | 4 | 19 |
   | Bogor | 8 | 57 |
   | Tangerang | 6 | 14 |
   | Serpong | 7 | 23 |

   Bundel data peta sekarang jabodetabek.js 162 KB ditambah
   rel-detail.js 115 KB (1.496 jalur rel, 4.899 titik), tetap
   jalan tanpa internet, atribusi OpenStreetMap tetap tampil.
   Peta rute dan Jelajahi tetap memakai garis jaringan yang sama
   supaya terbaca; rel lengkapnya di layar mengemudi.
4. Klakson lokomotif Indonesia: dua nada rendah 185 dan 233 Hz
   bersamaan plus badan satu oktaf di bawahnya, sintesis WebAudio
   tanpa file luar. Tombol atau H ditahan bunyinya memanjang
   selama ditahan, dilepas berhenti dengan ekor pendek.
5. Tes Playwright 1220x586: alur UI beneran menu sampai Mulai,
   screenshot Jakarta Kota awal dan tikungan tersempit, Gambir,
   double track, Manggarai, Depok, Bogor, arah balik, empat
   jalur Jatinegara Bekasi, Bekasi, Cikarang, Kampung Bandan,
   Duri, Tanah Abang, Tangerang, Serpong. Rangkaian nyambung,
   rel banyak di stasiun besar, tidak ada belah ketupat aneh.
   Fisika throttle dan rem jalan, klakson H dan tombol ditahan
   1,2 detik tetap satu bunyi lalu berhenti saat dilepas,
   regresi gerbong Kereta Acak rute Jelajahi lolos, tanpa
   pageerror. Push dikerjakan Muse.

### Perbaikan gambar emplasemen dan sprite gerbong terakhir. SELESAI

1. Emplasemen tidak melebur lagi. Di screenshot Agus Jakarta Kota
   jadi hamparan abu-abu raksasa: rumus pelebaran jarak lama
   melengkung logaritma, jalur luar emplasemen cuma berjarak
   sekitar 2 meter game, lebih sempit dari tanah relnya yang
   digambar 5,2 meter. Sekarang jarak menyamping hampir lurus
   mengikuti meter asli sampai 50 meter asli, baru dipadatkan
   lagi buat depo dan cabang jauh; tanah rel sempit dan terang,
   bantalan kayu tiap 2,6 meter diukur sepanjang jalurnya, dua
   batang baja, rumput kelihatan di antara jalur. Ujung tiap
   potong jalur dipaku di titik sambung aslinya supaya wesel
   menyambung, tidak putus jadi potongan rel melayang. Data rel
   asli tidak dibuang: jumlah jalur, urutan, dan bentuknya sama.
   Double track tetap dua jalur jelas, empat jalur Jatinegara ke
   Bekasi terpisah semua. Dicek visual satu-satu 12 stasiun,
   pembanding Jakarta Kota dari sudut screenshot Agus persis
   (CC 300 + 6 Gerbong Jerami, Gambir 404 m), Manggarai, Bogor,
   layar HP juga. Gambar emplasemen terpadat 4,8 ms per bingkai
   di Chromium headless, lebih ringan dari kode lama 6,5 ms.
2. 23 sprite gerbong terakhir dari dua lembar Gemini Agus
   terpasang: Hopper Gabah, Van Sayur Bogor, Gerbong Jerami,
   Boks Kayu Cokelat, Datar Bata Merah, Gerbong Sapi, Domba,
   Kuda, Gondola Kerikil, Hopper Pasir, Pendingin Ikan, Susu,
   Buah, Pengangkut Mobil, Van, Datar Traktor, Jati, Karet,
   Papan, Gerbong Derek, Kereta Kru, Tangki Minyak, Tangki CPO.
   Data lamanya tidak berubah, cuma sprite dan gemuk penyesuai
   tinggi. Semua 65 gerbong sekarang bersprite, gambar kode
   tinggal cadangan selama sprite belum termuat. Piksel magenta
   di 23 sprite baru nol hasil hitung, bukan cuma lihat.
3. Tes Playwright lolos semua: alur pemain menu, Jelajahi,
   lokomotif, gerbong, rute Jakarta Kota ke Bogor, Mulai,
   throttle keyboard dan slider, rem spasi sampai berhenti,
   klakson H ditahan lalu dilepas, jeda, keluar; sudut antar
   gerbong tikungan Jakarta Kota terburuk 34,7 derajat; Kereta
   Acak 520 susunan (13 kategori x 5 gaya x 8) selalu satu
   kategori dan tidak lewat daya tarik; tanpa pageerror.
   Push dikerjakan Muse, Agus cek langsung hasilnya.

### Rel bersih seperti rel awal, jalur tetap asli. SELESAI

Agus menilai rel sesudah perbaikan emplasemen masih kurang: datanya
benar, tapi gambarnya ramai, rel satu jalur yang awal lebih bersih
dilihat. Keputusan Agus 13 Desember 2026: double track dan
emplasemen asli dipertahankan sebagai fondasi multiplayer nanti,
yang dibersihkan cuma gaya gambarnya. Tidak balik single track,
jumlah dan bentuk jalur asli tidak dibuang.

1. Hierarki gambar tiga tingkat di mengemudi-dunia.js. Jalur yang
   dilewati kereta paling menonjol: tanah rel terang polos tanpa
   bintik, bantalan kayu cokelat jelas tiap 3 meter diukur
   sepanjang jalur, dua batang baja terang. Jalur utama lain
   sekeluarga tapi lebih ramping dan pucat, bantalan tiap 3,4
   meter, rumput lega di antara jalur. Jalur simpan dan wesel
   cuma dua batang baja tipis pudar tanpa tanah rel dan tanpa
   bantalan, bentuknya ada, ramainya hilang. Bayangan hijau lebar
   di tiap jalur dan bintik balas dibuang, itu yang bikin kotor.
2. Jarak antarjalur dilegakan sedikit: jalur sebelah yang aslinya
   4 sampai 5 meter duduk sekitar 9,5 meter game dari kereta, satu
   meter asli sesudahnya sekitar 1,2 meter game. Double track
   terbaca dua jalur terpisah, empat jalur Jatinegara ke Bekasi
   terbaca empat (cek angka di titik tengah: jarak menyamping
   jalur utama -20, -16, 0, +8,4 meter game).
3. Tes visual screenshot pembanding: tikungan Jakarta Kota yang
   sama seperti screenshot Agus (CC 300 + 6 Gerbong Jerami),
   double track tengah rute Jakarta Kota ke Bogor, Manggarai,
   Bogor, empat jalur Jatinegara ke Bekasi, Jatinegara, layar HP.
   Tiap jalur terpisah, tidak blob, wesel tidak kusut lagi.
   Regresi Playwright lolos: Jelajahi, menu, lokomotif, gerbong,
   Kereta Acak, rute Jakarta Kota ke Bogor 54,8 km, fisika gas
   penuh dan rem penuh sampai berhenti, keyboard W, klakson H
   ditahan bunyi lalu lepas, rem spasi, jeda, tanpa pageerror.
   Push dikerjakan Muse, Agus cek langsung hasilnya.

### Rel gaya referensi Gemini di semua stasiun. SELESAI

Agus 13 Desember 2026 main sendiri dan bilang rel masih belum
mirip, lalu membuat gambar referensi Gemini: bantalan kayu rapat,
tanah rel bertekstur batu, double track sejajar, peron kanopi
hijau, sinyal, tiang listrik. Sampel Jakarta Kota dulu di Space,
Agus setujui, lalu gas semua stasiun. Akar masalahnya cara gambar,
bukan warna: garis rel mentah OpenStreetMap di skala game jadi
bergelombang dan kusut.

1. Satu pembangun umum di `assets/js/rel-rapi.js`, bukan salin
   tempel 12 kali dan bukan lagi sampel khusus Jakarta Kota.
   Susunan jalur sejajar rapi di rangka rute, kipas wesel
   berurutan, bantalan cokelat rapat tiap 1,5 meter, satu
   hamparan tanah rel bertekstur batu yang menyempit sendiri di
   kipas, baja terang, peron garis kuning kanopi hijau, gedung
   stasiun atap merah, sinyal lampu, portal tiang listrik,
   penahan ujung di tiap jalur yang berhenti. Tidak ada garis
   baja telanjang, jalur menyilang kusut, ujung jalur di rumput,
   lengkung U tajam, atau X gunting.
2. Jumlah jalur dan sisi emplasemen dari data asli OpenStreetMap,
   tabelnya `EMPLASEMEN_OSM` di `assets/data/rel-detail.js`:
   Jakarta Kota 11, Gambir 4, Manggarai 13, Tanah Abang 6,
   Duri 5, Jatinegara 8, Bekasi 8, Cikarang 8, Depok 4,
   Bogor 8, Tangerang 6, Serpong 7. Garis mentah OpenStreetMap
   tetap disimpan sebagai data sumber dan fondasi multiplayer.
3. Double track tengah rute dan empat jalur Jatinegara Bekasi
   gaya yang sama dan sejajar konsisten. Batas sampel Jakarta
   Kota hilang, tidak ada dua gaya rel dalam satu perjalanan.
   Wesel silang di tengah sambungan yang cukup panjang, sinyal
   dan portal tiang listrik sepanjang rute. Sinyal ini masih
   gambar; sinyal per blok yang mengatur kereta tetap irisan D.
4. Jakarta Kota sebagai stasiun tengah juga gaya baru, contoh
   Duri ke Gambir dan sebaliknya. Rute yang berbalik arah di
   stasiun persimpangan, Jakarta Kota, Tanah Abang, Duri, dan
   Manggarai, sekarang mendapat lengkung putar mulus dan
   stasiunnya digambar sebagai stasiun ujung, bukan rangkaian
   melipat. Radius terburuk semua 132 rute antarstasiun sekitar
   17 meter di lengkung putar, tikungan biasa sekitar 45 meter
   atau lebih.
5. Atribusi OpenStreetMap contributors dikecilkan jadi 8,5px dan
   disamarkan di pojok, tetap tampil dan terbaca karena lisensi
   ODbL mewajibkannya. Tidak dihapus.
6. Tes main sendiri: screenshot dan periksa satu-satu semua 12
   stasiun, double track tengah rute, empat jalur Jatinegara
   Bekasi dua arah, Jakarta Kota tengah dua arah, Tanah Abang,
   Duri, dan Manggarai berbalik, Kampung Bandan, layar HP.
   Cek angka 132 rute: jumlah jalur tiap stasiun sesuai data,
   tidak ada geometri rusak, empat jalur terbaca empat di titik
   tengah. Regresi Playwright lolos tanpa pageerror: Jelajahi dan
   zoom, menu, lokomotif, gerbong, Kereta Acak 78 susunan satu
   kategori dan tutup mengembalikan rangkaian, rute 12 stasiun,
   gas penuh, rem penuh sampai berhenti, panel, klakson ditahan
   bunyi lalu lepas, Duri ke Gambir lewat Jakarta Kota sampai
   modal tujuan. Catatan jujur: tenggorokan wesel Jakarta Kota
   tengah tetap ramai karena dua lengkung putar berdekatan dan
   wesel aslinya memang banyak, dan rel menyilang sungai masih
   berupa tanggul tanah rel, belum jembatan khusus. Multiplayer
   tetap belum dibangun, irisan D dan E belum dimulai.

### Arah update: multiplayer. BELUM DIBANGUN

Agus 13 Desember 2026: game ini nanti akan update bisa main
multiplayer. Multiplayer-nya sendiri belum dibangun sekarang dan
bukan irisan berikutnya, tapi fondasinya disiapkan dari sekarang
supaya tidak bongkar ulang:

1. Double track dan emplasemen asli dipertahankan. Satu jalur arah
   pergi, satu jalur arah pulang, stasiun besar buat simpangan dan
   susul. Rel satu jalur tidak bisa buat papasan dua pemain.
2. Jalur rute tiap kereta harus jelas jalurnya sendiri, biar nanti
   server bisa tahu kereta siapa di jalur mana.
3. Sinyal irisan D dibuat per blok jalur: satu ruas cuma boleh
   diisi satu kereta. Di single player kelihatannya lampu sinyal,
   di multiplayer itu pengaman tabrakan.

### Irisan D. Sinyal, berhenti, bongkar. SELESAI, PUSH LIVE

Dikerjakan di Space dulu atas kata Agus, dicek langsung,
disetujui, lalu di-push dan live 13 Desember 2026.

1. Sinyal per blok jalur kereta di `assets/js/sinyal-berhenti.js`,
   fondasi multiplayer: satu blok cuma boleh diisi satu kereta,
   daftar keretanya sudah berbentuk daftar (kereta sendiri plus
   keretaLain yang sekarang kosong), jadi server nanti tinggal
   mengisi kereta pemain lain. Aspek tiga lampu merah kuning
   hijau terbaca dari POV atas, dihitung dari isi blok di
   depannya, bukan hiasan. Sinyal masuk dan keluar stasiun
   besar, sinyal blok stasiun kecil, sinyal tengah di ruas
   panjang. Sinyal keluar stasiun besar yang belum selesai
   dibongkar merah, jadi sinyal masuknya kuning; sesudah
   bongkar jadi hijau, sinyal di belakang kereta merah lalu
   kuning lalu hijau begitu bloknya kosong. Tujuan sinyal
   masuknya kuning karena di belakangnya penahan ujung.
   Penanda berhenti berikut dan jarak ke titik pasnya di pil
   tengah atas, pil sinyal berikutnya dengan aspek dan jaraknya
   di kiri atas. Lewat merah dan lewat kuning di atas 60 km/h
   tercatat, bonus sinyal 100 dikurangi 25 per merah dan 10
   per kuning terlalu kencang.
2. Garis kuning titik pas di peron, nilai ketepatan 100 di
   garisnya turun sesuai jarak lewat atau kurang sampai 20 di
   tepi toleransi 32 meter, tulisan Berhenti di, penanda pin di
   titik pas. Awalnya ada pita hijau zona dan tombolnya
   disembunyikan total sampai kecepatan tepat 0 di dalam zona;
   Agus main sendiri, bingung tanda-tandanya, dan tidak melihat
   tombol bongkar. Keputusan Agus 13 Desember 2026: pita hijau
   dihapus dari gambar, visualnya cuma garis kuning dan pin,
   toleransi bongkar tetap di belakang layar supaya berhenti
   dekat garis tetap bisa bongkar. Tombolnya sempat tampil
   nonaktif beralasan sejak 300 meter mendekat garis, lalu pil
   gelap mendekat sekian meter itu dihapus atas kata Agus
   13 Desember 2026 sesudah lihat screenshotnya sendiri:
   tombol pintu cuma nongol kalau sudah berhenti di stasiun dan
   siap, hijau saja dengan sublabel ketepatan berhenti persen,
   jarak dari garis, dan Pas di garis kuning kalau 100. Selama
   mendekat, masih jalan di toleransi, diam di luar toleransi,
   atau barang jalan langsung lewat stasiun antara, tidak ada
   pil itu; alasan belum siapnya tetap tampil kalau E ditekan
   atau pin kuningnya diketuk.
   Legenda singkatnya garis kuning titik pas 100 persen, pin
   kuning belum siap, pin hijau siap sempat tampil di stasiun
   berhenti pertama saja, lalu kata Agus 13 Desember 2026
   sesudah lihat screenshot layar mengemudi: petunjuk tombol dan
   legenda tidak tampil terus di game, tempatnya Panduan khusus
   dari menu utama berisi tombol W S spasi E H L roda mouse
   cubit, garis kuning, pin, sinyal merah kuning hijau, dan
   aturan penumpang berhenti barang langsung. Atribusi
   OpenStreetMap contributors dipindah dari layar mengemudi ke
   Kredit menu utama, tampil jelas dengan lisensi ODbL dan
   sumber Geofabrik Overpass, tidak dihapus total; peta rute dan
   Jelajahi atribusi kecilnya tetap. Layar mengemudi bersih dari
   petunjuk, legenda, dan atribusi itu. Ketuk pin belum siap
   menampilkan alasannya, tidak
   diam. Kecepatan di bawah 0,5 km/h dikunci 0 di fisika.
   Kereta tidak bisa mundur di fisika game ini, jadi lewat
   garis di stasiun antara artinya terlewat nilai 0 dan
   penahan tujuan selalu di dalam toleransi.
   Pintu kereta atas kata Agus di hari yang sama, referensinya
   dicek lagi di Drive dan memang ada: screenshot 35 bar
   hitung mundur berangka 23 di atas panel kontrol waktu
   berhenti, screenshot 40 Tap to unload livestock di atas
   panel kontrol. Pola itu ditiru versi kita. Tombol pintunya
   tepat di atas panel kontrol selebar panelnya, cuma nongol
   hijau waktu siap seperti di atas. Berhenti di toleransi
   garis kuning, ketuk tombol atau tekan E buka pintu
   penumpang, pintu gerbong barang, keduanya buat campur, pintu
   kabin buat lokomotif saja. Bar hitung mundur berangka jalan
   di tombol yang sama, penumpang 8 detik, campur 9, barang 10,
   bukan 30 seperti aslinya supaya berhenti belasan stasiun
   tidak menit-menitan cuma nunggu pintu; orang atau petinya
   bergerak di peron selama bar. E cukup sekali atas kata Agus
   sesudah main sendiri: bar habis pintunya tutup sendiri,
   berhenti itu selesai, sinyal keluarnya bisa hijau, dan
   kereta langsung bisa jalan tanpa E kedua; di tujuan panel
   sampai muncul sendiri. Selama bar jalan kereta tidak bisa
   jalan, gas terkunci nol dari W, slider, dan panah, tuas
   gasnya diredupkan dan alasannya ditampilkan kalau dicoba;
   rem, lampu, klakson tetap hidup. E di tengah bar tidak
   menutup atau memendekkan bar, E belum siap menampilkan
   alasannya. Keyboard L atas kata Agus: lampu lokomotif nyala
   mati sama dengan tombol lampu panel. Daftar tombolnya di
   Panduan menu utama, bukan di layar mengemudi. Di HP tegak dan miring tombolnya ikut tumpukan panel
   jadi selalu di atas panel tanpa tertutup zoom; zoom layar
   miring pendek dibuat sebaris buat itu. Panel sampai tujuan
   menampilkan berhenti selesai, nilai tiap stasiun, ketepatan rata-rata,
   dan bonus sinyal. Panel hasil uang XP tetap irisan E, belum
   dicampur ke D.
3. Balik arah lokomotif di tujuan seperti screenshot Drive:
   dialog putar lokomotif menghadap depan atau jalan mundur
   tanpa diputar, sesudahnya perjalanan pulang rute yang sama
   arah lawan rangkaian utuh. Lokomotif jalan mundur badannya
   menghadap belakang. KRL kabin dua ujung langsung pulang
   tanpa dialog. Animasi fisik memutar lokomotifnya tidak ada,
   pilihannya yang jalan.
4. Zoom POV atas saat mengemudi atas kata Agus: standar kamera
   lebih dekat dari sebelumnya (11,5 piksel per meter di layar
   acuan, kereta tokoh utama dan bantalan rel jelas), roda
   mouse PC, cubit jari HP, tombol tambah kurang di layar.
   Batas dekat rangkaian memenuhi layar, batas jauh stasiun dan
   tikungan depan kelihatan. Zoom terakhir diingat antar
   perjalanan selama game terbuka; simpan tetap sesudah game
   ditutup itu irisan E. Tanpa zoom otomatis ikut kecepatan.
   Papan nama stasiun dijaga kira-kira sama besar di layar
   supaya zoom dekat tidak raksasa dan zoom jauh tetap terbaca.
5. Stasiun kecil asli di antara stasiun besar. Data bundel lama
   cuma memuat 12 stasiun besar, jadi stasiun kecilnya diambil
   dari OpenStreetMap juga (Nominatim, node railway=station)
   ke `assets/data/stasiun-kecil.js`: 49 stasiun asli di
   sepanjang sambungan yang ada, digambar peron kecil kanopi
   hijau, papan nama, dan sinyal bloknya tanpa emplasemen
   besar. Di skala lama 1 km = 90 meter cuma 38 yang muat dan
   Agus menilai antarstasiun dekat-dekat, jadi skalanya
   dinaikkan jadi 1 km = 150 meter atas katanya. Angka 150
   hasil ukur 132 rute antarstasiun: di 130 Jayakarta, Juanda,
   Gondangdia, dan Angke titik pasnya masih di tenggorokan
   emplasemen, di 150 semua 49 muat, tidak ada peron bertindih
   dan tidak ada sinyal berdiri di peron. Yang paling rapat
   Jayakarta, peronnya di sisi lawan kipas wesel Jakarta Kota,
   dan Karet ke BNI City 62 meter game; peron kecil dipadatkan
   jadi 60 meter supaya dua itu tidak bertindih, toleransi
   belakang layarnya tumpang 2 meter dan urutan berhentinya
   tetap benar. Jakarta Kota ke Gambir sekarang 783 meter
   game, Manggarai ke Jatinegara 368, Jakarta Kota ke Bogor
   8.108, barang CC 201 gas penuh 5 menit 34 detik hasil
   simulasi fisika asli, jadi rute jauh tetap enak. Duri ke
   Tanah Abang dan Manggarai ke Jatinegara memang tidak punya
   stasiun kecil. Contoh Jakarta Kota ke Bekasi penumpang 15
   berhenti: Jayakarta, Mangga Besar, Sawah Besar, Juanda,
   Gambir, Gondangdia, Cikini, Manggarai, Jatinegara, Klender,
   Buaran, Klender Baru, Cakung, Kranji, Bekasi. Jakarta Kota
   ke Bogor penumpang 24 berhenti. Aturan Agus: penumpang
   berhenti stasiun antara termasuk kecil, barang dan
   lokomotif saja langsung tujuan bongkar di tujuan, penumpang
   boleh melewatkan stasiun dengan bayaran berkurang di
   irisan E. Melewatkan stasiun kecil tidak menerobos merah,
   sinyalnya sinyal blok biasa; sinyal keluar stasiun besar
   yang belum dibongkar tetap merah. Ringkasan layar rute
   mengikuti aturan ini, barang berhenti 1.
6. Frame emplasemen padat diperbaiki sesudah Agus main Jakarta
   Kota ke Bekasi dan frame Manggarai ke Jatinegara parah.
   Biangnya gambar rel penuh tiap frame: batu tanah rel empat
   lintasan, bantalan tiga lintasan, baja dihitung empat kali,
   tepi tanah rel dihitung ulang ribuan kali, dan 34 meter di
   luar layar ikut digambar. Sekarang satu lintasan semua, tepi
   diingat, yang di luar layar tidak digambar, batu dan
   bantalan dikurangi saat zoom jauh, dan bagian diam dunia
   digambar sekali ke kanvas cadangan yang ditempel bergeser
   mengikuti kamera; tiap frame yang digambar cuma garis
   kuning, sinyal, kereta, penanda, dan papan nama. Jumlah jalur asli
   dan gaya referensi Gemini tidak dikurangi. Angka ukur
   Chromium headless, Manggarai Jatinegara: PC zoom standar
   45,9 ms per frame jadi 0,3 ms frame biasa, zoom jauh 91,9
   jadi 0,3; HP 390x844 dpr2 standar 43,5 jadi 0,3, jauh 67,8
   jadi 0,3. Gambar ulang cache berkala 86 sampai 154 ms
   headless, di perangkat beneran kanvasnya dibantu GPU. FPS
   beneran kereta 90 km/h lewat dua emplasemen itu 52 sampai
   59 di headless termasuk gambar ulang cache pertamanya.
   Diukur ulang sesudah skala naik 150, kereta 90 km/h dari
   sebelum Manggarai sampai lewat Jatinegara, requestAnimationFrame
   beneran Chromium headless: PC 1220x586 zoom standar 56,9 fps
   dan jauh 58,3, HP 390x844 standar 58,2 dan jauh 59,1, p95
   frame 16,8 ms semua, lonjakan gambar ulang cache berkala
   83 sampai 133 ms headless. Sekelas sebelum skala naik,
   karena yang digambar tetap yang masuk layar saja.
7. Tes pembersihan D: cek angka 132 rute kali penumpang dan
   barang di skala 150 bersih, semua 49 stasiun kecil terpakai,
   urutan berhenti benar, tidak ada peron bertindih, sinyal
   berdesakan, atau sinyal di peron kecil; sinyal tengah yang
   bisa jatuh di peron kecil digeser keluar. Tes main
   Playwright 24 dari 24: alur UI Jelajahi zoom, lokomotif,
   gerbong, Kereta Acak, rute Jakarta Kota ke Bekasi penumpang
   15 berhenti, tombol nonaktif beralasan sejak awal (pil gelap
   itu kemudian dihapus atas kata Agus, lihat tes pintu 48 di
   bawah), keyboard
   W dan rem spasi, mendekat 178 meter, berhenti penuh dulu,
   maju 45 meter, ketuk pin kuning menampilkan alasan, 0,4
   km/h dikunci 0, pas di garis Klender 100 persen, bongkar
   sampai selesai, lewat 20 meter di Buaran nilai 53 persen,
   frame Manggarai Jatinegara, zoom tombol dan roda, Jayakarta,
   Karet BNI City Sudirman, Kampung Bandan, barang langsung ke
   Bekasi lalu bongkar di tujuan dan panel sampai, HP tegak
   legenda tidak menimpa tombol, tanpa pageerror. Screenshot
   tiap keadaan diperiksa satu-satu, pita hijau sudah tidak ada.
   Tes D sebelumnya di skala lama juga tetap jadi catatan: cek
   angka 132 rute
   kali penumpang dan barang bersih; ringkasan berhenti sama
   dengan dunia. Tes main
   Playwright 45 dari 45: alur UI menu Jelajahi lokomotif
   gerbong Kereta Acak rute, zoom roda tombol cubit batas dekat
   jauh dan zoom diingat, keyboard dan klakson, Jakarta Kota ke
   Bogor penumpang 18 berhenti pas semua bonus sinyal 100
   persen, Gambir terlewat dan merah diterobos tercatat,
   meleset 24,7 meter nilai 40 lawan pas 100, putar balik
   menghadap depan dan jalan mundur, bongkar barang ketuk
   penanda, KRL lewat Jakarta Kota berbalik, Jakarta Kota ke
   Bekasi penumpang 10 berhenti dan barang langsung tanpa
   merah, melewatkan Klender dan Buaran tanpa merah, HP
   390x844 dan miring, tanpa pageerror. Screenshot standar,
   zoom dekat jauh, Klender, bongkar, modal, dan HP diperiksa.
   Tes main Playwright 59 dari 59 sesudah aturan E sekali, pil
   gelap dihapus, L lampu, dan Panduan Kredit: menu PC 1220x586
   dan 1264x720, HP tegak, HP miring 740x360 tombol Panduan
   Kredit muat; Panduan buka isinya tombol W S spasi E H L roda
   mouse cubit, garis kuning, pin, sinyal, aturan berhenti,
   tutup tombol dan fokus balik; Kredit atribusi OpenStreetMap
   contributors 21 piksel dengan ODbL Geofabrik Overpass, tutup
   Escape; layar mengemudi bersih tanpa legenda petunjuk
   atribusi, atribusi kecil peta rute dan Jelajahi tetap dua.
   Penumpang Jakarta Kota ke Bekasi mendekat 50 meter, di
   toleransi masih jalan, dan diam di luar toleransi semuanya
   tanpa pil; berhenti pas Jayakarta tombol hijau Buka pintu 100
   persen nongol, E sekali bar 8 detik ditunggu beneran, W dan
   slider gas selama bar tidak menggerakkan kereta, E di tengah
   bar tidak menutup atau memendekkan, bar habis pintu tutup
   sendiri tombol hilang lalu langsung gas W jalan tanpa E
   kedua; stasiun kedua ketuk sekali tutup sendiri gas jalan;
   barang lewat stasiun antara tanpa pil dan E dijawab langsung
   ke Bekasi, pintu gerbong 10 detik bar habis gas jalan, di
   tujuan beneran panel sampai muncul sendiri; campur 9 detik,
   lokomotif saja dan KRL tutup sendiri gas jalan; L mematikan
   dan menyalakan lampu sama dengan tombol panel; HP tegak
   390x844 dan miring bar dan gas jalan; regresi pil sinyal,
   zoom tombol dan roda, frame Manggarai Jatinegara dites
   headless, tanpa pageerror. Screenshot menu, Panduan, Kredit,
   mendekat bersih, siap hijau, bar, dan HP diperiksa.
   Belum push, menunggu kata Agus.

### Irisan E. Hasil, uang, XP, simpan, kereta paket, dua kepala. DI SPACE, MENUNGGU AGUS

Dikerjakan barengan tambah lokomotif atas kata Agus
13 Desember 2026, di Space dulu, belum push dan repo belum
disinkronkan. Agus cek bersih, baru push sekali.

1. Delapan kereta paket dari lembar Gemini Agus, dipotong tiap
   baris jadi satu sprite utuh dua gerbong menyatu, latar
   magenta dibuang bersih, sisa magenta pekat nol piksel hasil
   hitung: KRL seri 7000 hijau kuning, KRL seri 8500 biru
   putih, KRL CLI-125 putih merah, LRT Jabodebek putih merah,
   LRT Jakarta putih biru, MRT Jakarta Ratangga, Whoosh
   KCIC400AF hidung runcing, KA Bandara Soetta. Tab kereta
   sekarang Uap, Diesel, KRL, LRT, MRT, Kereta Cepat; DMU
   lama masuk KRL. Kata Agus kereta ini jadi paket, tidak
   mungkin Whoosh bawa hasil ternak: standarnya penumpang
   saja, langsung pilih rute seperti KRL JR 205, gerbong
   tertinggal dan kepala kedua dilepas. Angka permainan
   berjenjang: KRL 7000 95 km/jam Rp3 juta level 2, 8500
   Rp4,5 juta level 3, LRT Jakarta Rp5,2 juta level 3, LRT
   Jabodebek Rp6,5 juta level 4, CLI-125 dan KA Bandara
   110 km/jam level 5, MRT 300 penumpang Rp10,5 juta level 5,
   Whoosh paling mahal Rp18 juta level 6 dan paling cepat
   180 km/jam. 180 itu angka dunia game yang dipadatkan,
   bukan 350 aslinya, supaya ngerem ke garis kuning masih
   bisa; rem paket lebih galak, Whoosh paling galak. Di game
   ini LRT, MRT, dan Whoosh jalan di rel Jabodetabek yang ada
   dan berhenti seperti kereta penumpang lain.
2. Mode custom bebas, keputusan Agus di hari yang sama: saklar
   Mode Bebas di menu utama, standarnya mati. Agus menyalakan
   sendiri, semua paket termasuk Whoosh MRT LRT KRL bisa bawa
   gerbong kategori apa saja termasuk tambang dan ternak,
   layar gerbong terbuka, Kereta Acak ikut jalan, tarikan dan
   batas gerbong paketnya ada di data (Whoosh 340 ton maks 5,
   MRT 300 maks 5, LRT 190 sampai 200 maks 4). Paket badannya
   sendiri bawa penumpang, jadi ditambah gerbong barang
   jadinya campur: berhenti stasiun antara, pintu penumpang
   plus bongkar, beratnya beneran berpengaruh ke fisika,
   bayarannya ikut naik. Saklar dimatikan balik realistis dan
   gerbong paket dilepas. Pilihannya tersimpan di perangkat.
3. Panel Rute Selesai susunan Drive: Berhenti selesai dan
   daftar nilai tiap stasiun, Ketepatan berhenti persen,
   Bonus sinyal persen dengan sinyal yang dipatuhi, Total
   uang Rupiah dan XP, naik level kalau naik, Lanjut rute
   baru rangkaian sama dari stasiun tujuan, Putar balik dan
   jalan pulang dari irisan D, Keluar ke menu. Bayaran dan XP
   layar rute angka penuhnya; yang masuk dihitung dari
   berhenti selesai, ketepatan garis kuning, dan bonus sinyal.
   Rapi semua dapat bonus sinyal 15 persen uang dan 10 persen
   XP. Contoh hasil tes Jakarta Kota ke Gambir CC 201 dua K3:
   rapi 5 dari 5 Rp419.500 dan 627 XP, melewatkan Mangga
   Besar 4 dari 5 Rp362.500 dan 560 XP. Hadiah masuk sekali
   saja walau dialog balik arah dibatalkan.
4. Uang, XP, level, kepemilikan, Mode Bebas,
   dan zoom terakhir tersimpan di perangkat di
   `assets/js/simpan.js`, tanpa akun. Level selalu dihitung
   dari XP: level 2 di 1.500, 3 di 3.500, 4 di 6.000, 5 di
   9.000, 6 di 12.500. Pil kanan atas Level dengan bar XP dan
   uang; jutaan disingkat di pil saja supaya muat di HP, harga
   dan hasil rute angka penuh. Awal main CC 201 dan empat
   model gerbong, K3 Ekonomi, Boks Kayu, Van Sayur Bogor,
   Gerbong Domba, uang Rp0 level 1.
5. Beli lokomotif dan gerbong pakai uang hasil rute, kunci
   level kartu dan tujuan. Kartu yang belum dibeli berlabel
   harga atau Lvl, tetap bisa dipratinjau, tombol hijau besar
   jadi tombol belinya supaya di HP miring tetap kelihatan,
   alasannya ditulis kalau level atau uang belum cukup.
   Gerbong dibeli sekali per model di kartunya, kategori awal
   Rp350 sampai 600 ribu level 1, tambang dan bangunan level
   2, bubuk dingin kendaraan level 3, kimia bahan bakar khusus
   level 4, Panorama Nusantara Rp1,5 juta. Kereta Acak cuma
   menyusun gerbong yang sudah dimiliki, kategori yang belum
   punya gerbong pilnya mati. Tujuan Tangerang level 2 dan
   Cikarang level 3 seperti data lama, terbuka begitu level
   pemain cukup.
6. Double heading, kepala lagi nomor 1 kata Agus: langkah
   Kereta kedua. Awalnya dibeli Rp6 juta level 4 uang hasil
   rute, lalu dikoreksi Agus 14 Desember 2026 jadi gamepass
   beneran, lihat Koreksi gamepass di bawah. Dua
   lokomotif uap atau diesel berurutan di depan, model sama
   boleh, tarikan gabungan, gerbong boleh tiga lebih banyak,
   kecepatan rangkaian ikut kepala terlambat, kereta paket
   tidak bisa. Contoh tes CC 206 tambah CC 201 tarikan 740
   ton maks 9 gerbong maks 90 km/jam; enam gerbong batubara
   gas penuh 20 detik satu kepala 64,4 km/jam, dua kepala
   82,6 km/jam. Digambar dua kepala di layar gerbong, dunia
   mengemudi, dan panel hasil; putar balik menyebut dua
   kepalanya dan rangkaian pulang utuh.
7. Tes main sendiri Playwright, 28 tambah 9 tambah 12 lolos
   tanpa pageerror: pemain baru dari UI menu, diesel, gerbong,
   rute Jakarta Kota ke Gambir dikemudikan di fisika aslinya
   berhenti semua garis kuning sinyal dan pintu, panel angka
   dihitung ulang mandiri dan cocok, muat ulang uang XP level
   zoom tetap, Lanjut dan Keluar, naik level, stasiun
   terlewat bayaran turun, beli D 52 Gerbong Sapi dan Whoosh
   uang berkurang persis, kunci level kartu dan tujuan,
   Whoosh standar tidak bisa gerbong ternak dan 180 km/jam
   rem sampai berhenti, sembilan paket semua jalan, double
   heading lewat UI dan fisika dua kepala, 9 gerbong muat,
   Kereta Acak cuma milik, Mode Bebas mati nyala dari saklar
   menu, Whoosh sapi batubara nikel selesai rute campur,
   muat ulang pilihan tetap, dimatikan balik realistis.
   Regresi menu Jelajahi rute sinyal pintu E sekali, frame
   Manggarai Jatinegara headless 45 sampai 56 fps, HP tegak
   dan miring. Screenshot menu saklar, depo Whoosh, gerbong,
   panel hasil, Whoosh jalan, dua kepala, KRL, dan HP
   diperiksa. Catatan jujur: panel kanan HP miring pendek,
   statistik bawahnya bisa digulir di dalam panel, tombol
   hijau beli tetap kelihatan; paket satu sprite utuh jadi
   di lengkung putar tersempit badannya kaku seperti satu
   kendaraan panjang. Belum push, menunggu kata Agus.

### Tambahan Mode Developer. DI SPACE, MENUNGGU AGUS

Kata Agus 13 Desember 2026 sesudah irisan E: kayak di awal
kayak Panduan, Kredit, tambahin Mode Developer, kalau nyala
full akses level max. Di Space dulu, belum push dan repo belum
disinkronkan, dokumen ini saja yang diperbarui.

1. Saklar Mode Developer di menu utama di barisan Panduan,
   Mode Bebas, Kredit. Nyala kuning, Mode Bebas tetap hijau.
   Pil Level di semua layar bertanda DEV kuning, LEVEL MAX,
   bar XP penuh, Rp tak terbatas; menu utama tandanya
   saklarnya sendiri. Penjelasannya masuk Panduan.
2. Full aksesnya satu tempat di `assets/js/simpan.js`: fungsi
   kepemilikan lokomotif, gerbong, dan double heading serta
   kunci level yang membuka, level max 99 di belakang layar
   jauh di atas kunci tertinggi Whoosh level 6. Jadi kartu
   kereta dan gerbong tanpa harga dan gembok, langkah Kereta
   kedua terbuka, Kereta Acak 13 kategori, dadu semua kereta,
   tujuan Tangerang dan Cikarang terbuka, tidak ada tombol
   beli yang bisa mengurangi uang. Mode Bebas bisa sekalian:
   Whoosh bawa sapi dan batubara.
3. Simpanan normal aman karena kemajuannya tidak pernah
   diubah: saklar developer di kunci perangkat terpisah,
   beli mati selama developer, panel Rute Selesai tetap
   menunjukkan uang dan XP rute itu tapi tidak memasukkannya
   ke simpanan dan catatannya bilang begitu. Yang tetap
   tersimpan selama developer cuma zoom dan saklar Mode
   Bebas, pilihan tampilan pemain. Dimatikan balik persis,
   gerbong dan kepala kedua yang belum dibeli dilepas dari
   rangkaian supaya tidak ikut jalan di main normal,
   lokomotif yang belum dibeli balik jadi pratinjau dengan
   tombol beli terkunci, tujuan terkunci tombol Mulainya
   mati sendiri.
4. Tes main sendiri Playwright 39 lolos tanpa pageerror,
   dari simpanan normal khas level 2 Rp1.234.500 1.600 XP
   D 52 dan Restorasi sudah dibeli: nyala 14 dari 14 kereta
   dan 65 dari 65 gerbong terbuka, Whoosh lewat UI langsung
   Rute, dua kepala CC 206 tarikan 860 ton maks 9 gerbong,
   batubara dan Panorama, Kereta Acak 13 kategori, Cikarang
   dan Tangerang terbuka, dikemudikan dan rute diselesaikan
   Rp1.446.500 dan 2.802 XP tidak masuk simpanan, simpanan
   normal byte sama persis sesudah nyala, sesudah hasil rute,
   dan sesudah dimatikan. Developer tambah Mode Bebas Whoosh
   sapi batubara, muat ulang dua-duanya tetap nyala,
   dimatikan dan muat ulang normal utuh, hadiah dan beli
   normal jalan lagi. Screenshot menu, Whoosh, dua kepala,
   rute, mengemudi, hasil, HP tegak dan miring diperiksa;
   pil DEV HP tegak dirapatkan supaya bar atas tidak meluber.
   Belum push, menunggu kata Agus.

### Koreksi gamepass double heading. DI SPACE, MENUNGGU AGUS

Kata Agus 14 Desember 2026: gamepass tidak bisa dibeli dari
uang di in game. Pilihannya nomor 2, dikunci terus sampai ada
pembayaran uang asli di Google Play, kecuali Mode Developer
nyala bisa akses. Di Space dulu, belum push.

1. Langkah Kereta kedua tampil bergembok bertanda Gamepass,
   panelnya pil kuning Gamepass terkunci dan keterangannya:
   tidak bisa dibeli pakai uang dalam game dan tidak terbuka
   dari level, pembayaran uang asli nanti di Google Play,
   jalurnya belum ada. Tidak ada harga Rupiah dan tidak ada
   tombol beli apa pun. Kartu lokomotif di situ cuma
   pratinjau contoh tarikan, tidak pernah terpasang.
2. Kuncinya satu tempat di `assets/js/simpan.js`:
   `punyaDoubleHeading()` cuma Mode Developer. Harga dan
   level double heading dihapus dari data, fungsi belinya
   dihapus, kepemilikannya tidak ada lagi di simpanan normal
   dan simpanan lama yang sempat menulisnya diabaikan. Jadi
   uang dan level berapa pun tidak bisa membukanya. Panduan
   diperbarui kata yang sama.
3. Mode Developer nyala full akses seperti sebelumnya: dua
   kepala uap atau diesel, tarikan gabungan, gerbong tiga
   lebih banyak. Dimatikan kepala kedua dilepas dan
   terkunci lagi, simpanan normal tidak disentuh.
4. Tes main sendiri di Chromium 18 lolos dari simpanan khas
   level 43, Rp999.000.000, dan doubleHeading lama true:
   normal tetap terkunci bertanda Gamepass tanpa tombol beli
   dan tanpa Rupiah di panel, klik kartu CC 201 tidak
   memasang kepala kedua, tarikan tetap 430 ton maks 6
   gerbong; developer nyala CC 206 tambah CC 201 terpasang
   740 ton maks 9 gerbong maks 90 km/jam dan lanjut layar
   gerbong; dimatikan kepala kedua dilepas, terkunci lagi,
   simpanan normal byte sama persis. Screenshot layar Kereta
   kedua terkunci diperiksa. Belum push, menunggu kata Agus.

### Irisan F. Peta mengemudi dan Jelajahi bebas

1. Peta asli besar saat mengemudi: garis rute, posisi, Next, zoom,
   pusatkan, cari stasiun.
2. Jelajahi bebas: ketuk stasiun nama tampil, cari stasiun.
3. Tes: peta mengikuti kereta, Next berubah sesudah berhenti. Push.

### Irisan G. Poles akhir

1. Layar muat DATA GAME ASSETS, suara kereta klakson rem.
2. Tes penuh HP miring tegak dan layar Agus, perbaiki temuan Agus.
3. Push terakhir, README status diperbarui, link live diverifikasi.
