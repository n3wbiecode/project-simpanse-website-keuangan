# PERUBAHAN SISTEM ARSIP KEUNGAN - DOKUMENTASI SKRIPSI

## 1. PENDAHULUAN

### 1.1 Latar Belakang Perubahan
Sistem Arsip Keuangan telah mengalami perubahan signifikan dalam arsitektur, workflow, dan fitur-fitur yang disediakan. Perubahan ini dilakukan untuk meningkatkan efisiensi, keamanan, dan user experience sesuai dengan kebutuhan organisasi.

### 1.2 Tujuan Perubahan
- Implementasi role-based access control (RBAC) yang lebih ketat
- Optimasi workflow pengajuan anggaran
- Peningkatan keamanan sistem
- Perbaikan user interface dan experience
- Penambahan fitur audit trail dan logging

## 2. ARSITEKTUR SISTEM

### 2.1 Teknologi yang Digunakan
- **Frontend**: HTML5, CSS3, JavaScript (Vanilla), Bootstrap 5.3.0
- **Backend**: Node.js, Express.js 4.18.2
- **Database**: MongoDB dengan Mongoose ODM
- **Authentication**: JWT (JSON Web Token)
- **File Upload**: Multer dengan disk storage
- **Deployment**: Render (Backend), Vercel (Frontend)

### 2.2 Struktur Sistem
```
arsip-keuangan/
├── backend/
│   ├── controllers/     # Business logic
│   ├── models/         # Database schemas
│   ├── routes/         # API endpoints
│   ├── middleware/     # Authentication & authorization
│   ├── utils/          # Helper functions
│   └── server.js       # Main server file
└── frontend/
    ├── js/            # Client-side logic
    ├── css/           # Styling
    ├── img/           # Assets
    └── *.html         # Pages
```

## 3. ROLE-BASED ACCESS CONTROL (RBAC)

### 3.1 Definisi Role
Sistem memiliki 3 role utama dengan hak akses yang berbeda:

#### 3.1.1 User (Karyawan)
**Hak Akses:**
- Membuat pengajuan anggaran (kecuali Gaji)
- Melihat riwayat pengajuan sendiri
- Menambah komentar pada pengajuan
- Mengedit profil pribadi

**Kategori Pengajuan:**
- Kegiatan/Acara
- Pembelian Barang/Jasa
- Perjalanan Dinas
- Operasional Kantor

#### 3.1.2 Admin
**Hak Akses:**
- Membuat pengajuan gaji untuk karyawan
- Melihat semua pengajuan
- Meneruskan pengajuan ke bendahara
- Menolak pengajuan dengan catatan
- Melihat laporan rekapitulasi
- Mengelola user

**Kategori Pengajuan:**
- Gaji Karyawan (khusus)

#### 3.1.3 Bendahara
**Hak Akses:**
- Memvalidasi pengajuan (setujui/tolak)
- Melihat semua pengajuan
- Menambah komentar
- Melihat statistik dashboard

**Pembatasan:**
- Tidak bisa membuat pengajuan
- Tidak bisa mengelola user

### 3.2 Implementasi RBAC

#### 3.2.1 Middleware Authentication
```javascript
// backend/middleware/auth.js
function auth(req, res, next) {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token missing" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Token invalid" });
  }
}

function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Akses ditolak" });
    }
    next();
  };
}
```

#### 3.2.2 Route Protection
```javascript
// Contoh route protection
router.post('/', auth, authorizeRoles('user', 'admin'), upload.array('dokumen', 5), anggaranController.createAnggaran);
router.patch('/:id/validasi', auth, authorizeRoles('bendahara'), anggaranController.validateAnggaran);
```

## 4. WORKFLOW PENGAJUAN ANGGARAN

### 4.1 Workflow User Biasa
```
1. User Login → Dashboard User
2. Buat Pengajuan → Pilih Kategori (Kegiatan/Pembelian/Perjalanan/Operasional)
3. Isi Form → Upload Dokumen (opsional)
4. Submit → Status: "Menunggu Review Admin"
5. Admin Review → Teruskan ke Bendahara atau Tolak
6. Bendahara Validasi → Setujui atau Tolak dengan Catatan
7. Selesai → Status: "Disetujui" atau "Ditolak"
```

### 4.2 Workflow Admin (Pengajuan Gaji)
```
1. Admin Login → Dashboard Admin
2. Buat Pengajuan → Pilih Kategori "Gaji"
3. Pilih Karyawan → Dropdown user yang tersedia
4. Isi Form Gaji → Periode, Jabatan, Jumlah
5. Submit → Status: "Diteruskan ke Bendahara" (langsung)
6. Bendahara Validasi → Setujui atau Tolak
7. Selesai → Status: "Disetujui" atau "Ditolak"
```

### 4.3 Workflow Bendahara
```
1. Bendahara Login → Dashboard Bendahara
2. Lihat Pengajuan → Status "Diteruskan ke Bendahara"
3. Review Detail → Lihat dokumen dan informasi
4. Validasi → Setujui atau Tolak dengan Catatan
5. Update Status → "Disetujui" atau "Ditolak"
```

## 5. FITUR UTAMA SISTEM

### 5.1 Dashboard Role-Based
Setiap role memiliki dashboard yang berbeda:

#### 5.1.1 Dashboard User
- Statistik pengajuan pribadi
- Riwayat pengajuan sendiri
- Quick access ke form pengajuan

#### 5.1.2 Dashboard Admin
- Statistik semua pengajuan
- Pengajuan menunggu review
- Quick actions (teruskan/tolak)
- Link ke laporan

#### 5.1.3 Dashboard Bendahara
- Statistik pengajuan untuk validasi
- Pengajuan menunggu validasi
- Quick actions (setujui/tolak)

