# PERUBAHAN SISTEM 5 ROLE - ARSIP KEUANGAN

## Overview
Sistem arsip keuangan telah diperbarui dari 3 role menjadi 5 role dengan workflow validasi multi-level yang lebih kompleks. Sistem ini mendukung pengajuan atas nama user/karyawan dengan berbagai jenis gaji.

## 5 Role Baru

### 1. **PPABP (Pejabat Pembuat Akuntansi Belanja Pegawai)**
- **Fungsi**: Membuat pengajuan atas nama user/karyawan
- **Akses**: 
  - Membuat pengajuan baru
  - Validasi awal pengajuan
  - Mendaftarkan karyawan baru
  - Melihat semua pengajuan yang dibuat
  - Update/delete pengajuan (hanya yang belum diproses)

### 2. **Bendahara**
- **Fungsi**: Validasi tingkat kedua
- **Akses**:
  - Melihat pengajuan yang diteruskan PPABP
  - Validasi pengajuan
  - Meneruskan ke PPK atau meminta revisi

### 3. **PPK (Pejabat Pembuat Komitmen)**
- **Fungsi**: Validasi tingkat ketiga
- **Akses**:
  - Melihat pengajuan yang diteruskan Bendahara
  - Validasi pengajuan
  - Meneruskan ke PPSPM atau meminta revisi

### 4. **PPSPM (Pejabat Penandatangan Surat Perintah Membayar)**
- **Fungsi**: Validasi akhir
- **Akses**:
  - Melihat pengajuan yang diteruskan PPK
  - Validasi akhir pengajuan
  - Menyetujui atau menolak pengajuan

### 5. **User/Karyawan**
- **Fungsi**: Penerima pengajuan
- **Akses**:
  - Melihat pengajuan atas namanya
  - Menambah komentar
  - Melihat status approval

## Workflow Validasi Multi-Level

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

## Jenis Gaji yang Didukung

Sistem mendukung 4 jenis gaji utama:

### 1. **Slip Gaji Rutin**
- Untuk keperluan administrasi rutin
- Slip gaji bulanan karyawan

### 2. **Syarat Pengajuan Pinjaman Bank**
- Untuk keperluan pengajuan pinjaman
- Dokumen pendukung pinjaman bank

### 3. **Syarat BPJS**
- Untuk keperluan administrasi BPJS
- Dokumen pendukung BPJS

### 4. **Riwayat Penghasilan**
- Untuk keperluan riwayat penghasilan
- Dokumen pendukung riwayat gaji

## Struktur Data Pengajuan

### Field Utama
```javascript
{
  judul: String,           // Jenis pengajuan/keperluan
  rincian: String,         // Rincian pengajuan
  jumlah: Number,          // Nominal pengajuan
  noGaji: String,          // Nomor gaji
  jenisGaji: String,       // Jenis gaji (enum)
  pengaju: ObjectId,       // PPABP yang membuat
  ppabp: ObjectId,         // PPABP yang membuat
  userDiajukan: ObjectId,  // User yang diajukan
  tanggalPengajuan: Date,  // Tanggal pengajuan
  dokumen: [String],       // Array dokumen pendukung
  status: String,          // Status workflow
  statusApproval: {        // Status approval per role
    ppabp: String,
    bendahara: String,
    ppk: String,
    ppspm: String
  }
}
```

### Jenis Gaji Options
```javascript
enum: [
  'Slip Gaji Rutin',
  'Syarat Pengajuan Pinjaman Bank',
  'Syarat BPJS',
  'Riwayat Penghasilan'
]
```

## Fitur Baru

### 1. **Pendaftaran Karyawan oleh PPABP**
- PPABP dapat mendaftarkan karyawan baru
- Field: nama, nip, ttl, username, password
- Validasi NIP unik
- Default role: 'user'

### 2. **Pengajuan Atas Nama User/Karyawan**
- PPABP membuat pengajuan untuk user lain
- User dapat melihat pengajuan atas namanya
- Tracking lengkap dari pembuatan hingga approval

