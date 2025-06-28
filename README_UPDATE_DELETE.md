# Panduan Penggunaan Fitur Update dan Delete

## 🎯 Overview
Sistem arsip keuangan sekarang memiliki fitur **Update** dan **Delete** yang memungkinkan Anda mengelola data dengan lebih fleksibel. Setiap role memiliki akses yang berbeda sesuai dengan tanggung jawabnya.

## 👥 Fitur Berdasarkan Role

### 🔵 User (Pengguna Biasa)

#### Update Profil
1. **Login** ke sistem sebagai user
2. **Klik** menu "Profil" di sidebar
3. **Isi** form profil dengan data terbaru:
   - Nama Lengkap
   - Tempat, Tanggal Lahir
   - NIP
   - Username
   - Password Baru (opsional)
4. **Klik** tombol "Update Profil"
5. **Tunggu** notifikasi sukses

#### Update Pengajuan
1. **Buka** halaman "Profil"
2. **Lihat** tabel "Pengajuan Saya"
3. **Klik** tombol "Edit" pada pengajuan yang ingin diubah
4. **Modal** akan terbuka dengan data saat ini
5. **Ubah** data yang diperlukan:
   - Kategori
   - Judul/Nama
   - Rincian
   - Jumlah
   - Detail Kategori
6. **Klik** "Update"
7. **Tabel** akan diperbarui otomatis

#### Delete Pengajuan
1. **Buka** halaman "Profil"
2. **Lihat** tabel "Pengajuan Saya"
3. **Klik** tombol "Hapus" pada pengajuan yang ingin dihapus
4. **Konfirmasi** penghapusan
5. **Pengajuan** akan dihapus dari sistem

> ⚠️ **Catatan**: User hanya bisa mengedit/menghapus pengajuan yang masih dalam status "Menunggu Review Admin"

---

### 🔴 Admin

#### Update Pengajuan
1. **Login** ke sistem sebagai admin
2. **Buka** dashboard admin
3. **Lihat** tabel "Pengajuan Menunggu Review Admin"
4. **Klik** tombol "Edit" pada pengajuan yang ingin diubah
5. **Modal** akan terbuka dengan data saat ini
6. **Ubah** data yang diperlukan
7. **Klik** "Update"
8. **Tabel** akan diperbarui otomatis

#### Delete Pengajuan
1. **Buka** dashboard admin
2. **Lihat** tabel "Pengajuan Menunggu Review Admin"
3. **Klik** tombol "Hapus" pada pengajuan yang ingin dihapus
4. **Konfirmasi** penghapusan
5. **Pengajuan** akan dihapus dari sistem

#### Update User
1. **Buka** dashboard admin
2. **Lihat** tabel "Manajemen User"
3. **Klik** tombol "Edit" pada user yang ingin diubah
4. **Modal** akan terbuka dengan data saat ini
5. **Ubah** data yang diperlukan:
   - Nama Lengkap
   - Tempat, Tanggal Lahir
   - NIP
   - Username
6. **Klik** "Update"
7. **Tabel** akan diperbarui otomatis

#### Delete User
1. **Buka** dashboard admin
2. **Lihat** tabel "Manajemen User"
3. **Klik** tombol "Hapus" pada user yang ingin dihapus
4. **Konfirmasi** penghapusan
5. **User** akan dihapus dari sistem

> ⚠️ **Catatan**: Admin tidak bisa menghapus admin lain

---

### 🟡 Bendahara

#### Update Pengajuan
1. **Login** ke sistem sebagai bendahara
2. **Buka** dashboard bendahara
3. **Lihat** tabel "Pengajuan Menunggu Validasi Bendahara"
4. **Klik** tombol "Edit" pada pengajuan yang ingin diubah
5. **Modal** akan terbuka dengan data saat ini
6. **Ubah** data yang diperlukan
7. **Klik** "Update"
8. **Tabel** akan diperbarui otomatis

> ⚠️ **Catatan**: Bendahara hanya bisa mengedit pengajuan yang sedang dalam review mereka (status "Diteruskan ke Bendahara")

---

## 🎨 Tombol dan Ikon

| Tombol | Warna | Fungsi |
|--------|-------|--------|
| **Edit** | 🟡 Kuning | Mengubah data |
| **Delete** | 🔴 Merah | Menghapus data |
| **Info** | 🔵 Biru | Melihat detail |
| **Setujui** | 🟢 Hijau | Menyetujui pengajuan |
| **Tolak** | 🔴 Merah | Menolak pengajuan |

## 📱 Responsive Design

Semua fitur update dan delete **responsive** dan dapat digunakan di:
- 💻 Desktop
- 📱 Mobile
- 📱 Tablet

## 🔒 Keamanan

### Authorization
- Setiap user hanya bisa mengakses data miliknya sendiri
- Admin memiliki akses penuh ke semua data
- Bendahara memiliki akses terbatas sesuai perannya

### Validation
- Semua input divalidasi sebelum disimpan
- Konfirmasi diperlukan untuk aksi penghapusan
- Status pengajuan diperiksa sebelum update/delete

### Audit Trail
- Semua perubahan dicatat dalam audit trail
- Informasi user, waktu, dan aksi tersimpan

## ❗ Troubleshooting

### Masalah Umum

#### "Gagal update profil"
- **Penyebab**: Koneksi internet atau server error
- **Solusi**: Cek koneksi internet dan coba lagi

#### "Tidak dapat diubah"
- **Penyebab**: Status pengajuan sudah diproses
- **Solusi**: Hubungi admin untuk bantuan

#### "Akses ditolak"
- **Penyebab**: Tidak memiliki izin untuk aksi tersebut
- **Solusi**: Hubungi admin untuk mendapatkan izin

#### Modal tidak terbuka
- **Penyebab**: JavaScript error atau Bootstrap tidak dimuat
- **Solusi**: Refresh halaman atau cek koneksi internet

### Error Codes
- **404**: Data tidak ditemukan
- **403**: Akses ditolak
- **400**: Request tidak valid
- **500**: Error server

## 📞 Support

Jika mengalami masalah dengan fitur update dan delete:

1. **Cek** dokumentasi ini terlebih dahulu
2. **Refresh** halaman dan coba lagi
3. **Hubungi** admin sistem
4. **Laporkan** bug jika diperlukan

## 🔄 Update Terbaru

### Versi 1.0
- ✅ Fitur update dan delete untuk semua role
- ✅ Modal edit yang user-friendly
- ✅ Validasi input yang robust
- ✅ Audit trail untuk semua perubahan
- ✅ Responsive design
- ✅ Authorization yang aman

### Rencana Kedepan
- 🔄 Bulk operations
- 🔄 Advanced filtering
- 🔄 Export functionality
- 🔄 Email notifications
- 🔄 Version history 