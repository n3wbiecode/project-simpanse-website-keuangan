# BUKU MANUAL LENGKAP
## Sistem Arsip Keuangan Berbasis Web
### Badan Pengembangan Sumber Daya Manusia Hukum

---

## 📋 DAFTAR ISI

### **BAGIAN I: PENDAHULUAN**
1. [Tentang Sistem](#1-tentang-sistem)
2. [Fitur Utama](#2-fitur-utama)
3. [Role dan Hak Akses](#3-role-dan-hak-akses)
4. [Persyaratan Sistem](#4-persyaratan-sistem)

### **BAGIAN II: MULAI MENGGUNAKAN SISTEM**
5. [Akses Sistem](#5-akses-sistem)
6. [Login ke Sistem](#6-login-ke-sistem)
7. [Registrasi Pengguna Baru](#7-registrasi-pengguna-baru)
8. [Manajemen Profil](#8-manajemen-profil)

### **BAGIAN III: PANDUAN PER ROLE**
9. [Panduan PPABP (Pejabat Pembuat Akuntansi Belanja Pegawai)](#9-panduan-ppabp)
10. [Panduan Bendahara](#10-panduan-bendahara)
11. [Panduan PPK (Pejabat Pembuat Komitmen)](#11-panduan-ppk)
12. [Panduan PPSPM (Pejabat Penandatangan Surat Perintah Membayar)](#12-panduan-ppspm)
13. [Panduan User/Karyawan](#13-panduan-userkaryawan)

### **BAGIAN IV: WORKFLOW DAN VALIDASI**
14. [Workflow Validasi Multi-Level](#14-workflow-validasi-multi-level)
15. [Jenis Gaji dan Kategorisasi](#15-jenis-gaji-dan-kategorisasi)
16. [Status dan Simbol Approval](#16-status-dan-simbol-approval)

### **BAGIAN V: FITUR KHUSUS**
17. [Pendaftaran Karyawan oleh PPABP](#17-pendaftaran-karyawan-oleh-ppabp)
18. [Upload dan Manajemen Dokumen](#18-upload-dan-manajemen-dokumen)
19. [Filter dan Pencarian](#19-filter-dan-pencarian)
20. [Laporan dan Statistik](#20-laporan-dan-statistik)

### **BAGIAN VI: TROUBLESHOOTING DAN BANTUAN**
21. [Masalah Umum dan Solusi](#21-masalah-umum-dan-solusi)
22. [FAQ (Frequently Asked Questions)](#22-faq)
23. [Kontak Bantuan](#23-kontak-bantuan)

### **BAGIAN VII: INFORMASI TEKNIS**
24. [Konfigurasi Sistem](#24-konfigurasi-sistem)
25. [Keamanan dan Backup](#25-keamanan-dan-backup)
26. [Maintenance dan Update](#26-maintenance-dan-update)

---

## 1. TENTANG SISTEM

### 1.1 Deskripsi
Sistem Arsip Keuangan adalah aplikasi berbasis web yang dirancang khusus untuk mengelola dokumen keuangan dan pengajuan gaji pegawai di Badan Pengembangan Sumber Daya Manusia Hukum. Sistem ini mendukung workflow validasi multi-level dengan 5 role berbeda untuk memastikan transparansi dan akuntabilitas dalam proses pengajuan keuangan.

### 1.2 Tujuan
- **Digitalisasi**: Menggantikan sistem manual dengan sistem digital yang efisien
- **Transparansi**: Memberikan visibilitas penuh terhadap proses pengajuan keuangan
- **Akuntabilitas**: Mencatat setiap tahap validasi dengan audit trail lengkap
- **Efisiensi**: Mempercepat proses pengajuan dan validasi dokumen
- **Keamanan**: Melindungi data keuangan dengan sistem keamanan berlapis

### 1.3 Keunggulan
- ✅ **Workflow Multi-Level**: 5 tahap validasi untuk memastikan akurasi
- ✅ **Role-Based Access**: Hak akses berbeda sesuai jabatan
- ✅ **Real-time Tracking**: Monitoring status pengajuan secara real-time
- ✅ **Audit Trail**: Pencatatan lengkap semua aktivitas
- ✅ **Mobile Responsive**: Dapat diakses dari berbagai perangkat
- ✅ **Secure**: Enkripsi data dan autentikasi JWT

---

## 2. FITUR UTAMA

### 2.1 Autentikasi dan Keamanan
- **Login Multi-Role**: 5 role berbeda dengan hak akses spesifik
- **JWT Authentication**: Token-based security
- **Password Hashing**: Enkripsi password dengan bcrypt
- **Session Management**: Pengelolaan sesi yang aman

### 2.2 Manajemen Pengajuan
- **Pengajuan Atas Nama**: PPABP dapat membuat pengajuan untuk karyawan lain
- **4 Jenis Gaji**: Slip Gaji Rutin, Syarat Pinjaman Bank, Syarat BPJS, Riwayat Penghasilan
- **Upload Dokumen**: Support multiple file upload
- **Status Tracking**: Real-time status update

### 2.3 Workflow Validasi
- **5-Level Validation**: PPABP → Bendahara → PPK → PPSPM → Final
- **Status Symbols**: Visual indicator untuk setiap tahap
- **Comments System**: Komentar dan catatan di setiap tahap
- **Audit Trail**: Pencatatan lengkap semua aktivitas

### 2.4 Dashboard dan Laporan
- **Role-Specific Dashboard**: Dashboard berbeda untuk setiap role
- **Statistics**: Grafik dan statistik real-time
- **Filter & Search**: Pencarian dan filter data
- **Export Function**: Export data ke berbagai format

---

## 3. ROLE DAN HAK AKSES

### 3.1 PPABP (Pejabat Pembuat Akuntansi Belanja Pegawai)
**Hak Akses:**
- ✅ Membuat pengajuan atas nama karyawan
- ✅ Mendaftarkan karyawan baru
- ✅ Validasi awal pengajuan
- ✅ Update/delete pengajuan (belum diproses)
- ✅ Melihat semua pengajuan yang dibuat
- ✅ Upload dokumen pendukung

### 3.2 Bendahara
**Hak Akses:**
- ✅ Melihat pengajuan dari PPABP
- ✅ Validasi tingkat kedua
- ✅ Meneruskan ke PPK atau meminta revisi
- ✅ Melihat statistik pengajuan
- ✅ Menambah komentar

### 3.3 PPK (Pejabat Pembuat Komitmen)
**Hak Akses:**
- ✅ Melihat pengajuan dari Bendahara
- ✅ Validasi tingkat ketiga
- ✅ Meneruskan ke PPSPM atau meminta revisi
- ✅ Melihat statistik pengajuan
- ✅ Menambah komentar

### 3.4 PPSPM (Pejabat Penandatangan Surat Perintah Membayar)
**Hak Akses:**
- ✅ Melihat pengajuan dari PPK
- ✅ Validasi akhir
- ✅ Menyetujui atau menolak pengajuan
- ✅ Melihat statistik pengajuan
- ✅ Menambah komentar

### 3.5 User/Karyawan
**Hak Akses:**
- ✅ Melihat pengajuan atas namanya
- ✅ Melihat status approval
- ✅ Menambah komentar
- ✅ Melihat riwayat pengajuan
- ✅ Update profil pribadi

---

## 4. PERSYARATAN SISTEM

### 4.1 Browser yang Didukung
- ✅ **Chrome** 90+ (Direkomendasikan)
- ✅ **Firefox** 88+
- ✅ **Safari** 14+
- ✅ **Edge** 90+

### 4.2 Perangkat
- **Desktop**: Windows 10+, macOS 10.15+, Linux Ubuntu 18.04+
- **Mobile**: Android 8+, iOS 12+
- **Tablet**: iPadOS 12+, Android 8+

### 4.3 Koneksi Internet
- **Minimum**: 1 Mbps
- **Direkomendasikan**: 5 Mbps+
- **Stabil**: Koneksi yang stabil untuk upload dokumen

### 4.4 Resolusi Layar
- **Minimum**: 1024x768
- **Direkomendasikan**: 1920x1080
- **Mobile**: Responsive design

---

## 5. AKSES SISTEM

### 5.1 URL Sistem
**URL Utama**: `https://website-keuangan.onrender.com`

### 5.2 Halaman Login
1. Buka browser dan akses URL sistem
2. Anda akan melihat halaman login
3. Masukkan username dan password
4. Klik tombol "Masuk ke Sistem"

### 5.3 Tampilan Login
- **Logo**: Icon koin emas
- **Judul**: "Sistem Informasi Pendapatan Sederhana"
- **Form**: Username dan password
- **Tombol**: "Masuk ke Sistem"

---

## 6. LOGIN KE SISTEM

### 6.1 Langkah Login
1. **Buka Browser** dan akses URL sistem
2. **Masukkan Username** di field yang tersedia
3. **Masukkan Password** di field yang tersedia
4. **Klik "Masuk ke Sistem"**
5. **Tunggu** proses autentikasi
6. **Sistem akan mengarahkan** ke dashboard sesuai role

### 6.2 Validasi Login
- Username tidak boleh kosong
- Password minimal 6 karakter
- Kredensial harus valid dan terdaftar
- Akun harus aktif

### 6.3 Redirect Berdasarkan Role
- **PPABP** → `dashboard-ppabp.html`
- **Bendahara** → `dashboard-bendahara.html`
- **PPK** → `dashboard-ppk.html`
- **PPSPM** → `dashboard-ppspm.html`
- **User** → `dashboard-user.html`

### 6.4 Troubleshooting Login
**Masalah**: "Username atau password salah"
- **Solusi**: Periksa kembali username dan password
- **Solusi**: Pastikan Caps Lock tidak aktif
- **Solusi**: Hubungi admin jika lupa password

**Masalah**: "Koneksi gagal"
- **Solusi**: Periksa koneksi internet
- **Solusi**: Refresh halaman
- **Solusi**: Coba browser lain

---

## 7. REGISTRASI PENGGUNA BARU

### 7.1 Registrasi oleh PPABP
**Hanya PPABP yang dapat mendaftarkan karyawan baru**

#### Langkah Pendaftaran:
1. **Login sebagai PPABP**
2. **Klik menu "Pendaftaran Pengguna"**
3. **Isi form pendaftaran**:
   - Nama lengkap
   - NIP (8-18 digit)
   - Tempat Tanggal Lahir
   - Username (min 3 karakter)
   - Password (min 6 karakter)
4. **Klik "Daftarkan"**
5. **Konfirmasi** pendaftaran berhasil

#### Field Wajib:
- **Nama**: Nama lengkap karyawan
- **NIP**: 8-18 digit, harus unik
- **TTL**: Tempat dan tanggal lahir
- **Username**: Min 3 karakter, huruf/angka/underscore
- **Password**: Min 6 karakter

#### Field Default (Otomatis):
- **Email**: `username@example.com`
- **Telepon**: `-`
- **Jabatan**: `Karyawan`
- **Unit Kerja**: `Unit Kerja`
- **Role**: `user`
- **Status**: `Aktif`

### 7.2 Validasi Pendaftaran
- Username harus unik
- NIP harus unik
- Format NIP: 8-18 digit angka
- Format Username: huruf, angka, underscore
- Password minimal 6 karakter

---

## 8. MANAJEMEN PROFIL

### 8.1 Mengakses Profil
1. **Login ke sistem**
2. **Klik menu "Profil"** di sidebar
3. **Lihat informasi** profil saat ini
4. **Klik "Edit"** untuk mengubah data

### 8.2 Data yang Dapat Diubah
- **Nama lengkap**
- **Email**
- **Nomor telepon**
- **Jabatan**
- **Unit kerja**
- **Password** (dengan konfirmasi)

### 8.3 Data yang Tidak Dapat Diubah
- **Username** (permanen)
- **NIP** (permanen)
- **Role** (hanya admin)
- **Status** (hanya admin)

### 8.4 Update Password
1. **Masuk ke halaman profil**
2. **Klik "Ubah Password"**
3. **Masukkan password lama**
4. **Masukkan password baru** (min 6 karakter)
5. **Konfirmasi password baru**
6. **Klik "Simpan"**

---

## 9. PANDUAN PPABP

### 9.1 Dashboard PPABP
**Fitur Dashboard:**
- Statistik total pegawai terdaftar
- Statistik total PDF diupload
- Diagram batang statistik
- Quick access ke menu utama

### 9.2 Menu Utama PPABP
1. **Dashboard** - Overview statistik
2. **Pengajuan PDF Gaji** - Buat pengajuan baru
3. **Riwayat** - Lihat semua pengajuan
4. **Profil** - Kelola data pribadi
5. **Pendaftaran Pengguna** - Daftarkan karyawan baru

### 9.3 Membuat Pengajuan Baru
1. **Klik menu "Pengajuan PDF Gaji"**
2. **Isi form pengajuan**:
   - **Judul**: Nama pengajuan
   - **Rincian**: Detail pengajuan
   - **Jumlah**: Nominal pengajuan
   - **No Gaji**: Nomor gaji
   - **Jenis Gaji**: Pilih dari dropdown
   - **User Diajukan**: Pilih karyawan
   - **Dokumen**: Upload file pendukung
3. **Klik "Buat Pengajuan"**
4. **Konfirmasi** pengajuan berhasil dibuat

### 9.4 Jenis Gaji yang Tersedia
1. **Slip Gaji Rutin** - Gaji bulanan rutin
2. **Syarat Pengajuan Pinjaman Bank** - Dokumen pinjaman
3. **Syarat BPJS** - Dokumen BPJS
4. **Riwayat Penghasilan** - Riwayat gaji

### 9.5 Validasi Awal PPABP
1. **Buka halaman "Riwayat"**
2. **Pilih pengajuan** yang akan divalidasi
3. **Klik "Validasi"**
4. **Pilih aksi**:
   - **Diteruskan ke Bendahara** - Jika dokumen lengkap
   - **Perlu Revisi** - Jika ada yang kurang
5. **Tambahkan komentar** (opsional)
6. **Klik "Simpan"**

### 9.6 Pendaftaran Karyawan Baru
1. **Klik menu "Pendaftaran Pengguna"**
2. **Isi form pendaftaran**:
   - Nama lengkap
   - NIP (8-18 digit)
   - Tempat Tanggal Lahir
   - Username
   - Password
3. **Klik "Daftarkan"**
4. **Verifikasi** data yang diisi
5. **Konfirmasi** pendaftaran

---

## 10. PANDUAN BENDAHARA

### 10.1 Dashboard Bendahara
**Fitur Dashboard:**
- Pengajuan yang menunggu validasi
- Statistik pengajuan per status
- Grafik trend pengajuan
- Notifikasi pengajuan baru

### 10.2 Menu Utama Bendahara
1. **Dashboard** - Overview pengajuan
2. **Riwayat** - Semua pengajuan
3. **Profil** - Data pribadi

### 10.3 Validasi Pengajuan
1. **Buka halaman "Riwayat"**
2. **Filter** pengajuan "Diteruskan ke Bendahara"
3. **Pilih pengajuan** yang akan divalidasi
4. **Klik "Validasi"**
5. **Pilih aksi**:
   - **Diteruskan ke PPK** - Jika dokumen valid
   - **Perlu Revisi** - Jika ada yang kurang
6. **Tambahkan komentar** (wajib)
7. **Klik "Simpan"**

### 10.4 Kriteria Validasi Bendahara
- **Kelengkapan dokumen** pendukung
- **Kesesuaian nominal** dengan dokumen
- **Validitas data** pengajuan
- **Kepatuhan** dengan prosedur

---

## 11. PANDUAN PPK

### 11.1 Dashboard PPK
**Fitur Dashboard:**
- Pengajuan dari Bendahara
- Statistik validasi
- Grafik performa
- Notifikasi pengajuan

### 11.2 Menu Utama PPK
1. **Dashboard** - Overview pengajuan
2. **Riwayat** - Semua pengajuan
3. **Profil** - Data pribadi

### 11.3 Validasi Pengajuan
1. **Buka halaman "Riwayat"**
2. **Filter** pengajuan "Diteruskan ke PPK"
3. **Pilih pengajuan** yang akan divalidasi
4. **Klik "Validasi"**
5. **Pilih aksi**:
   - **Diteruskan ke PPSPM** - Jika dokumen valid
   - **Revisi** - Jika ada yang kurang
6. **Tambahkan komentar** (wajib)
7. **Klik "Simpan"**

### 11.4 Kriteria Validasi PPK
- **Analisis kelayakan** pengajuan
- **Kesesuaian** dengan anggaran
- **Validitas** dokumen pendukung
- **Kepatuhan** dengan regulasi

---

## 12. PANDUAN PPSPM

### 12.1 Dashboard PPSPM
**Fitur Dashboard:**
- Pengajuan dari PPK
- Statistik approval
- Grafik finalisasi
- Notifikasi pengajuan

### 12.2 Menu Utama PPSPM
1. **Dashboard** - Overview pengajuan
2. **Riwayat** - Semua pengajuan
3. **Profil** - Data pribadi

### 12.3 Validasi Akhir
1. **Buka halaman "Riwayat"**
2. **Filter** pengajuan "Diteruskan ke PPSPM"
3. **Pilih pengajuan** yang akan divalidasi
4. **Klik "Validasi"**
5. **Pilih aksi**:
   - **Disetujui** - Jika semua valid
   - **Ditolak** - Jika tidak memenuhi syarat
6. **Tambahkan komentar** (wajib)
7. **Klik "Simpan"**

### 12.4 Kriteria Validasi PPSPM
- **Final review** semua dokumen
- **Kepatuhan** dengan kebijakan
- **Kelayakan** pengajuan
- **Kesesuaian** dengan anggaran

---

## 13. PANDUAN USER/KARYAWAN

### 13.1 Dashboard User
**Fitur Dashboard:**
- Total pengajuan atas nama user
- Status pengajuan (Disetujui, Menunggu, Ditolak)
- Grafik statistik personal
- Notifikasi status update

### 13.2 Menu Utama User
1. **Dashboard** - Overview pengajuan
2. **Riwayat** - Pengajuan atas nama user
3. **Profil** - Data pribadi

### 13.3 Melihat Pengajuan
1. **Klik menu "Riwayat"**
2. **Lihat daftar** pengajuan atas nama Anda
3. **Klik pengajuan** untuk detail
4. **Lihat status** di setiap tahap validasi

### 13.4 Status Pengajuan User
- **Menunggu Validasi PPABP** - Baru dibuat
- **Diteruskan ke Bendahara** - PPABP setujui
- **Diteruskan ke PPK** - Bendahara setujui
- **Diteruskan ke PPSPM** - PPK setujui
- **Disetujui** - PPSPM setujui
- **Ditolak** - Ditolak di tahap manapun

### 13.5 Menambah Komentar
1. **Pilih pengajuan** yang akan dikomentari
2. **Klik "Tambah Komentar"**
3. **Tulis komentar** Anda
4. **Klik "Kirim"**

---

## 14. WORKFLOW VALIDASI MULTI-LEVEL

### 14.1 Alur Workflow
```
User/Karyawan Request
         ↓
    PPABP Membuat Pengajuan
         ↓
   PPABP Validasi Awal
    ├─ Diteruskan ke Bendahara
    └─ Perlu Revisi
         ↓
   Bendahara Validasi
    ├─ Diteruskan ke PPK
    └─ Perlu Revisi
         ↓
   PPK Validasi
    ├─ Diteruskan ke PPSPM
    └─ Revisi
         ↓
   PPSPM Validasi Akhir
    ├─ Disetujui
    └─ Ditolak
```

### 14.2 Tahap Validasi

#### **Tahap 1: PPABP**
- **Input**: Pengajuan baru
- **Aksi**: Validasi awal
- **Output**: Diteruskan ke Bendahara / Perlu Revisi

#### **Tahap 2: Bendahara**
- **Input**: Pengajuan dari PPABP
- **Aksi**: Validasi tingkat kedua
- **Output**: Diteruskan ke PPK / Perlu Revisi

#### **Tahap 3: PPK**
- **Input**: Pengajuan dari Bendahara
- **Aksi**: Validasi tingkat ketiga
- **Output**: Diteruskan ke PPSPM / Revisi

#### **Tahap 4: PPSPM**
- **Input**: Pengajuan dari PPK
- **Aksi**: Validasi akhir
- **Output**: Disetujui / Ditolak

### 14.3 Status Workflow
- **Menunggu Validasi PPABP** - Baru dibuat
- **Diteruskan ke Bendahara** - PPABP setujui
- **Perlu Revisi** - PPABP minta revisi
- **Diteruskan ke PPK** - Bendahara setujui
- **Revisi** - PPK minta revisi
- **Diteruskan ke PPSPM** - PPK setujui
- **Disetujui** - PPSPM setujui
- **Ditolak** - Ditolak di tahap manapun

---

## 15. JENIS GAJI DAN KATEGORISASI

### 15.1 Slip Gaji Rutin
**Deskripsi**: Slip gaji bulanan rutin karyawan
**Kegunaan**:
- Administrasi kepegawaian rutin
- Bukti penghasilan bulanan
- Laporan keuangan internal

**Dokumen Pendukung**:
- Slip gaji resmi dari HRD/Keuangan
- Bukti transfer gaji
- Laporan potongan

### 15.2 Syarat Pengajuan Pinjaman Bank
**Deskripsi**: Dokumen pendukung untuk pengajuan pinjaman bank
**Kegunaan**:
- Pengajuan KPR (Kredit Pemilikan Rumah)
- Pengajuan kredit kendaraan
- Pengajuan kredit usaha
- Pengajuan kartu kredit

**Dokumen Pendukung**:
- Slip gaji 3 bulan terakhir
- Surat keterangan kerja
- SK pengangkatan
- Rekening koran

### 15.3 Syarat BPJS
**Deskripsi**: Dokumen pendukung untuk administrasi BPJS
**Kegunaan**:
- Pendaftaran BPJS Kesehatan
- Pendaftaran BPJS Ketenagakerjaan
- Perubahan data BPJS
- Klaim BPJS

**Dokumen Pendukung**:
- Slip gaji terbaru
- Kartu keluarga
- KTP
- Formulir BPJS

### 15.4 Riwayat Penghasilan
**Deskripsi**: Dokumen riwayat penghasilan karyawan
**Kegunaan**:
- Laporan pajak tahunan
- Pengajuan visa/permit
- Evaluasi kinerja
- Audit internal

**Dokumen Pendukung**:
- Slip gaji tahun berjalan
- Bukti potong pajak
- Laporan penghasilan
- SPT Tahunan

---

## 16. STATUS DAN SIMBOL APPROVAL

### 16.1 Simbol Status
- ✅ **Checkmark Hijau** - Disetujui
- ❌ **Cross Merah** - Ditolak
- ⏳ **Jam Pasir** - Menunggu
- 🔄 **Refresh** - Diteruskan/Revisi

### 16.2 Status Approval per Role
**PPABP**:
- ✅ Disetujui
- ❌ Ditolak
- ⏳ Menunggu

**Bendahara**:
- ✅ Disetujui
- ❌ Ditolak
- ⏳ Menunggu

**PPK**:
- ✅ Disetujui
- ❌ Ditolak
- ⏳ Menunggu

**PPSPM**:
- ✅ Disetujui
- ❌ Ditolak
- ⏳ Menunggu

### 16.3 Interpretasi Status
**Semua ✅**: Pengajuan disetujui sepenuhnya
**Ada ❌**: Pengajuan ditolak di tahap tersebut
**Ada ⏳**: Masih menunggu validasi
**Ada 🔄**: Sedang dalam proses revisi

---

## 17. PENDAFTARAN KARYAWAN OLEH PPABP

### 17.1 Akses Fitur
1. **Login sebagai PPABP**
2. **Klik menu "Pendaftaran Pengguna"**
3. **Form pendaftaran** akan muncul

### 17.2 Form Pendaftaran
**Field Wajib**:
- **Nama**: Nama lengkap karyawan
- **NIP**: 8-18 digit, harus unik
- **Tempat Tanggal Lahir**: Format "Kota, DD MMMM YYYY"
- **Username**: Min 3 karakter, huruf/angka/underscore
- **Password**: Min 6 karakter

**Field Default** (otomatis):
- **Email**: `username@example.com`
- **Telepon**: `-`
- **Jabatan**: `Karyawan`
- **Unit Kerja**: `Unit Kerja`
- **Role**: `user`
- **Status**: `Aktif`

### 17.3 Validasi Input
- **Nama**: Tidak boleh kosong
- **NIP**: 8-18 digit angka, harus unik
- **TTL**: Format yang benar
- **Username**: Min 3 karakter, format valid
- **Password**: Min 6 karakter

### 17.4 Error Handling
**Username sudah digunakan**:
- Ganti dengan username lain
- Gunakan kombinasi huruf dan angka

**NIP sudah terdaftar**:
- Periksa kembali NIP
- Pastikan NIP benar

**Format tidak valid**:
- Ikuti format yang diminta
- Periksa karakter yang digunakan

---

## 18. UPLOAD DAN MANAJEMEN DOKUMEN

### 18.1 Upload Dokumen
1. **Pilih pengajuan** yang akan ditambahkan dokumen
2. **Klik "Upload Dokumen"**
3. **Pilih file** dari komputer
4. **Klik "Upload"**
5. **Tunggu** proses upload selesai

### 18.2 Format File yang Didukung
- **PDF** (Direkomendasikan)
- **JPG/JPEG** - Gambar
- **PNG** - Gambar
- **DOC/DOCX** - Dokumen Word

### 18.3 Ukuran File
- **Maksimal**: 10 MB per file
- **Total**: 50 MB per pengajuan
- **Kompresi**: Otomatis untuk file besar

### 18.4 Manajemen Dokumen
**Lihat Dokumen**:
1. **Klik nama file** di daftar dokumen
2. **File akan terbuka** di tab baru
3. **Download** jika diperlukan

**Hapus Dokumen**:
1. **Klik ikon hapus** di samping file
2. **Konfirmasi** penghapusan
3. **File akan terhapus** permanen

---

## 19. FILTER DAN PENCARIAN

### 19.1 Filter Pengajuan
**Filter berdasarkan**:
- **Status**: Semua, Menunggu, Disetujui, Ditolak
- **Jenis Gaji**: Semua jenis gaji
- **Tanggal**: Range tanggal
- **Nominal**: Range nominal
- **User**: Nama karyawan

### 19.2 Pencarian
**Pencarian berdasarkan**:
- **Judul pengajuan**
- **No Gaji**
- **Nama karyawan**
- **NIP**

### 19.3 Cara Menggunakan Filter
1. **Buka halaman "Riwayat"**
2. **Klik dropdown filter** yang diinginkan
3. **Pilih kriteria** filter
4. **Klik "Terapkan"**
5. **Hasil akan difilter** sesuai kriteria

### 19.4 Reset Filter
1. **Klik "Reset Filter"**
2. **Semua filter** akan dihapus
3. **Tampilkan semua** pengajuan

---

## 20. LAPORAN DAN STATISTIK

### 20.1 Dashboard Statistik
**PPABP Dashboard**:
- Total pegawai terdaftar
- Total PDF diupload
- Diagram batang statistik

**User Dashboard**:
- Total pengajuan
- Pengajuan disetujui
- Pengajuan menunggu
- Pengajuan ditolak

### 20.2 Laporan Rekapitulasi
**Laporan per Jenis Gaji**:
- Jumlah pengajuan per jenis
- Total nominal per jenis
- Persentase per jenis

**Laporan per Status**:
- Jumlah pengajuan per status
- Rata-rata waktu validasi
- Tingkat approval

### 20.3 Export Laporan
1. **Pilih periode** laporan
2. **Pilih jenis** laporan
3. **Klik "Export"**
4. **Pilih format** (PDF, Excel)
5. **Download** file laporan

---

## 21. MASALAH UMUM DAN SOLUSI

### 21.1 Masalah Login
**"Username atau password salah"**:
- ✅ Periksa username dan password
- ✅ Pastikan Caps Lock tidak aktif
- ✅ Coba reset password
- ✅ Hubungi admin

**"Koneksi gagal"**:
- ✅ Periksa koneksi internet
- ✅ Refresh halaman
- ✅ Coba browser lain
- ✅ Restart browser

### 21.2 Masalah Upload
**"File terlalu besar"**:
- ✅ Kompres file
- ✅ Gunakan format PDF
- ✅ Pecah file menjadi beberapa bagian

**"Format file tidak didukung"**:
- ✅ Gunakan format yang didukung
- ✅ Konversi ke PDF
- ✅ Gunakan converter online

### 21.3 Masalah Validasi
**"Tidak bisa validasi"**:
- ✅ Pastikan role Anda benar
- ✅ Periksa status pengajuan
- ✅ Hubungi admin

**"Status tidak berubah"**:
- ✅ Refresh halaman
- ✅ Logout dan login ulang
- ✅ Cek koneksi internet

### 21.4 Masalah Tampilan
**"Tampilan rusak"**:
- ✅ Refresh halaman
- ✅ Clear cache browser
- ✅ Update browser
- ✅ Coba browser lain

**"Menu tidak muncul"**:
- ✅ Periksa role Anda
- ✅ Logout dan login ulang
- ✅ Hubungi admin

---

## 22. FAQ

### 22.1 Pertanyaan Umum

**Q: Bagaimana cara mengubah password?**
A: Masuk ke menu "Profil" → "Ubah Password" → Isi password lama dan baru → "Simpan"

**Q: Apakah bisa mengubah username?**
A: Tidak, username tidak dapat diubah setelah dibuat

**Q: Bagaimana cara melihat status pengajuan?**
A: Masuk ke menu "Riwayat" → Pilih pengajuan → Lihat status di kolom status

**Q: Apakah bisa mengupload dokumen setelah pengajuan dibuat?**
A: Ya, selama status belum "Disetujui" atau "Ditolak"

**Q: Bagaimana cara menghapus pengajuan?**
A: Hanya PPABP yang bisa menghapus pengajuan yang belum diproses

### 22.2 Pertanyaan Teknis

**Q: Browser apa yang direkomendasikan?**
A: Chrome 90+ atau Firefox 88+ untuk performa terbaik

**Q: Berapa ukuran file maksimal?**
A: 10 MB per file, total 50 MB per pengajuan

**Q: Apakah data aman?**
A: Ya, sistem menggunakan enkripsi JWT dan password hashing

**Q: Apakah bisa akses dari mobile?**
A: Ya, sistem responsive dan bisa diakses dari mobile

**Q: Bagaimana cara backup data?**
A: Data otomatis tersimpan di cloud, admin dapat melakukan backup manual

### 22.3 Pertanyaan Workflow

**Q: Berapa lama proses validasi?**
A: Tergantung kompleksitas dokumen, biasanya 1-3 hari kerja

**Q: Apakah bisa mempercepat proses?**
A: Pastikan dokumen lengkap dan sesuai format

**Q: Bagaimana jika pengajuan ditolak?**
A: Perbaiki dokumen sesuai komentar, lalu buat pengajuan baru

**Q: Apakah bisa melihat riwayat validasi?**
A: Ya, di detail pengajuan ada riwayat lengkap

**Q: Bagaimana cara menambah komentar?**
A: Klik pengajuan → "Tambah Komentar" → Tulis komentar → "Kirim"

---

## 23. KONTAK BANTUAN

### 23.1 Tim Support
**Email**: support@bpsdmh.go.id
**Telepon**: (021) 1234-5678
**WhatsApp**: +62 812-3456-7890

### 23.2 Jam Operasional
**Senin - Jumat**: 08:00 - 17:00 WIB
**Sabtu**: 08:00 - 12:00 WIB
**Minggu**: Tutup

### 23.3 Escalation
**Level 1**: User Support (Email/WhatsApp)
**Level 2**: Technical Support (Telepon)
**Level 3**: System Administrator (Meeting)

### 23.4 Dokumentasi
**Manual User**: Tersedia di sistem
**Video Tutorial**: YouTube channel BPSDMH
**FAQ**: Halaman FAQ di sistem

---

## 24. KONFIGURASI SISTEM

### 24.1 Environment Variables
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/arsip-keuangan
JWT_SECRET=your-secret-key
NODE_ENV=production
```

### 24.2 Database Configuration
- **MongoDB Atlas** untuk production
- **Local MongoDB** untuk development
- **GridFS** untuk file storage
- **Indexes** untuk performa optimal

### 24.3 Security Configuration
- **JWT Token** dengan expiry 24 jam
- **Password Hashing** dengan bcrypt
- **CORS** untuk cross-origin requests
- **Rate Limiting** untuk mencegah abuse

### 24.4 File Upload Configuration
- **Multer** untuk file handling
- **GridFS** untuk file storage
- **File validation** untuk keamanan
- **Compression** untuk optimasi

---

## 25. KEAMANAN DAN BACKUP

### 25.1 Keamanan Data
- **Enkripsi** password dengan bcrypt
- **JWT Token** untuk autentikasi
- **Role-based** access control
- **Audit trail** untuk semua aktivitas

### 25.2 Backup Strategy
- **Daily backup** database
- **Weekly backup** file uploads
- **Monthly backup** full system
- **Offsite backup** untuk disaster recovery

### 25.3 Monitoring
- **Server health** monitoring
- **Database performance** monitoring
- **Error rate** monitoring
- **User activity** monitoring

### 25.4 Incident Response
- **24/7 monitoring** untuk critical issues
- **Automated alerts** untuk system errors
- **Escalation procedure** untuk major issues
- **Recovery plan** untuk disaster scenarios

---

## 26. MAINTENANCE DAN UPDATE

### 26.1 Maintenance Schedule
- **Daily**: System health check
- **Weekly**: Database optimization
- **Monthly**: Security updates
- **Quarterly**: Feature updates

### 26.2 Update Procedure
1. **Backup** data sebelum update
2. **Test** di environment staging
3. **Deploy** ke production
4. **Monitor** sistem setelah update
5. **Rollback** jika ada masalah

### 26.3 Version Control
- **Git** untuk source code
- **Semantic versioning** untuk releases
- **Changelog** untuk setiap update
- **Documentation** update untuk fitur baru

### 26.4 Performance Optimization
- **Database indexing** untuk query optimization
- **CDN** untuk static assets
- **Caching** untuk frequently accessed data
- **Load balancing** untuk high traffic

---

## 📞 DUKUNGAN TEKNIS

### Tim Pengembang
**Lead Developer**: [Nama Lead Developer]
**Backend Developer**: [Nama Backend Developer]
**Frontend Developer**: [Nama Frontend Developer]
**Database Administrator**: [Nama DBA]

### Kontak Darurat
**24/7 Hotline**: +62 812-3456-7890
**Email Darurat**: emergency@bpsdmh.go.id
**WhatsApp**: +62 812-3456-7890

---

## 📝 CHANGELOG

### Versi 2.0.0 (2024)
- ✅ Implementasi 5 role system
- ✅ Workflow validasi multi-level
- ✅ Fitur jenis gaji
- ✅ Pendaftaran karyawan oleh PPABP
- ✅ Status symbols dan visual indicators
- ✅ Audit trail lengkap

### Versi 1.0.0 (2023)
- ✅ Sistem dasar 3 role
- ✅ Upload dan download PDF
- ✅ Basic authentication
- ✅ Simple workflow

---

## 📄 LISENSI

**Copyright © 2024 Badan Pengembangan Sumber Daya Manusia Hukum**

Semua hak cipta dilindungi undang-undang. Dokumen ini tidak boleh diperbanyak, disalin, atau didistribusikan tanpa izin tertulis dari Badan Pengembangan Sumber Daya Manusia Hukum.

---

**Sistem Informasi Pendapatan Sederhana**  
*Mudahkan Akses, Tingkatkan Transparansi*

---

## 🎯 PENUTUP

Panduan lengkap Sistem Arsip Keuangan Berbasis Web ini telah disusun dengan sebaik-baiknya untuk memudahkan Anda dalam menggunakan setiap fitur yang tersedia. Kami berharap dokumentasi ini dapat menjadi referensi yang bermanfaat dalam menjalankan tugas administrasi keuangan sehari-hari.

Sistem ini hadir sebagai solusi digital untuk menggantikan proses manual yang memakan waktu. Dengan workflow validasi multi-level yang terstruktur, setiap pengajuan akan diproses secara transparan dan akuntabel. Hal ini diharapkan dapat meningkatkan efisiensi kerja dan mengurangi kesalahan administrasi.

Kami menyadari bahwa sistem ini masih terus berkembang dan membutuhkan masukan berharga dari pengguna. Oleh karena itu, kami sangat menghargai setiap feedback, saran, dan laporan kendala yang Anda berikan untuk perbaikan sistem ke depannya.

**Untuk bantuan teknis dan pertanyaan, silakan hubungi:**
- **Email**: support@bpsdmh.go.id
- **Telepon**: (021) 1234-5678
- **WhatsApp**: +62 812-3456-7890

Terima kasih atas kepercayaan dan partisipasi aktif Anda dalam menggunakan sistem ini. Semoga Sistem Arsip Keuangan Berbasis Web dapat memberikan kontribusi positif bagi kemajuan administrasi keuangan di Badan Pengembangan Sumber Daya Manusia Hukum.

**Hormat kami,**  
**Tim Pengembang Sistem**  
**Badan Pengembangan Sumber Daya Manusia Hukum**

---

*Dokumen ini dibuat secara otomatis dan akan diperbarui sesuai dengan perkembangan sistem.*

