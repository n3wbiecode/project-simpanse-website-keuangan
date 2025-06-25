# arsip-keuangan

Sistem Arsip Keuangan Berbasis Web

## Deskripsi

Aplikasi ini adalah sistem arsip keuangan berbasis web yang digunakan untuk mengelola dokumen keuangan (PDF) secara online. Sistem ini mendukung dua peran utama: **Admin** dan **User**.  
- **Admin** dapat mengelola data user, mengunggah, melihat, dan menghapus arsip PDF seluruh user.
- **User** dapat mengelola data diri, mengunggah, melihat, dan memfilter arsip PDF miliknya sendiri.

Aplikasi ini dibangun menggunakan **Node.js**, **Express.js**, **MongoDB (Atlas)**, **Multer GridFS Storage**, serta frontend **HTML, CSS (Bootstrap 5), dan JavaScript**.

---

## Fitur Utama

- **Autentikasi User & Admin** (login, register)
- **Manajemen Data Diri User**
- **Upload PDF ke server (GridFS MongoDB)**
- **Filter dan pencarian arsip**
- **Download & lihat PDF**
- **Admin dapat menghapus arsip**
- **Tampilan responsif (Bootstrap 5)**

---

## Tata Cara Penggunaan

### 1. **Instalasi & Persiapan**
- Clone repository ini:
  ```sh
  git clone https://github.com/n3wbiecode/arsip-keuangan.git
  cd arsip-keuangan
  ```
- Install dependencies backend:
  ```sh
  cd backend
  npm install
  ```
- Buat file `.env` di folder backend, isi dengan:
  ```
  MONGO_URI=<isi dengan string koneksi MongoDB Atlas Anda>
  JWT_SECRET=<isi dengan secret JWT>
  ```
- Jalankan backend:
  ```sh
  npm start
  ```
- Buka file `frontend/index.html` di browser untuk akses halaman login.

---

### 2. **Penggunaan Website**

#### **User**
- **Registrasi:** Klik "Daftar di sini" pada halaman login, isi data diri, lalu login.
- **Edit Data Diri:** Klik menu edit, ubah data, lalu simpan.
- **Upload PDF:** Pilih file PDF, isi tanggal, lalu upload.
- **Lihat Arsip:** Semua arsip yang sudah diupload akan muncul di dashboard, bisa difilter berdasarkan bulan.
- **Download/Lihat PDF:** Klik tombol "Lihat PDF" pada tabel arsip.

#### **Admin**
- **Login sebagai admin** (gunakan akun admin).
- **Kelola User:** Admin dapat melihat seluruh user dan arsip mereka.
- **Upload PDF untuk user lain:** Pilih user, upload file PDF.
- **Hapus Arsip:** Klik tombol "Hapus" pada tabel arsip untuk menghapus file dan metadata.

---

## Struktur Folder

```
arsip-keuangan/
├── backend/      # Source code backend (Node.js, Express, MongoDB)
├── frontend/     # Source code frontend (HTML, CSS, JS)
├── README.md
└── .gitignore
```

---

## Teknologi yang Digunakan

- Node.js, Express.js
- MongoDB & MongoDB Atlas
- Mongoose
- Multer & Multer GridFS Storage
- Bootstrap 5
- HTML5, CSS3, JavaScript

---

## Kontribusi

Silakan fork dan pull request jika ingin berkontribusi.

---

## Lisensi

MIT License



...........