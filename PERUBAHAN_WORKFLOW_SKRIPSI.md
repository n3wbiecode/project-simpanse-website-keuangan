# PERUBAHAN WORKFLOW SISTEM ARSIP KEUNGAN - SKRIPSI

## 1. PERUBAHAN WORKFLOW PENGAJUAN ANGGARAN

### 1.1 Workflow Sebelum Perubahan
```
User → Buat Pengajuan → Admin Review → Bendahara Review → Selesai
```

### 1.2 Workflow Setelah Perubahan

#### 1.2.1 Workflow User Biasa
```
User → Buat Pengajuan (Kegiatan/Pembelian/Perjalanan/Operasional) 
     → Status: "Menunggu Review Admin"
     → Admin Review (Teruskan/Tolak)
     → Jika Diteruskan: Status: "Diteruskan ke Bendahara"
     → Bendahara Validasi (Setujui/Tolak)
     → Status: "Disetujui" atau "Ditolak"
```

#### 1.2.2 Workflow Admin (Pengajuan Gaji)
```
Admin → Buat Pengajuan Gaji → Pilih Karyawan → Isi Form Gaji
      → Status: "Diteruskan ke Bendahara" (Langsung)
      → Bendahara Validasi (Setujui/Tolak)
      → Status: "Disetujui" atau "Ditolak"
```

#### 1.2.3 Workflow Bendahara
```
Bendahara → Lihat Pengajuan (Status: "Diteruskan ke Bendahara")
          → Review Detail → Validasi (Setujui/Tolak dengan Catatan)
          → Update Status
```

## 2. PERUBAHAN ROLE DAN HAK AKSES

### 2.1 Pembatasan Role yang Ketat

#### 2.1.1 User (Karyawan)
**SEBELUM:**
- Bisa membuat semua jenis pengajuan
- Akses terbatas ke data sendiri

**SESUDAH:**
- Hanya bisa membuat pengajuan: Kegiatan, Pembelian, Perjalanan Dinas, Operasional
- **TIDAK BISA** membuat pengajuan Gaji
- Melihat riwayat pengajuan sendiri
- Menambah komentar

#### 2.1.2 Admin
**SEBELUM:**
- Bisa membuat semua jenis pengajuan
- Review semua pengajuan

**SESUDAH:**
- **HANYA** bisa membuat pengajuan Gaji untuk karyawan
- Pilih karyawan dari dropdown user yang tersedia
- Review pengajuan user (teruskan/tolak)
- Melihat laporan rekapitulasi
- Mengelola user

#### 2.1.3 Bendahara
**SEBELUM:**
- Bisa membuat pengajuan
- Review pengajuan

**SESUDAH:**
- **TIDAK BISA** membuat pengajuan
- **HANYA** validasi pengajuan (setujui/tolak)
- Melihat semua pengajuan
- Menambah komentar

## 3. PERUBAHAN FITUR UTAMA

### 3.1 Form Pengajuan Dinamis

#### 3.1.1 Kategori Kegiatan
**Field yang Ditampilkan:**
- Tanggal Kegiatan (required)
- Lokasi (required)

#### 3.1.2 Kategori Pembelian
**Field yang Ditampilkan:**
- Nama Barang/Jasa (required)
- Vendor/Supplier (optional)

#### 3.1.3 Kategori Perjalanan Dinas
**Field yang Ditampilkan:**
- Tujuan (required)
- Tanggal Berangkat (required)
- Tanggal Pulang (required)

#### 3.1.4 Kategori Gaji (Admin Only)
**Field yang Ditampilkan:**
- Periode Gaji (required)
- Pilih Karyawan (dropdown dari user yang tersedia)
- Jabatan (required)

### 3.2 Dashboard Role-Based

#### 3.2.1 Dashboard User
**Statistik:**
- Total pengajuan pribadi
- Total nominal pribadi
- Status: Menunggu, Disetujui, Ditolak

**Fitur:**
- Quick access ke form pengajuan
- Riwayat pengajuan sendiri

#### 3.2.2 Dashboard Admin
**Statistik:**
- Total pengajuan (semua)
- Total nominal (semua)
- Status: Menunggu, Diteruskan, Disetujui, Ditolak

**Fitur:**
- Pengajuan menunggu review
- Quick actions: Teruskan/Tolak
- Link ke laporan rekapitulasi

#### 3.2.3 Dashboard Bendahara
**Statistik:**
- Total pengajuan untuk validasi
- Total nominal untuk validasi
- Status: Menunggu Validasi, Disetujui, Ditolak

**Fitur:**
- Pengajuan menunggu validasi
- Quick actions: Setujui/Tolak
- Detail view pengajuan

### 3.3 Sistem File Upload

#### 3.3.1 Fitur Baru
- **Multiple file upload** (max 5 file)
- **File type validation**: PDF, JPG, JPEG, PNG, DOCX
- **File size limit**: 5MB per file
- **Automatic directory creation**
- **Secure file storage**

#### 3.3.2 Implementasi
```javascript
// File upload configuration
const upload = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      // Auto-create uploads directory
      const uploadsDir = path.join(__dirname, '../uploads');
      if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
      }
      cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + '-' + file.originalname);
    }
  }),
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|jpg|jpeg|png|docx/;
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.test(ext)) {
      cb(null, true);
    } else {
      cb(new Error('File type not allowed'), false);
    }
  },
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});
```

## 4. PERUBAHAN KEAMANAN

### 4.1 Role-Based Access Control (RBAC)

#### 4.1.1 Middleware Implementation
```javascript
// Authentication middleware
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

// Authorization middleware
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Akses ditolak" });
    }
    next();
  };
}
```

