# Fitur Hapus Semua Riwayat Pengajuan - Admin Only

## Overview
Fitur ini memungkinkan **Admin** untuk menghapus **SEMUA** riwayat pengajuan anggaran yang ada di sistem. Fitur ini sangat berbahaya dan hanya boleh digunakan dalam kondisi tertentu.

## ⚠️ PERINGATAN PENTING

### Kapan Boleh Digunakan
- **Testing/Development**: Saat mengembangkan sistem
- **Data Cleanup**: Saat ingin membersihkan data lama
- **System Reset**: Saat ingin reset sistem ke kondisi awal
- **Migration**: Saat melakukan migrasi data

### Kapan TIDAK Boleh Digunakan
- **Production Live**: Saat sistem sedang digunakan user aktif
- **Data Penting**: Saat ada data pengajuan yang masih diperlukan
- **Audit Trail**: Saat data diperlukan untuk audit

## 🔧 Implementasi

### Backend

#### Route
```javascript
// Delete semua pengajuan (DELETE) - hanya admin yang bisa
router.delete('/', auth, isAdmin, anggaranController.deleteAllAnggaran);
```

#### Controller
```javascript
exports.deleteAllAnggaran = async (req, res) => {
  try {
    const { confirm } = req.body;
    
    if (!confirm || confirm !== 'HAPUS_SEMUA') {
      return res.status(400).json({ 
        message: 'Konfirmasi diperlukan. Kirim confirm: "HAPUS_SEMUA" untuk menghapus semua pengajuan.' 
      });
    }

    // Log sebelum menghapus
    const totalPengajuan = await Anggaran.countDocuments();
    console.log(`[ADMIN ACTION] Admin ${req.user.id} menghapus semua pengajuan (${totalPengajuan} records)`);

    // Hapus semua pengajuan
    const result = await Anggaran.deleteMany({});
    
    res.json({ 
      message: `Berhasil menghapus semua pengajuan (${result.deletedCount} records)`,
      deletedCount: result.deletedCount
    });
  } catch (err) {
    console.error('Error delete all anggaran:', err);
    res.status(500).json({ message: err.message });
  }
};
```

### Frontend

#### Button Location
- **Halaman**: Riwayat Pengajuan (`riwayat.html`)
- **Lokasi**: Header tabel "Daftar Pengajuan Anggaran"
- **Ikon**: Trash icon (Font Awesome)
- **Visibility**: Hanya muncul untuk admin

#### JavaScript Function
```javascript
window.deleteAllPengajuan = async function() {
  // 3 level konfirmasi untuk keamanan
  // 1. Confirm dialog
  // 2. Text input confirmation
  // 3. Final confirmation
  
  // API call dengan confirm parameter
  const res = await fetch(`${API_BASE}/api/anggaran`, {
    method: 'DELETE',
    headers: {
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ confirm: 'HAPUS_SEMUA' })
  });
};
```

## 🔒 Keamanan

### Authorization
- **Hanya Admin**: Role-based access control
- **Middleware**: `isAdmin` middleware check
- **Token**: JWT token validation

### Confirmation Levels
1. **Level 1**: Confirm dialog dengan peringatan
2. **Level 2**: Text input harus ketik "HAPUS_SEMUA"
3. **Level 3**: Final confirmation dialog

### Logging
- **Console Log**: Mencatat admin yang melakukan aksi
- **Timestamp**: Waktu penghapusan
- **Count**: Jumlah record yang dihapus

## 📋 Cara Penggunaan

### Untuk Admin
1. **Login** sebagai admin
2. **Buka** halaman "Riwayat"
3. **Lihat** tombol "Hapus Semua Riwayat" di header tabel "Daftar Pengajuan Anggaran"
4. **Klik** tombol tersebut
5. **Konfirmasi** 3 kali sesuai instruksi
6. **Tunggu** proses selesai

### Konfirmasi yang Diperlukan
1. **Dialog 1**: "Lanjutkan?"
2. **Input**: Ketik "HAPUS_SEMUA"
3. **Dialog 2**: "Tindakan ini TIDAK DAPAT DIBATALKAN!"

## 🚨 Dampak

### Yang Akan Dihapus
- ✅ Semua pengajuan anggaran
- ✅ Semua status (Menunggu, Disetujui, Ditolak)
- ✅ Semua audit trail pengajuan
- ✅ Semua dokumen terkait pengajuan

### Yang TIDAK Dihapus
- ✅ Data user (admin, bendahara, user)
- ✅ Data PDF yang diupload terpisah
- ✅ Konfigurasi sistem
- ✅ Log sistem

## 🔄 Recovery

### Backup Sebelum Hapus
```bash
# Backup database sebelum menghapus
mongodump --db your_database_name --out backup_before_delete
```

### Restore Jika Perlu
```bash
# Restore dari backup
mongorestore --db your_database_name backup_before_delete/your_database_name
```

## 📊 Monitoring

### Log yang Dicatat
```javascript
console.log(`[ADMIN ACTION] Admin ${req.user.id} menghapus semua pengajuan (${totalPengajuan} records)`);
```

### Response yang Dikembalikan
```json
{
  "message": "Berhasil menghapus semua pengajuan (150 records)",
  "deletedCount": 150
}
```

## 🛡️ Best Practices

### Sebelum Menggunakan
1. **Backup** database terlebih dahulu
2. **Notifikasi** semua user yang mungkin terpengaruh
3. **Maintenance Mode** aktifkan jika perlu
4. **Test** di environment development

### Setelah Menggunakan
1. **Verifikasi** data sudah terhapus
2. **Notifikasi** user bahwa sistem sudah bersih
3. **Monitor** sistem untuk memastikan tidak ada error
4. **Document** alasan penghapusan

## 🚫 Disable Fitur

### Jika Ingin Menonaktifkan
```javascript
// Comment atau hapus route
// router.delete('/', auth, isAdmin, anggaranController.deleteAllAnggaran);

// Atau tambahkan environment check
if (process.env.NODE_ENV === 'production') {
  // Disable in production
  return res.status(403).json({ message: 'Fitur ini dinonaktifkan di production' });
}
```

## 📞 Emergency Contact

Jika terjadi kesalahan penggunaan:
1. **Segera** hentikan akses user
2. **Restore** dari backup terbaru
3. **Investigate** penyebab kesalahan
4. **Update** prosedur keamanan

---

**⚠️ PERINGATAN**: Fitur ini sangat berbahaya dan dapat menghapus semua data pengajuan secara permanen. Gunakan dengan sangat hati-hati dan selalu backup data terlebih dahulu! 