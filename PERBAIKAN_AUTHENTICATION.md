# PERBAIKAN MASALAH AUTHENTICATION

## Masalah yang Ditemukan

Setelah testing dengan `test-pengajuan.html`, ditemukan error 403 (Forbidden) pada semua endpoint API. Setelah investigasi mendalam, ditemukan beberapa masalah:

### 1. **Login Response Tidak Lengkap**
- **File**: `backend/routes/auth.js` (baris 18-20)
- **Masalah**: Response login hanya mengirim `token` dan `role`, tidak mengirim informasi user lainnya
- **Dampak**: Frontend tidak bisa menyimpan `userId`, `username`, `nama` ke localStorage

### 2. **LocalStorage Tidak Lengkap**
- **File**: `frontend/js/main.js` (baris 45-47)
- **Masalah**: Saat login, hanya `token` dan `role` yang disimpan
- **Dampak**: Halaman lain tidak bisa mengakses informasi user yang diperlukan

### 3. **Missing Debug Endpoint**
- **File**: `backend/routes/auth.js`
- **Masalah**: Tidak ada endpoint `/api/auth/me` untuk debugging authentication
- **Dampak**: Sulit untuk debug masalah token dan user info

## Perbaikan yang Dilakukan

### 1. **Memperbaiki Login Response Backend**
```javascript
// KODE LAMA:
res.json({ token, role: user.role });

// KODE BARU:
res.json({ 
  token, 
  role: user.role,
  id: user._id,
  username: user.username,
  nama: user.nama
});
```

### 2. **Memperbaiki Frontend Login Handler**
```javascript
// KODE LAMA:
localStorage.setItem('token', data.token);
localStorage.setItem('role', data.role);

// KODE BARU:
localStorage.setItem('token', data.token);
localStorage.setItem('role', data.role);
localStorage.setItem('userId', data.id || data.userId);
localStorage.setItem('username', data.username);
localStorage.setItem('nama', data.nama);
```

### 3. **Menambahkan Debug Endpoint**
```javascript
// Route untuk debugging - get current user info
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      id: user._id,
      nama: user.nama,
      username: user.username,
      role: user.role,
      ttl: user.ttl,
      nip: user.nip
    });
  } catch (error) {
    console.error('Error in /me route:', error);
    res.status(500).json({ message: "Internal server error" });
  }
});
```

### 4. **Meningkatkan Test Page**
- Menambahkan token validation
- Menambahkan debug endpoint test
- Menambahkan raw response viewer
- Menambahkan detailed error logging

## File yang Diperbaiki

1. **`backend/routes/auth.js`** - Perbaikan login response dan tambah debug endpoint
2. **`frontend/js/main.js`** - Perbaikan localStorage storage
3. **`frontend/test-pengajuan.html`** - Enhanced debugging tools

## Cara Testing Setelah Perbaikan

### 1. **Login Ulang**
- Logout dari sistem
- Login kembali dengan user yang valid
- Periksa localStorage di browser dev tools

### 2. **Gunakan Test Page**
- Buka `test-pengajuan.html`
- Klik "Check Auth Status" untuk melihat informasi token
- Klik "Validate Token" untuk memeriksa JWT token
- Klik "Test /api/auth/me" untuk test authentication

### 3. **Test API Endpoints**
- Klik "Get All Pengajuan" untuk test GET /api/anggaran
- Klik "Create Test Pengajuan" untuk test POST /api/anggaran
- Klik "Get Statistik" untuk test GET /api/anggaran/statistik/dashboard

## Expected Results

Setelah perbaikan, seharusnya:

1. ✅ **Login berhasil** dan menyimpan semua informasi user
2. ✅ **Token valid** dan tidak expired
3. ✅ **API endpoints** berfungsi dengan status 200
4. ✅ **Halaman pengajuan** bisa diakses oleh semua role
5. ✅ **Debug tools** memberikan informasi yang jelas

## Troubleshooting

Jika masih ada masalah:

### 1. **Token Expired**
- Logout dan login ulang
- Periksa JWT expiration time

### 2. **CORS Issues**
- Periksa browser console untuk CORS errors
- Pastikan origin diizinkan di backend

### 3. **Network Issues**
- Periksa koneksi internet
- Pastikan backend server aktif

### 4. **Database Issues**
- Periksa koneksi MongoDB
- Pastikan user data ada di database

## Debug Commands

### Browser Console
```javascript
// Check localStorage
console.log('Token:', localStorage.getItem('token'));
console.log('User ID:', localStorage.getItem('userId'));
console.log('Role:', localStorage.getItem('role'));

// Decode JWT token
const token = localStorage.getItem('token');
const payload = JSON.parse(atob(token.split('.')[1]));
console.log('Token payload:', payload);
```

### Test API Manually
```bash
# Test auth endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" \
     https://website-keuangan.onrender.com/api/auth/me

# Test anggaran endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" \
     https://website-keuangan.onrender.com/api/anggaran
```

## Catatan Penting

- **JWT Token** memiliki expiration time 1 hari
- **LocalStorage** akan terhapus saat logout atau clear browser
- **Backend logs** akan menampilkan detail authentication process
- **Test page** memberikan informasi debugging yang lengkap

Perubahan telah berhasil di-deploy ke production server. Silakan test kembali dengan login ulang! 🚀 