#### 4.1.2 Route Protection
```javascript
// Route protection examples
router.post('/', auth, authorizeRoles('user', 'admin'), upload.array('dokumen', 5), anggaranController.createAnggaran);
router.patch('/:id/teruskan', auth, authorizeRoles('admin'), anggaranController.teruskanKeBendahara);
router.patch('/:id/validasi', auth, authorizeRoles('bendahara'), anggaranController.validateAnggaran);
router.get('/laporan/rekap', auth, authorizeRoles('admin'), anggaranController.laporanRekap);
```

### 4.2 Frontend Security

#### 4.2.1 Role Validation
```javascript
// Role validation in frontend
const userRole = localStorage.getItem('role');

// Prevent bendahara from accessing pengajuan page
if (userRole === 'bendahara') {
  alert('Bendahara tidak dapat membuat pengajuan. Tugas bendahara hanya memvalidasi pengajuan.');
  window.location.href = 'bendahara-dashboard.html';
}

// Dynamic navigation based on role
if (role === 'admin') {
  dashboardLink.href = 'admin-dashboard.html';
  document.getElementById('userLink').style.display = 'block';
} else if (role === 'bendahara') {
  dashboardLink.href = 'bendahara-dashboard.html';
  pengajuanLink.style.display = 'none'; // Hide pengajuan link
} else {
  dashboardLink.href = 'dashboard.html';
}
```

## 5. PERUBAHAN DATABASE

### 5.1 Model Anggaran

#### 5.1.1 Perubahan Schema
```javascript
const AnggaranSchema = new mongoose.Schema({
  kategori: {
    type: String,
    enum: ['Gaji', 'Kegiatan', 'Pembelian', 'Perjalanan Dinas', 'Operasional'],
    required: true
  },
  pengaju: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  judul: { type: String, required: true },
  rincian: { type: String },
  jumlah: { type: Number, required: true },
  tanggalPengajuan: { type: Date, default: Date.now },
  dokumen: [{ type: String }], // Changed from String to [String]
  status: {
    type: String,
    enum: ['Menunggu Review Admin', 'Diteruskan ke Bendahara', 'Disetujui', 'Ditolak'],
    default: 'Menunggu Review Admin'
  },
  detailKategori: { type: Object }, // Dynamic fields based on category
  auditTrail: [AuditTrailSchema],
  komentar: [KomentarSchema],
});
```

#### 5.1.2 Audit Trail Schema
```javascript
const AuditTrailSchema = new mongoose.Schema({
  aksi: String, // 'Pengajuan dibuat', 'Disetujui', 'Ditolak', etc.
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tanggal: { type: Date, default: Date.now },
  keterangan: String
});
```

## 6. PERUBAHAN API

### 6.1 New Endpoints

#### 6.1.1 User Management
- `GET /api/users/users` - Get users for admin (role "user" only)

#### 6.1.2 Anggaran Management
- `PATCH /api/anggaran/:id/validasi` - Validate anggaran (bendahara)
- `GET /api/anggaran/statistik/dashboard` - Get dashboard statistics

### 6.2 Modified Endpoints

#### 6.2.1 Create Anggaran
**Changes:**
- Added role validation
- Added file upload support
- Added dynamic status setting for admin gaji submissions
- Added audit trail logging

```javascript
// Admin gaji submissions go directly to bendahara
status: (kategori === 'Gaji' && req.user.role === 'admin') ? 
  'Diteruskan ke Bendahara' : 'Menunggu Review Admin'
```

## 7. PERUBAHAN UI/UX

### 7.1 Dynamic Navigation
- Sidebar menyesuaikan dengan role user
- Link yang tidak relevan disembunyikan
- Redirect otomatis untuk role yang tidak sesuai

### 7.2 Form Validation
- Client-side validation
- Server-side validation
- User-friendly error messages

### 7.3 Responsive Design
- Mobile-friendly interface
- Bootstrap 5.3.0 implementation
- Consistent styling across all pages

## 8. IMPACT ANALYSIS

### 8.1 Positive Impacts
1. **Efisiensi Workflow**: Admin gaji langsung ke bendahara
2. **Keamanan**: RBAC yang ketat
3. **User Experience**: Interface yang lebih intuitif
4. **Audit Trail**: Tracking yang lengkap
5. **File Management**: Upload yang aman dan terstruktur

### 8.2 Technical Improvements
1. **Code Quality**: Better error handling
2. **Performance**: Optimized database queries
3. **Maintainability**: Modular code structure
4. **Scalability**: RESTful API design

## 9. TESTING SCENARIOS

### 9.1 User Role Testing
- User membuat pengajuan kegiatan
- User tidak bisa membuat pengajuan gaji
- User melihat riwayat sendiri

### 9.2 Admin Role Testing
- Admin membuat pengajuan gaji untuk user
- Admin review pengajuan user
- Admin melihat laporan

### 9.3 Bendahara Role Testing
- Bendahara validasi pengajuan
- Bendahara tidak bisa membuat pengajuan
- Bendahara melihat statistik

### 9.4 Security Testing
- Unauthorized access attempts
- Role bypass attempts
- File upload security

## 10. DEPLOYMENT CHANGES

### 10.1 Environment Variables
```bash
MONGO_URI=mongodb+srv://...
JWT_SECRET=your-secret-key
```

### 10.2 Build Process
- Backend: `npm install && npm start`
- Frontend: Static deployment on Vercel

### 10.3 File Storage
- Automatic uploads directory creation
- Secure file storage on server
- File access through static routes

---

**Dokumentasi ini menjelaskan perubahan signifikan yang dilakukan pada sistem arsip keuangan untuk keperluan skripsi.** 