### 3. **Status Approval dengan Simbol**
- ✅ Checkmark hijau = Disetujui
- ❌ Cross merah = Ditolak  
- ⏳ Jam pasir = Menunggu
- 🔄 Refresh = Diteruskan/Revisi

### 4. **Audit Trail Lengkap**
- Tracking semua aksi per user
- Timestamp untuk setiap level
- Riwayat validasi detail
- Komentar dan catatan

### 5. **Filter dan Pencarian**
- Filter berdasarkan status
- Pencarian berdasarkan no gaji
- Filter berdasarkan jenis gaji
- Filter berdasarkan tanggal
- Filter berdasarkan nominal

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login user
- `POST /api/auth/register` - Register user (PPABP only)
- `POST /api/auth/register-karyawan` - Register karyawan (PPABP only)

### Pengajuan Management
- `POST /api/pengajuan` - Buat pengajuan (PPABP)
- `GET /api/pengajuan` - Ambil pengajuan (filtered by role)
- `GET /api/pengajuan/:id` - Detail pengajuan
- `PUT /api/pengajuan/:id` - Update pengajuan (PPABP)
- `DELETE /api/pengajuan/:id` - Hapus pengajuan (PPABP)

### Validasi
- `POST /api/pengajuan/:id/validasi-ppabp` - Validasi PPABP
- `POST /api/pengajuan/:id/validasi-bendahara` - Validasi Bendahara
- `POST /api/pengajuan/:id/validasi-ppk` - Validasi PPK
- `POST /api/pengajuan/:id/validasi-ppspm` - Validasi PPSPM

### Utility
- `GET /api/pengajuan/jenis-gaji/options` - Opsi jenis gaji
- `POST /api/pengajuan/:id/komentar` - Tambah komentar
- `GET /api/pengajuan/statistik/dashboard` - Statistik dashboard
- `GET /api/pengajuan/laporan/rekap` - Laporan rekapitulasi

## Middleware Authentication

### Role-Based Access Control
```javascript
// Middleware untuk setiap role
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Token tidak valid' });
    }
    
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Akses ditolak' });
    }
    
    next();
  };
};

// Penggunaan
app.post('/api/pengajuan', requireRole(['ppabp']), createPengajuan);
app.post('/api/pengajuan/:id/validasi-bendahara', requireRole(['bendahara']), validasiBendahara);
```

## Database Schema

### User Model
```javascript
{
  nama: String,
  email: String,
  password: String,
  role: {
    type: String,
    enum: ['ppabp', 'bendahara', 'ppk', 'ppspm', 'user']
  },
  nip: String,
  ttl: String,
  isActive: Boolean
}
```

### Pengajuan Model
```javascript
{
  judul: String,
  rincian: String,
  jumlah: Number,
  noGaji: String,
  jenisGaji: {
    type: String,
    enum: [
      'Slip Gaji Rutin',
      'Syarat Pengajuan Pinjaman Bank',
      'Syarat BPJS',
      'Riwayat Penghasilan'
    ]
  },
  pengaju: ObjectId,
  ppabp: ObjectId,
  userDiajukan: ObjectId,
  status: String,
  statusApproval: Object,
  riwayatValidasi: [Object],
  auditTrail: [Object],
  timestamps: Object
}
```

## Frontend Implementation

### Form Pengajuan
```html
<form id="pengajuanForm">
  <div class="form-group">
    <label>Jenis Gaji:</label>
    <select name="jenisGaji" required>
      <option value="">Pilih Jenis Gaji</option>
      <option value="Slip Gaji Rutin">Slip Gaji Rutin</option>
      <option value="Syarat Pengajuan Pinjaman Bank">Syarat Pengajuan Pinjaman Bank</option>
      <option value="Syarat BPJS">Syarat BPJS</option>
      <option value="Riwayat Penghasilan">Riwayat Penghasilan</option>
    </select>
  </div>
  <!-- field lainnya -->
</form>
```

