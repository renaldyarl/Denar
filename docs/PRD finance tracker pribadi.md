# PRD Denar

Dec 18, 2026 · @renal

## Ringkasan

Denar adalah aplikasi Android untuk mencatat keuangan pribadi satu orang. Fitur intinya jatah belanja harian dari budget bulanan dan kalender pengingat pembayaran. Transaksi non-tunai tercatat otomatis dari notifikasi bank dan e-wallet, dan semua data tersimpan di HP tanpa iklan.

### Masalah

- App pencatat gratis memasang iklan, atau mengunci fitur inti seperti beberapa budget, export, dan sinkronisasi di versi premium.
- Belum ada app gratis yang membagi budget bulanan menjadi jatah belanja harian.
- Tagihan, langganan, utang, dan pemasukan pasti tidak terkumpul di satu kalender dengan pengingat.
- Belum ada app yang bisa membaca transaksi dari bank dan e-wallet lokal. Semua harus dicatat manual, jadi kebiasaan mencatat gampang putus.

### Tujuan

- Setiap hari tahu batas belanja hari itu, dihitung dari sisa budget bulan ini.
- Tidak ada tagihan, langganan, atau cicilan yang telat dibayar.
- Usaha mencatat minimal: input manual maksimal 5 detik, transaksi non-tunai tercatat otomatis.
- Data sepenuhnya milik sendiri: tersimpan lokal, bisa di-backup, dan tidak dikirim ke pihak ketiga.

### Di luar cakupan

- Rilis ke Play Store atau App Store.
- Versi iPhone, karena butuh Apple Developer Program berbayar.
- Multi-user, akuntansi usaha, dan pelacakan investasi.
- Koneksi langsung ke API bank, karena tidak praktis untuk pemakaian perorangan.

### Kebutuhan inti

Tiga kebutuhan yang belum dipenuhi app gratis jadi prioritas Denar: jatah harian dari budget bulanan, kalender pengingat untuk pembayaran dan pemasukan, serta pencatatan utang-piutang.

### Nama

Nama Denar diambil dari denarius, koin perak Romawi yang kira-kira setara upah kerja sehari. Ini sejalan dengan fitur jatah harian dan tampilan app yang serba perak.

## Konteks pemakaian

Denar dipakai satu orang, khusus di HP Android. Versi iPhone tidak dibuat karena butuh Apple Developer Program berbayar.

| Aspek | Keputusan |
| --- | --- |
| Pengguna | 1 orang, tanpa login di v1 |
| Perangkat utama | Android, di-install sebagai APK dari development build |
| Perangkat sekunder | Tidak ada. Versi iPhone di luar cakupan |
| Sumber uang | Bank: myBCA, Livin’, Jago, SeaBank. E-wallet: GoPay, ShopeePay, DANA. Ditambah uang tunai |
| Mata uang | Rupiah saja dan USD |
| Koneksi | Offline penuh di v1 |

Pola transaksi yang harus ditangani dengan benar:

- Belanja kecil harian (makan, kopi, transport) yang jumlahnya banyak dan nominalnya kecil.
- Top-up GoPay, ShopeePay, atau DANA dari rekening bank. Ini dicatat sebagai transfer antar akun, bukan pengeluaran.
- Tarik tunai, yang juga transfer dari bank ke akun tunai.
- Biaya admin transfer, yang dicatat sebagai pengeluaran terpisah.
- Transaksi dalam USD, yang dicatat di akun ber-mata uang USD.

## Metrik sukses

App dianggap berhasil kalau masih dipakai setiap hari setelah 30 hari dan saldonya cocok dengan saldo asli. Semua angka di bawah ini target awal yang bisa diubah.

