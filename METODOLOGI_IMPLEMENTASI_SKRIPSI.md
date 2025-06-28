# METODOLOGI DAN IMPLEMENTASI SISTEM ARSIP KEUNGAN - SKRIPSI

## 1. METODOLOGI PENGEMBANGAN

### 1.1 Metodologi yang Digunakan
Sistem Arsip Keuangan dikembangkan menggunakan **Agile Development** dengan pendekatan **Iterative and Incremental Development**. Metodologi ini dipilih karena:

1. **Fleksibilitas**: Dapat menyesuaikan perubahan requirement
2. **Iterative**: Pengembangan bertahap dengan testing berkelanjutan
3. **User Feedback**: Melibatkan feedback user untuk perbaikan
4. **Risk Management**: Mengurangi risiko kegagalan dengan testing early

### 1.2 Tahapan Pengembangan

#### 1.2.1 Tahap 1: Analisis Kebutuhan
- **Requirement Gathering**: Mengumpulkan kebutuhan sistem
- **User Story Mapping**: Mendefinisikan fitur berdasarkan role
- **System Architecture Design**: Merancang arsitektur sistem

#### 1.2.2 Tahap 2: Design & Planning
- **Database Design**: Merancang struktur database
- **API Design**: Merancang endpoint API
- **UI/UX Design**: Merancang interface pengguna
- **Security Planning**: Merancang sistem keamanan

#### 1.2.3 Tahap 3: Development
- **Backend Development**: Implementasi API dan business logic
- **Frontend Development**: Implementasi interface
- **Database Implementation**: Setup dan konfigurasi database
- **Integration**: Integrasi frontend-backend

#### 1.2.4 Tahap 4: Testing & Deployment
- **Unit Testing**: Testing komponen individual
- **Integration Testing**: Testing integrasi sistem
- **User Acceptance Testing**: Testing dengan user
- **Deployment**: Deployment ke production

## 2. ARSITEKTUR SISTEM

### 2.1 Three-Tier Architecture
```
┌─────────────────┐
│   Presentation  │ ← Frontend (HTML/CSS/JS)
├─────────────────┤
│   Application   │ ← Backend (Node.js/Express)
├─────────────────┤
│     Data        │ ← Database (MongoDB)
└─────────────────┘
```

### 2.2 Technology Stack

#### 2.2.1 Frontend Technologies
- **HTML5**: Struktur halaman web
- **CSS3**: Styling dan layout
- **JavaScript (ES6+)**: Client-side logic
- **Bootstrap 5.3.0**: UI framework
- **Fetch API**: HTTP requests

#### 2.2.2 Backend Technologies
- **Node.js**: Runtime environment
- **Express.js 4.18.2**: Web framework
- **MongoDB**: NoSQL database
- **Mongoose**: ODM (Object Document Mapper)
- **JWT**: Authentication
- **Multer**: File upload handling
- **bcrypt**: Password hashing

#### 2.2.3 Development Tools
- **Git**: Version control
- **GitHub**: Code repository
- **Render**: Backend hosting
- **Vercel**: Frontend hosting
- **MongoDB Atlas**: Cloud database

## 3. IMPLEMENTASI BACKEND

### 3.1 Project Structure
```
backend/
├── controllers/          # Business logic
│   ├── authController.js
│   ├── userController.js
│   ├── anggaranController.js
│   └── pdfController.js
├── models/              # Database schemas
│   ├── User.js
│   ├── Anggaran.js
│   └── PDF.js
├── routes/              # API endpoints
│   ├── auth.js
│   ├── user.js
│   ├── anggaran.js
│   ├── admin.js
│   └── pdf.js
├── middleware/          # Authentication & authorization
│   └── auth.js
├── utils/              # Helper functions
│   ├── db.js
│   └── upload.js
├── uploads/            # File storage
├── package.json
└── server.js
```

### 3.2 Database Implementation

#### 3.2.1 Connection Setup
```javascript
// utils/db.js
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
```

#### 3.2.2 User Model
```javascript
// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const UserSchema = new mongoose.Schema({
  nama: { type: String, required: true },
  ttl: { type: String, required: true },
  nip: { type: String, required: true, unique: true },
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['user', 'admin', 'bendahara'], 
    default: 'user' 
  }
}, { timestamps: true });

// Password hashing middleware
UserSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Password verification method
UserSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

#### 3.2.3 Anggaran Model
```javascript
// models/Anggaran.js
const mongoose = require('mongoose');

const AuditTrailSchema = new mongoose.Schema({
  aksi: String,
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tanggal: { type: Date, default: Date.now },
  keterangan: String
});

const KomentarSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  komentar: String,
  tanggal: { type: Date, default: Date.now }
});