### Tabel Status
```html
<table>
  <thead>
    <tr>
      <th>Judul</th>
      <th>Jenis Gaji</th>
      <th>PPABP</th>
      <th>Bendahara</th>
      <th>PPK</th>
      <th>PPSPM</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Slip Gaji Jan 2024</td>
      <td>Slip Gaji Rutin</td>
      <td><span class="status-symbol status-approved">✅</span></td>
      <td><span class="status-symbol status-waiting">⏳</span></td>
      <td><span class="status-symbol status-waiting">⏳</span></td>
      <td><span class="status-symbol status-waiting">⏳</span></td>
      <td>Diteruskan ke Bendahara</td>
    </tr>
  </tbody>
</table>
```

## Testing

### Test Cases
1. **Validasi Jenis Gaji**
   - Test dengan jenis gaji valid
   - Test dengan jenis gaji invalid
   - Test dengan jenis gaji kosong

2. **Workflow Validation**
   - Test setiap stage workflow
   - Test role-based access
   - Test status approval updates

3. **Frontend Integration**
   - Test dropdown jenis gaji
   - Test status symbol display
   - Test filtering by jenis gaji

### Test Data
```javascript
// Valid jenis gaji
const validJenisGaji = [
  'Slip Gaji Rutin',
  'Syarat Pengajuan Pinjaman Bank', 
  'Syarat BPJS',
  'Riwayat Penghasilan'
];

// Test pengajuan
const testPengajuan = {
  judul: "Test Pengajuan",
  jumlah: 1000000,
  jenisGaji: "Slip Gaji Rutin",
  userDiajukanId: "user_id_here"
};
```

## Migration dari Sistem Lama

### Perubahan Utama
1. **Role**: 3 role → 5 role
2. **Workflow**: Linear → Multi-level validation
3. **Pengajuan**: Atas nama sendiri → Atas nama user/karyawan
4. **Jenis Gaji**: Free text → Enum options
5. **Status**: Simple → Complex dengan simbol

### Database Migration
```javascript
// Update existing records
db.pengajuan.updateMany(
  { jenisGaji: { $exists: false } },
  { $set: { jenisGaji: "Slip Gaji Rutin" } }
);

// Add statusApproval if not exists
db.pengajuan.updateMany(
  { statusApproval: { $exists: false } },
  { 
    $set: { 
      statusApproval: {
        ppabp: "Menunggu",
        bendahara: "Menunggu",
        ppk: "Menunggu", 
        ppspm: "Menunggu"
      }
    } 
  }
);
```

## Keamanan

### Authentication
- JWT token based authentication
- Role-based access control
- Password hashing dengan bcrypt
- Session management

### Authorization
- Middleware untuk setiap endpoint
- Validasi role per aksi
- Validasi kepemilikan data
- Audit trail untuk semua aksi

## Monitoring dan Logging

### Audit Trail
- Semua aksi dicatat dengan timestamp
- User yang melakukan aksi
- Detail perubahan data
- Level validasi

### Error Handling
- Centralized error handling
- Detailed error messages
- Error logging
- User-friendly error responses

## Deployment

### Environment Variables
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/arsip-keuangan
JWT_SECRET=your-secret-key
NODE_ENV=development
```

### Dependencies
```json
{
  "express": "^4.18.2",
  "mongoose": "^7.5.0",
  "bcryptjs": "^2.4.3",
  "jsonwebtoken": "^9.0.2",
  "multer": "^1.4.5-lts.1",
  "cors": "^2.8.5",
  "dotenv": "^16.3.1"
}
```

## Support dan Maintenance

### Backup Strategy
- Regular database backup
- File upload backup
- Configuration backup

### Monitoring
- Server health monitoring
- Database performance monitoring
- Error rate monitoring
- User activity monitoring

### Updates
- Regular security updates
- Feature updates
- Bug fixes
- Performance improvements 