| Metrik | Target | Cara cek |
| --- | --- | --- |
| Dipakai rutin | 30 hari berturut-turut | Ada transaksi tercatat setiap hari |
| Belanja sesuai jatah | Minimal 20 hari per bulan di bawah jatah harian | Riwayat jatah harian di akhir bulan |
| Tagihan tepat waktu | 0 tagihan telat per bulan | Semua jadwal pembayaran ditandai lunas sebelum jatuh tempo |
| Kelengkapan catatan | Selisih saldo < Rp50.000 per akun di akhir bulan | Bandingkan saldo app dengan saldo di m-banking dan e-wallet |
| Kecepatan input manual | ≤ 5 detik dari buka app sampai tersimpan | Diukur sendiri untuk 10 transaksi |
| Tercatat otomatis (v1.1) | ≥ 70% transaksi non-tunai | Hitung transaksi dengan sumber notifikasi dibagi total transaksi non-tunai |

## Daftar fitur

MVP berisi 11 fitur, termasuk dua kebutuhan inti: jatah harian dari budget bulanan dan kalender pengingat. Auto-capture dari notifikasi menyusul di v1.1, setelah MVP dipakai dua minggu.

| Fitur | Fungsi | Prioritas |
| --- | --- | --- |
| Akun dan saldo | Akun bank, e-wallet, dan tunai dengan saldo awal dan mata uang (IDR atau USD). Saldo dihitung dari transaksi | MVP |
| Catat cepat | Form langsung fokus ke nominal. Akun dan kategori terisi dari kebiasaan | MVP |
| Transfer antar akun | Top-up, tarik tunai, pindah dana, termasuk IDR ke USD. Tidak dihitung sebagai pengeluaran | MVP |
| Kategori custom | Kategori dan subkategori yang diatur sendiri | MVP |
| Budget bulanan dan jatah harian | Budget per bulan kalender, dibagi jadi jatah belanja per hari yang dihitung ulang setiap hari | MVP |
| Kalender dan pengingat | Jadwal langganan, tagihan, cicilan, utang, dan pemasukan pasti, dengan notifikasi sebelum jatuh tempo | MVP |
| Dashboard | Jatah hari ini, sisa budget, saldo per akun, jadwal terdekat, pengeluaran per kategori | MVP |
| Riwayat dan pencarian | Daftar transaksi per hari, filter, dan cari catatan | MVP |
| Rekonsiliasi saldo | Masukkan saldo asli, app membuat transaksi penyesuaian sebesar selisihnya | MVP |
| Backup dan restore | Export ke JSON/CSV dan import kembali | MVP |
| Kunci app | Biometrik atau PIN, plus mode sembunyikan saldo | MVP |
| Auto-capture notifikasi | Baca notifikasi dari 7 app bank dan e-wallet, lalu ubah jadi draft transaksi. Android saja | v1.1 |
| Inbox konfirmasi | Draft dari notifikasi dicek dulu sebelum disimpan | v1.1 |
| Aturan kategori otomatis | Merchant atau kata kunci tertentu langsung masuk ke kategori tertentu | v1.1 |
| Budget per kategori | Batas per kategori di dalam budget bulanan, dengan peringatan di 80% dan 100% | v1.1 |
| Utang-piutang dan split bill | Catat siapa berutang berapa kepada siapa. Jatuh tempo pelunasan masuk ke kalender | v1.1 |
| Sinkron ke kalender HP | Jadwal di Denar ikut muncul di Google Calendar | v1.1 |
| Sync dan backup server | Backend self-host untuk backup otomatis dan pindah HP tanpa kehilangan data | v2 |
| Input bahasa natural | Ketik “kopi 25k gopay”, lalu diurai jadi transaksi oleh LLM | v2 |
| Laporan tren | Grafik pengeluaran dan cash flow per bulan | v2 |
| Target tabungan | Target nominal dan tanggal, progresnya diambil dari akun tertentu | v2 |
| Widget home screen | Jatah hari ini dan quick add langsung di home screen | v2 |
| Scan struk | Foto struk diubah jadi transaksi | Nanti |
| Import mutasi | Import file CSV atau PDF mutasi rekening | Nanti |

## Kebutuhan fungsional MVP

Setiap fitur MVP dianggap selesai kalau semua kriteria di bawahnya terpenuhi di HP Android.

### Akun dan saldo