### 5.2 Form Pengajuan Dinamis
Form pengajuan menyesuaikan dengan kategori yang dipilih:

#### 5.2.1 Kategori Kegiatan
- Tanggal Kegiatan
- Lokasi

#### 5.2.2 Kategori Pembelian
- Nama Barang/Jasa
- Vendor/Supplier

#### 5.2.3 Kategori Perjalanan Dinas
- Tujuan
- Tanggal Berangkat
- Tanggal Pulang

#### 5.2.4 Kategori Gaji (Admin)
- Periode Gaji
- Pilih Karyawan (dropdown)
- Jabatan

### 5.3 File Upload System
- Support multiple file upload (max 5 file)
- File types: PDF, JPG, JPEG, PNG, DOCX
- File size limit: 5MB per file
- Automatic directory creation
- Secure file storage

### 5.4 Audit Trail
Setiap aksi dalam sistem dicatat:
```javascript
auditTrail: [{
  aksi: 'Pengajuan dibuat',
  user: userId,
  keterangan: 'Detail aksi',
  tanggal: Date
}]
```

## 6. KEAMANAN SISTEM

### 6.1 Authentication
- JWT-based authentication
- Token expiration handling
- Secure password hashing (bcrypt)

### 6.2 Authorization
- Role-based access control
- Route-level protection
- Function-level authorization

### 6.3 Data Validation
- Input sanitization
- File type validation
- Size limit enforcement
- Required field validation

### 6.4 Error Handling
- Global error handler
- Detailed error logging
- User-friendly error messages

## 7. DATABASE DESIGN

### 7.1 User Model
```javascript
{
  nama: String,
  ttl: String,
  nip: String,
  username: String,
  password: String (hashed),
  role: String (enum: ['user', 'admin', 'bendahara'])
}
```

### 7.2 Anggaran Model
```javascript
{
  kategori: String (enum: ['Gaji', 'Kegiatan', 'Pembelian', 'Perjalanan Dinas', 'Operasional']),
  pengaju: ObjectId (ref: 'User'),
  judul: String,
  rincian: String,
  jumlah: Number,
  tanggalPengajuan: Date,
  dokumen: [String], // Array of file paths
  status: String (enum: ['Menunggu Review Admin', 'Diteruskan ke Bendahara', 'Disetujui', 'Ditolak']),
  detailKategori: Object, // Dynamic fields based on category
  auditTrail: [AuditTrailSchema],
  komentar: [KomentarSchema]
}
```

## 8. API ENDPOINTS

### 8.1 Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration

### 8.2 User Management
- `GET /api/users/me` - Get current user
- `PUT /api/users/edit` - Edit user profile
- `GET /api/users/users` - Get users (admin only)

### 8.3 Anggaran Management
- `POST /api/anggaran` - Create anggaran
- `GET /api/anggaran` - Get anggaran list
- `GET /api/anggaran/:id` - Get anggaran detail
- `PATCH /api/anggaran/:id/teruskan` - Forward to bendahara (admin)
- `PATCH /api/anggaran/:id/validasi` - Validate anggaran (bendahara)
- `POST /api/anggaran/:id/komentar` - Add comment
- `GET /api/anggaran/statistik/dashboard` - Get statistics
- `GET /api/anggaran/laporan/rekap` - Get report (admin)

## 9. DEPLOYMENT & INFRASTRUCTURE

### 9.1 Backend Deployment (Render)
- Environment: Node.js
- Build command: `npm install`
- Start command: `npm start`
- Environment variables: MONGO_URI, JWT_SECRET

### 9.2 Frontend Deployment (Vercel)
- Framework: Static HTML/CSS/JS
- Build output: Frontend directory
- Custom domain support

### 9.3 Database (MongoDB Atlas)
- Cloud-hosted MongoDB
- Automatic backups
- Connection string management

## 10. TESTING & VALIDATION

### 10.1 Functional Testing
- User registration and login
- Role-based access control
- Pengajuan creation and workflow
- File upload functionality
- Dashboard functionality

### 10.2 Security Testing
- Authentication bypass attempts
- Authorization testing
- Input validation testing
- File upload security

### 10.3 Performance Testing
- API response times
- File upload performance
- Database query optimization

## 11. MONITORING & LOGGING

### 11.1 Application Logs
- Request logging
- Error logging
- Authentication logging
- Audit trail logging

### 11.2 Performance Monitoring
- Response time monitoring
- Error rate monitoring
- Database performance monitoring

## 12. MAINTENANCE & UPDATES

### 12.1 Regular Maintenance
- Database optimization
- Log rotation
- Security updates
- Dependency updates

### 12.2 Backup Strategy
- Database backups
- File storage backups
- Configuration backups

## 13. KESIMPULAN

Sistem Arsip Keuangan telah berhasil diimplementasikan dengan fitur-fitur yang komprehensif dan keamanan yang tinggi. Perubahan besar yang dilakukan meliputi:

1. **Implementasi RBAC** yang ketat dan terstruktur
2. **Workflow pengajuan** yang efisien dan sesuai kebutuhan
3. **Dashboard role-based** yang informatif
4. **Sistem file upload** yang aman dan reliable
5. **Audit trail** yang lengkap untuk tracking
6. **API design** yang RESTful dan scalable
7. **Security measures** yang komprehensif
8. **Deployment strategy** yang modern dan reliable

Sistem ini siap untuk digunakan dalam lingkungan produksi dan dapat dikembangkan lebih lanjut sesuai kebutuhan organisasi.

---

**Dokumentasi ini dibuat untuk keperluan skripsi dan dapat digunakan sebagai referensi teknis untuk pengembangan dan maintenance sistem.** 