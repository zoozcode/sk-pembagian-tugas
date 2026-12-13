# Jurnal Kegiatan Tenaga Kependidikan SMKN 1 Jepara

Aplikasi web untuk mencatat kegiatan harian tenaga kependidikan (Tata Usaha) dan tenaga outsourcing. Anggota mengisi jurnal setiap hari, admin (atasan) memverifikasi, lalu laporan diunduh sebagai Excel. Dibuat dengan HTML, CSS, dan JavaScript murni, dengan penyimpanan di Firebase Firestore.

Dasar pembagian tugas: SK Nomor 800/050/2026 rev 01. Daftar kegiatan mengacu pada dokumen "Daftar Tugas Tata Usaha (TU) SMK".

## Fitur

**Anggota**
- Masuk dengan memilih nama dan password buatan sendiri.
- Memilih job yang dikerjakan hari itu, lalu mencentang kegiatannya. Kegiatan lain bisa ditambah sendiri.
- Unggah 1 foto per jurnal (dikompres otomatis).
- Simpan sebagai draf atau kirim ke atasan. Cap waktu tersimpan sampai jam, menit, dan detik.
- Tanggal terkunci pada hari ini. Tanggal sebelum dan sesudahnya tidak bisa dipilih.
- Tab **Laporan Saya** untuk melihat rekap pribadi per rentang tanggal (hanya lihat, tanpa unduh).
- Tab **Akun** untuk mengganti password.

**Admin**
- **Riwayat & Unduh**: satu card berisi rentang tanggal, pegawai, status, dan tombol Unduh Excel. Daftar jurnal 10 kartu per halaman. Admin bisa menghapus jurnal.
- **Verifikasi Atasan**: setujui, minta perbaikan, atau setujui semua yang menunggu. Penanda tangan dipilih dari Kepala Sekolah atau Popi Lia Marisa, S.Kom. Daftar juga 10 kartu per halaman.
- **Laporan Bulanan**: rekap per pegawai untuk rentang tanggal tertentu, dengan hari kerja yang bisa diubah, lalu unduh sebagai Excel.
- **Akun**: reset password anggota.

**Excel**
- Jurnal harian, bulanan, atau rentang tanggal, lengkap dengan foto dan kolom penempatan.
- Kolom tanda tangan Kepala Sekolah dan Plt. Kasubag. TU.

## Struktur file

```
sk_pembagian_tugas/
├── index.html   # struktur halaman
├── style.css    # tampilan
├── script.js    # seluruh logika aplikasi (data pegawai, aturan kegiatan, Excel)
├── storage.js   # penghubung ke penyimpanan (mode lokal atau Firebase)
└── config.js    # konfigurasi Firebase
```

Urutan pemuatan di `index.html` harus: `config.js`, `storage.js`, lalu `script.js`. Excel dibuat dengan pustaka ExcelJS yang dimuat dari CDN, jadi perangkat perlu internet.

Selain lima file di atas, tersedia versi satu file `jurnal-tendik.html` yang sudah berisi semuanya.

## Menjalankan

1. Salin kelima file ke satu folder.
2. Buka `index.html` di browser. Untuk hasil terbaik, jalankan lewat server (misalnya ekstensi Live Server di VS Code) atau hosting.
3. Jika `config.js` berisi konfigurasi Firebase, pesan di halaman akan menunjukkan **tersimpan di cloud**. Jika `window.JT_FIREBASE = null`, aplikasi berjalan di **mode lokal (demo)**: data hanya tersimpan di browser itu.

Setelah mengganti file, tekan **Ctrl+F5** supaya browser tidak memakai versi lama.

## Pengaturan Firebase