- Akun bisa dibuat, diubah, dan diarsipkan, dengan isian nama, tipe (bank, e-wallet, tunai), mata uang (IDR atau USD), saldo awal, ikon, dan warna.
- Saldo akun selalu dihitung dari saldo awal ditambah semua transaksinya, tidak disimpan sebagai angka yang diedit manual.
- Akun yang diarsipkan hilang dari form input, tapi riwayatnya tetap ada.

### Catat cepat

- Dari layar utama, satu tap membuka form dengan kursor langsung di nominal.
- Keypad nominal punya tombol “000”, dan input “25k” atau “25rb” dibaca sebagai 25.000.
- Akun default adalah akun terakhir dipakai, dan kategori disarankan dari transaksi serupa sebelumnya.
- Tanggal default adalah saat ini dan bisa diubah. Transaksi bisa diedit atau dihapus setelah disimpan.

### Transfer antar akun

- Transfer punya akun asal, akun tujuan, nominal, dan biaya admin opsional.
- Transfer antar mata uang menyimpan nominal keluar dan nominal masuk, jadi kursnya tercatat dari transaksi itu.
- Transfer tidak masuk ke total pengeluaran maupun pemasukan.
- Biaya admin disimpan sebagai pengeluaran terpisah di kategori Biaya admin, tertaut ke transfernya.

### Kategori custom

- Kategori punya tipe pengeluaran atau pemasukan, ikon, dan satu level subkategori.
- Kategori yang sudah dipakai hanya bisa diarsipkan, tidak bisa dihapus.
- Saat pertama kali dibuka, app menyediakan kategori bawaan yang bisa diubah.

### Budget bulanan dan jatah harian

- Budget diisi per bulan kalender, berlaku dari tanggal 1 sampai akhir bulan. Budget bulan lalu bisa disalin dengan satu tap.
- Jadwal pengeluaran di kalender (langganan, tagihan, cicilan) dipisahkan dulu dari budget, supaya jatah harian hanya untuk belanja harian.
- Jatah hari ini dihitung ulang setiap hari dari sisa budget dibagi sisa hari. Belanja lebih hari ini membuat jatah besok mengecil, dan sebaliknya.
- Notifikasi muncul saat pemakaian hari ini mencapai 80% dan 100% dari jatah.
- Pengeluaran bisa ditandai di luar budget, misalnya biaya darurat, supaya tidak memotong jatah.
- Pengeluaran dalam USD dihitung ke rupiah memakai kurs dari pengaturan.

Rumus jatah harian:

```latex
\text{jatah hari ini} = \frac{B - T - P}{H}
```

B adalah budget bulanan, T total jadwal pengeluaran bulan ini, P pengeluaran harian sebelum hari ini, dan H sisa hari termasuk hari ini. Contohnya, budget Rp3.000.000, jadwal Rp600.000, dan sampai 10 Desember sudah belanja Rp900.000. Pada 11 Desember sisa harinya 21, jadi jatah hari itu sekitar Rp71.400.

### Kalender dan pengingat

- Setiap jadwal punya tipe (langganan, tagihan, cicilan, utang, pemasukan pasti), nama, nominal, akun, kategori, tanggal jatuh tempo, dan pengulangan (sekali, mingguan, bulanan, tahunan).
- Kalender bulanan menandai tanggal yang punya jadwal, dan dashboard menampilkan jadwal 7 hari ke depan.
- Notifikasi lokal muncul H-3 dan pada hari jatuh tempo. Waktunya bisa diatur per jadwal dan tetap jalan tanpa internet.
- Tombol Tandai lunas atau Sudah diterima membuat transaksi dari data jadwal. Nominalnya masih bisa diubah sebelum disimpan.
- Jadwal yang lewat jatuh tempo tapi belum lunas ditandai terlambat sampai diselesaikan.
- Pemasukan pasti seperti gaji tampil di kalender, tapi tidak menambah budget bulanan secara otomatis.

### Dashboard

- Bagian paling atas menampilkan jatah hari ini, yang sudah terpakai, dan sisanya.
- Di bawahnya ada sisa budget bulan ini, saldo per akun, dan jadwal jatuh tempo 7 hari ke depan.
- Menampilkan 5 kategori dengan pengeluaran terbesar bulan ini, dibanding bulan lalu.

### Riwayat dan pencarian