const AnggaranSchema = new mongoose.Schema({
  kategori: {
    type: String,
    enum: ['Gaji', 'Kegiatan', 'Pembelian', 'Perjalanan Dinas', 'Operasional'],
    required: true
  },
  pengaju: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  judul: { type: String, required: true },
  rincian: String,
  jumlah: { type: Number, required: true },
  tanggalPengajuan: { type: Date, default: Date.now },
  dokumen: [{ type: String }],
  status: {
    type: String,
    enum: ['Menunggu Review Admin', 'Diteruskan ke Bendahara', 'Disetujui', 'Ditolak'],
    default: 'Menunggu Review Admin'
  },
  detailKategori: { type: Object },
  auditTrail: [AuditTrailSchema],
  komentar: [KomentarSchema]
}, { timestamps: true });
```

### 3.3 Authentication & Authorization

#### 3.3.1 JWT Implementation
```javascript
// middleware/auth.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res.status(401).json({ message: "Token missing" });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: "User tidak ditemukan" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    res.status(403).json({ message: "Token invalid" });
  }
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: "Akses ditolak" });
    }
    next();
  };
};
```

#### 3.3.2 Login Controller
```javascript
// controllers/authController.js
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({ username });
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Username atau password salah" });
    }

    res.json({
      _id: user._id,
      nama: user.nama,
      username: user.username,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};
```

### 3.4 File Upload System

#### 3.4.1 Multer Configuration
```javascript
// utils/upload.js
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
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
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /pdf|jpg|jpeg|png|docx/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error('File type not allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

module.exports = upload;
```

### 3.5 API Implementation

#### 3.5.1 Anggaran Controller
```javascript
// controllers/anggaranController.js
const Anggaran = require('../models/Anggaran');
const User = require('../models/User');

const createAnggaran = async (req, res) => {
  try {
    const { kategori, judul, rincian, jumlah, detailKategori } = req.body;
    
    // File handling
    const dokumen = req.files ? req.files.map(file => file.filename) : [];
    
    // Status logic based on role and category
    let status = 'Menunggu Review Admin';
    if (kategori === 'Gaji' && req.user.role === 'admin') {
      status = 'Diteruskan ke Bendahara';
    }

    const anggaran = new Anggaran({
      kategori,
      pengaju: req.user._id,
      judul,
      rincian,
      jumlah,
      dokumen,
      status,
      detailKategori,
      auditTrail: [{
        aksi: 'Pengajuan dibuat',
        user: req.user._id,
        keterangan: `Pengajuan ${kategori} dibuat`
      }]
    });

    await anggaran.save();
    res.status(201).json(anggaran);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAnggaran = async (req, res) => {
  try {
    let query = {};
    
    // Role-based filtering
    if (req.user.role === 'user') {
      query.pengaju = req.user._id;
    }
    
    const anggaran = await Anggaran.find(query)
      .populate('pengaju', 'nama username')
      .sort({ createdAt: -1 });
    
    res.json(anggaran);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
```

## 4. IMPLEMENTASI FRONTEND

### 4.1 Project Structure
```
frontend/
├── css/
│   └── style.css
├── js/
│   ├── main.js
│   ├── dashboard.js
│   ├── admin-dashboard.js
│   ├── bendahara-dashboard.js
│   ├── pengajuan.js
│   └── riwayat.js
├── img/
│   └── logo.png
├── index.html
├── dashboard.html
├── admin-dashboard.html
├── bendahara-dashboard.html
├── pengajuan.html
├── riwayat.html
└── register.html
```

### 4.2 Authentication Management

#### 4.2.1 Token Management
```javascript
// js/main.js
class AuthManager {
  static setToken(token) {
    localStorage.setItem('token', token);
  }

  static getToken() {
    return localStorage.getItem('token');
  }

  static removeToken() {
    localStorage.removeItem('token');
  }

  static isAuthenticated() {
    return !!this.getToken();
  }

  static logout() {
    this.removeToken();
    localStorage.removeItem('user');
    window.location.href = 'index.html';
  }
}
```

#### 4.2.2 API Client
```javascript
// js/main.js
class ApiClient {
  static baseURL = 'https://your-backend-url.onrender.com/api';

  static async request(endpoint, options = {}) {
    const token = AuthManager.getToken();
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { 'Authorization': `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    try {
      const response = await fetch(`${this.baseURL}${endpoint}`, config);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Network error');
      }
      
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  static async get(endpoint) {
    return this.request(endpoint);
  }

  static async post(endpoint, data) {
    return this.request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  static async patch(endpoint, data) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }
}
```

### 4.3 Dynamic Form Implementation

#### 4.3.1 Category-Based Form Fields
```javascript
// js/pengajuan.js
class DynamicForm {
  static showCategoryFields(category) {
    // Hide all category-specific fields
    document.querySelectorAll('.category-field').forEach(field => {
      field.style.display = 'none';
    });

    // Show fields based on category
    switch(category) {
      case 'Kegiatan':
        this.showKegiatanFields();
        break;
      case 'Pembelian':
        this.showPembelianFields();
        break;
      case 'Perjalanan Dinas':
        this.showPerjalananFields();
        break;
      case 'Gaji':
        this.showGajiFields();
        break;
      case 'Operasional':
        this.showOperasionalFields();
        break;
    }
  }

  static showKegiatanFields() {
    document.getElementById('tanggalKegiatan').style.display = 'block';
    document.getElementById('lokasi').style.display = 'block';
  }

  static showGajiFields() {
    document.getElementById('periodeGaji').style.display = 'block';
    document.getElementById('pilihKaryawan').style.display = 'block';
    document.getElementById('jabatan').style.display = 'block';
    this.loadUsers();
  }

  static async loadUsers() {
    try {
      const users = await ApiClient.get('/users/users');
      const select = document.getElementById('karyawanSelect');
      select.innerHTML = '<option value="">Pilih Karyawan</option>';
      
      users.forEach(user => {
        const option = document.createElement('option');
        option.value = user._id;
        option.textContent = user.nama;
        select.appendChild(option);
      });
    } catch (error) {
      console.error('Error loading users:', error);
    }
  }
}
```

### 4.4 Dashboard Implementation

#### 4.4.1 Role-Based Dashboard
```javascript
// js/dashboard.js
class Dashboard {
  static async loadDashboard() {
    const user = JSON.parse(localStorage.getItem('user'));
    
    try {
      const stats = await ApiClient.get('/anggaran/statistik/dashboard');
      this.updateStatistics(stats);
      this.loadRecentPengajuan();
    } catch (error) {
      console.error('Error loading dashboard:', error);
    }
  }

  static updateStatistics(stats) {
    document.getElementById('totalPengajuan').textContent = stats.totalPengajuan;
    document.getElementById('totalNominal').textContent = 
      new Intl.NumberFormat('id-ID', { 
        style: 'currency', 
        currency: 'IDR' 
      }).format(stats.totalNominal);
    
    // Update status counts
    document.getElementById('menunggu').textContent = stats.menunggu;
    document.getElementById('disetujui').textContent = stats.disetujui;
    document.getElementById('ditolak').textContent = stats.ditolak;
  }

  static async loadRecentPengajuan() {
    try {
      const pengajuan = await ApiClient.get('/anggaran?limit=5');
      this.renderPengajuanList(pengajuan);
    } catch (error) {
      console.error('Error loading recent pengajuan:', error);
    }
  }

  static renderPengajuanList(pengajuan) {
    const container = document.getElementById('recentPengajuan');
    container.innerHTML = '';

    pengajuan.forEach(item => {
      const card = this.createPengajuanCard(item);
      container.appendChild(card);
    });
  }
}
```

## 5. SECURITY IMPLEMENTATION

### 5.1 Input Validation
```javascript
// Frontend validation
function validateForm() {
  const judul = document.getElementById('judul').value.trim();
  const jumlah = document.getElementById('jumlah').value;
  const kategori = document.getElementById('kategori').value;

  if (!judul || !jumlah || !kategori) {
    alert('Semua field wajib diisi');
    return false;
  }

  if (isNaN(jumlah) || jumlah <= 0) {
    alert('Jumlah harus berupa angka positif');
    return false;
  }

  return true;
}

// Backend validation
const validateAnggaran = (req, res, next) => {
  const { judul, jumlah, kategori } = req.body;

  if (!judul || !jumlah || !kategori) {
    return res.status(400).json({ message: "Semua field wajib diisi" });
  }

  if (isNaN(jumlah) || jumlah <= 0) {
    return res.status(400).json({ message: "Jumlah harus berupa angka positif" });
  }

  next();
};
```

### 5.2 CORS Configuration
```javascript
// server.js
const cors = require('cors');

app.use(cors({
  origin: ['https://your-frontend-url.vercel.app', 'http://localhost:3000'],
  credentials: true
}));
```

### 5.3 Error Handling
```javascript
// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  
  if (err.name === 'MulterError') {
    return res.status(400).json({ message: 'File upload error' });
  }
  
  res.status(500).json({ message: 'Internal server error' });
});
```

## 6. TESTING STRATEGY

### 6.1 Unit Testing
- Controller functions
- Model methods
- Utility functions

### 6.2 Integration Testing
- API endpoints
- Database operations
- File upload functionality

### 6.3 User Acceptance Testing
- Role-based access
- Workflow testing
- UI/UX testing

## 7. DEPLOYMENT STRATEGY

### 7.1 Environment Configuration
```javascript
// Environment variables
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/database
JWT_SECRET=your-super-secret-jwt-key
NODE_ENV=production
PORT=5000
```

### 7.2 Build Process
```json
// package.json
{
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "build": "npm install"
  }
}
```

### 7.3 Monitoring
- Application logs
- Error tracking
- Performance monitoring
- Database monitoring

---

**Dokumentasi ini menjelaskan implementasi teknis sistem arsip keuangan untuk keperluan skripsi.** 