1. Buka [Firebase Console](https://console.firebase.google.com), buat proyek, lalu tambahkan aplikasi **Web**.
2. Salin konfigurasi (`apiKey`, `authDomain`, `projectId`, dan seterusnya) ke `config.js`:
   ```js
   window.JT_FIREBASE = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
3. Buka **Build → Firestore Database**, buat database, lalu atur **Rules** (lihat bagian Keamanan di bawah).
4. Data otomatis tersimpan di koleksi berikut:

| Koleksi | Isi |
|---|---|
| `jurnal` | jurnal harian (id `YYYY-MM-DD_sNN`: tanggal, pegawai, job, kegiatan, status) |
| `verifikasi` | hasil verifikasi atasan (status, catatan, pemverifikasi, waktu) |
| `foto` | foto jurnal dalam bentuk teks base64 (dikompres, sekitar 60 KB atau kurang) |
| `akun` | password anggota dan admin (SHA-256 dengan salt) |

## Akun dan password

- **Anggota**: tidak ada password bawaan. Saat masuk pertama, pilih nama lalu buat password sendiri (minimal 6 karakter). Password dipakai untuk masuk berikutnya.
- **Lupa password anggota**: admin membuka tab **Akun** lalu menekan **Reset**. Anggota membuat password baru saat masuk berikutnya.
- **Admin**: email `admin`, password `admin` (juga menerima `admin@smkn1jepara.sch.id`). **Segera ganti** di tab Akun setelah pertama masuk.
- **Lupa password admin**: hapus dokumen `akun/admin` di Firestore (Firebase Console → Firestore → Data → `akun` → `admin` → Delete document). Akun kembali ke `admin` / `admin`.
- Ikon mata di setiap kolom password menampilkan atau menyembunyikan isinya.

## Mengubah data pegawai dan kegiatan

Semua ada di `script.js`:

- **`STAFF`**: daftar pegawai (id, nama, NIP, jabatan, penempatan `pos`, dan job). Pegawai outsourcing ditandai `out:true` dan tidak memiliki NIP. Jangan mengubah `id` pegawai yang sudah punya data, karena jurnal tersimpan berdasarkan id itu.
- **`RULES`**: daftar kegiatan yang bisa dicentang untuk tiap job. Setiap baris berisi pola nama job dan daftar kegiatannya. Pola yang cocok lebih awal dipakai lebih dulu.
- **Tanda tangan di Excel**: cari `POPI LIA MARISA` atau `Plt. Kasubag. TU` di `script.js` untuk mengganti nama, NIP, atau jabatan.
- **Pilihan verifikator**: ada di `index.html`, elemen `vWho`.

## Batas dan kuota (Firebase paket gratis)

Angka berikut mengikuti paket Spark saat dibuat dan bisa berubah. Cek tab **Usage** di Firestore dan halaman harga Firebase.

- Penyimpanan 1 GiB, baca 50.000 per hari, tulis 20.000 per hari, hapus 20.000 per hari.
- Perkiraan untuk 30 anggota: penyimpanan penuh sekitar 2 sampai 4 tahun. Arsipkan Excel lalu hapus jurnal lama dari tab Riwayat bila mendekati batas.
- Daftar jurnal di layar dibatasi 93 hari. Unduh Excel bisa sampai 1 tahun.

## Keamanan

Hal berikut perlu diperhatikan sebelum dipakai luas:

- Aturan Firestore yang sederhana (hanya mengizinkan empat koleksi tanpa login) berarti siapa pun yang tahu alamat halaman dan konfigurasinya bisa membaca atau menulis data. Jangan menyimpan data yang sangat sensitif.
- Pembatasan "hanya isi hari ini" dan peran admin dilakukan di aplikasi memakai jam perangkat. Orang yang paham teknis bisa mengakalinya.
- Perbaikan yang sebenarnya: pakai **Firebase Authentication** dan aturan Firestore yang memeriksa peran serta tanggal dari server.
- Ganti password admin, batasi akses ke akun Google pemilik proyek Firebase, dan aktifkan verifikasi dua langkah di akun itu.

## Hosting

File ini statis, jadi cukup diunggah ke hosting statis seperti **Firebase Hosting**, GitHub Pages, atau Netlify. Pastikan domainnya terdaftar di Firebase Console (Authentication → Settings → Authorized domains) jika nanti memakai Authentication.

## Pemecahan masalah

| Gejala | Penyebab dan solusi |
|---|---|
| "Penyimpanan belum aktif" | `config.js` atau `storage.js` tidak termuat. Pastikan kelima file satu folder dan urutan `<script>` di `index.html` benar. |
| Label "mode lokal (demo)" | `window.JT_FIREBASE` bernilai `null`, atau konfigurasi Firebase belum diisi. |
| Data tidak muncul antar perangkat | Aplikasi masih di mode lokal, atau aturan Firestore menolak akses. |
| Excel masih bernama lama | File `script.js` belum diganti, atau browser memakai versi lama. Ganti file, tekan Ctrl+F5, lalu unduh ulang. |
| "Pustaka Excel belum termuat" | CDN ExcelJS tidak terjangkau. Periksa koneksi internet lalu muat ulang halaman. |
| Tidak bisa masuk | Anggota: gunakan password yang dibuat sendiri, atau minta admin mereset. Admin: lihat bagian Akun dan password. |

## Lisensi

Dibuat untuk keperluan internal SMKN 1 Jepara.