- Transaksi dikelompokkan per hari, lengkap dengan total harian.
- Bisa difilter berdasarkan akun, kategori, tipe, dan rentang tanggal, serta dicari dari teks catatan.

### Rekonsiliasi saldo

- Pengguna memasukkan saldo asli sebuah akun, lalu app membuat transaksi penyesuaian sebesar selisihnya.
- Transaksi penyesuaian ditandai khusus dan tidak masuk ke laporan pengeluaran.

### Backup dan restore

- Export semua data ke JSON (lengkap) dan transaksi ke CSV, lalu dibagikan lewat share sheet, misalnya ke Google Drive.
- Import JSON memulihkan semua data, setelah versi skemanya dicek.
- App mengingatkan untuk backup kalau sudah lebih dari 7 hari sejak backup terakhir.

### Kunci app

- App meminta biometrik atau PIN perangkat saat dibuka, dan setelah di background lebih dari 1 menit.
- Mode sembunyikan saldo mengganti semua nominal dengan titik sampai disentuh.

## Kebutuhan non-fungsional

Semua fitur MVP harus jalan tanpa internet, dan tidak ada data yang keluar dari HP kecuali lewat backup yang dibuat sendiri.

| Aspek | Kebutuhan |
| --- | --- |
| Offline | Semua fitur MVP dan v1.1 jalan tanpa koneksi |
| Performa | Cold start di bawah 2 detik di HP kelas menengah. Daftar 10.000 transaksi tetap lancar di-scroll |
| Akurasi nominal | Nominal disimpan sebagai integer dalam satuan terkecil (rupiah untuk IDR, sen untuk USD), tidak pernah sebagai float |
| Privasi | Tidak ada analytics, iklan, atau SDK pihak ketiga yang mengirim data |
| Notifikasi mentah | Hanya dari app yang ada di allowlist, dan dihapus otomatis setelah 30 hari |
| Keamanan | Kunci app dengan biometrik. Enkripsi database dengan SQLCipher dipertimbangkan setelah MVP |
| Migrasi skema | Setiap perubahan skema lewat file migrasi berversi, supaya data lama tidak hilang saat update |
| Waktu | Disimpan sebagai ISO UTC, ditampilkan dalam WIB |
| Siap sync | ID memakai UUID, dan setiap tabel punya kolom updated\_at serta deleted\_at (soft delete) sejak v1, supaya sync di v2 tidak perlu mengubah skema |

## Arsitektur sistem

Arsitekturnya local-first. App membaca dan menulis langsung ke SQLite di HP, jadi v1 tidak punya server sama sekali.

*Diagram: Semua data tinggal di HP; backend baru masuk di v2 (arsitektur sistem · app inti, auto-capture, dan rencana v2)*

Kolom kiri adalah inti MVP. Kolom tengah adalah alur auto-capture v1.1, yang hasilnya selalu lewat inbox dulu sebelum masuk database.

### Alur auto-capture (v1.1)

1. App m-banking atau e-wallet memunculkan notifikasi transaksi.
2. NotificationListenerService menangkap notifikasi itu, mengecek apakah app-nya ada di allowlist, lalu menyimpan teks mentahnya ke antrean native. Langkah ini tetap jalan walau app sedang ditutup.
3. Saat app dibuka, isi antrean dipindahkan ke tabel notification\_events.
4. Parser mencocokkan teks dengan template app tersebut untuk mengambil nominal, merchant, dan arah uang (masuk atau keluar).
5. Aturan kategori menebak kategorinya, lalu draft muncul di inbox. Notifikasi yang gagal diurai tetap masuk dengan status perlu dicek.
6. Setelah dikonfirmasi, draft disimpan sebagai transaksi dengan source notification.

### Fase sync (v2)

- Semua tabel sudah memakai UUID, updated\_at, dan deleted\_at sejak v1, jadi sync cukup mengirim baris yang berubah sejak sync terakhir.
- Konflik diselesaikan dengan aturan last-write-wins per baris, karena penggunanya hanya satu orang.
- Backend juga jadi tempat memanggil LLM untuk input bahasa natural, supaya API key tidak tersimpan di HP.

## Data model

Semua uang bergerak lewat satu tabel transactions. Saldo akun tidak disimpan, tapi dihitung dari tabel itu. Semua tabel juga punya id (UUID), created\_at, updated\_at, dan deleted\_at.

| Tabel | Kolom utama | Catatan |
| --- | --- | --- |
| accounts | name, type (bank, ewallet, cash), currency (IDR, USD), opening\_balance, color, icon, archived\_at | Saldo = opening\_balance + jumlah transaksi akun itu |
| categories | name, kind (expense, income), parent\_id, icon, archived\_at | Subkategori satu level lewat parent\_id |
| transactions | kind (expense, income, transfer, adjustment), amount, to\_amount, account\_id, to\_account\_id, category\_id, note, occurred\_at, source, excluded\_from\_budget, linked\_id, schedule\_id, debt\_id, notification\_id | amount dalam satuan terkecil mata uang akunnya. to\_account\_id dan to\_amount hanya untuk transfer. source berisi manual, notification, schedule, atau import |
| budgets | month (YYYY-MM), amount, category\_id | Baris tanpa category\_id adalah budget bulanan total. Baris dengan category\_id adalah budget per kategori (v1.1) |
| schedules | type (subscription, bill, installment, debt, income), name, amount, account\_id, category\_id, due\_date, repeat (once, weekly, monthly, yearly), remind\_days\_before, calendar\_event\_id | Isi kalender. Saat ditandai lunas, membuat transaksi dengan schedule\_id. calendar\_event\_id untuk sinkron ke kalender HP (v1.1) |
| debts | person, direction (owe, owed), principal, currency, due\_date, settled\_at | Utang-piutang (v1.1). Setiap pembayaran dicatat sebagai transaksi dengan debt\_id |
| notification\_events | package\_name, title, body, posted\_at, status (new, parsed, confirmed, ignored, failed), draft\_json | Isi inbox. Dihapus otomatis setelah 30 hari |
| parse\_templates | package\_name, pattern, amount\_group, merchant\_group, direction, account\_id, enabled | Template regex untuk myBCA, Livin’, Jago, SeaBank, GoPay, ShopeePay, dan DANA |
| category\_rules | match\_type (merchant, keyword), match\_value, category\_id, priority | Dipakai parser dan form catat cepat untuk menebak kategori |
| settings | key, value | Misalnya kurs USD ke IDR dan waktu backup terakhir |

Rumus saldo per akun:

```latex
\text{saldo} = \text{opening\_balance} + \sum \text{income} - \sum \text{expense} - \sum \text{transfer keluar} + \sum \text{transfer masuk} + \sum \text{adjustment}
```

## Tech stack

Stack utamanya Expo dengan TypeScript, supaya skill React langsung terpakai, dengan target build Android saja.

| Layer | Pilihan | Alasan |
| --- | --- | --- |
| Framework | Expo (React Native) + TypeScript | Skill React terpakai, iOS tetap bisa ditambah nanti tanpa tulis ulang |
| Navigasi | Expo Router | Routing berbasis file, mirip web |
| Database lokal | expo-sqlite + Drizzle ORM + drizzle-kit | Type-safe, migrasi berversi, ada live query untuk UI |
| State UI | Zustand | Data utama sudah dari database, jadi cukup untuk state ringan |
| Form | react-hook-form + zod | Validasi nominal dan isian form |
| Daftar panjang | FlashList | Riwayat ribuan transaksi tetap lancar |
| Grafik | react-native-gifted-charts | Cukup untuk chart batang dan donat di dashboard |
| Tampilan kalender | react-native-calendars | Kalender bulanan dengan penanda di tanggal yang punya jadwal |
| Pengingat | expo-notifications | Notifikasi lokal terjadwal untuk jatuh tempo dan jatah harian, jalan tanpa internet |
| Kalender HP (v1.1) | expo-calendar | Menulis jadwal ke Google Calendar |
| Kunci app | expo-local-authentication + expo-secure-store | Biometrik, dan tempat menyimpan PIN atau kunci |
| Backup | expo-file-system + expo-sharing + expo-document-picker | Tulis file export, bagikan, lalu pilih file untuk restore |
| Auto-capture (v1.1) | Expo Module custom berbahasa Kotlin dengan NotificationListenerService | Butuh development build, tidak jalan di Expo Go |
| Build Android | EAS Build atau `npx expo run:android` | APK Android tanpa biaya |
| Distribusi | APK di-install langsung ke HP | Tidak lewat Play Store, jadi tanpa biaya dan proses review |
| Backend (v2) | NestJS + PostgreSQL, self-host dengan Docker | Stack yang sudah dikuasai. ASP.NET Core bisa jadi alternatif kalau mau sekalian latihan .NET |
| LLM parsing (v2) | API LLM yang dipanggil dari backend | API key tidak tersimpan di HP |

## Roadmap

Pengerjaan dibagi lima tahap. Tahap berikutnya baru dimulai setelah syarat selesai tahap sebelumnya terpenuhi. Tidak ada tenggat, karena ini proyek pribadi.

1. **M0 Fondasi.** Setup Expo, TypeScript, Expo Router, Drizzle dengan migrasi, dan tema dasar.
   - Selesai kalau development build bisa ter-install dan dibuka di HP Android.
2. **M1 MVP.** Sebelas fitur MVP, termasuk jatah harian dan kalender pengingat.
   - Selesai kalau app dipakai harian selama 2 minggu, selisih saldo di bawah Rp50.000 per akun, dan tidak ada tagihan yang terlewat.
3. **M2 Auto-capture (v1.1).** Notification listener, inbox, aturan kategori, budget per kategori, utang-piutang, dan sinkron ke kalender HP. Parser dimulai dari 3 app yang paling sering dipakai, lalu menyusul sisanya.
   - Selesai kalau minimal 70% transaksi non-tunai masuk lewat notifikasi.
4. **M3 Sync.** Backend self-host dan backup otomatis ke server.
   - Dimulai kalau backup manual mulai terasa merepotkan.
5. **M4 Fitur v2 lainnya.** Input bahasa natural, laporan tren, target tabungan, dan widget home screen.

## Risiko dan open questions

Risiko terbesarnya ada di auto-capture, karena app ini bergantung pada format notifikasi dari app lain yang bisa berubah kapan saja.

| Risiko | Dampak | Mitigasi |
| --- | --- | --- |
| Format notifikasi bank atau e-wallet berubah | Parser gagal, transaksi tidak tercatat | Template regex bisa diedit dari dalam app. Notifikasi yang gagal diurai tetap masuk inbox dengan status perlu dicek |
| Notifikasi tidak lengkap, misalnya tanpa nominal atau merchant | Draft tidak bisa dibuat | Pilih app yang notifikasinya lengkap. Sisanya dicatat manual |
| Android mematikan listener demi hemat baterai | Notifikasi terlewat | Minta pengecualian dari battery optimization, dan tampilkan status listener di app |
| Satu transaksi memunculkan dua notifikasi, misalnya top-up GoPay dari myBCA | Pengeluaran tercatat dobel | Deteksi nominal sama dalam rentang 2 menit, lalu tawarkan untuk digabung jadi transfer |
| HP rusak atau hilang | Semua data hilang | Pengingat backup mingguan dan backup ke Google Drive |
| Listener bisa membaca semua notifikasi | Data pribadi lain ikut tersimpan | Hanya simpan notifikasi dari app di allowlist, dan hapus otomatis setelah 30 hari |
| Proyek berhenti di tengah jalan | App tidak pernah dipakai | MVP dibuat kecil dan langsung dipakai sebelum menambah fitur |

Open questions:

- [ ] Dari 7 app (myBCA, Livin’, Jago, SeaBank, GoPay, ShopeePay, DANA), mana 3 yang paling sering dipakai untuk didahulukan di parser?
- [ ] Kumpulkan contoh teks notifikasi transaksi dari setiap app sebagai bahan template parser.
- [ ] Jadwal pengeluaran dipisahkan dari jatah harian, atau ikut dibagi rata per hari?
- [ ] Kurs USD diisi manual, atau diambil otomatis saat online?
