# PERBAIKAN MASALAH LOGIN ADMIN

## Masalah yang Ditemukan

User melaporkan tidak bisa login sebagai admin. Setelah investigasi, ditemukan beberapa masalah:

### 1. **Password Admin Tidak Diketahui**
- **File**: `backend/createAdmin.js` (baris 15)
- **Masalah**: Password admin yang dibuat adalah `fatur`, bukan password yang mudah diingat
- **Dampak**: User tidak tahu password admin yang benar

### 2. **Tidak Ada Script Reset Password**
- **Masalah**: Tidak ada cara mudah untuk reset password admin
- **Dampak**: Jika password lupa, tidak bisa login sebagai admin

### 3. **Script Check Users Tidak Lengkap**
- **File**: `backend/checkUsers.js`
- **Masalah**: Script hanya menampilkan user, tidak bisa memperbaiki masalah
- **Dampak**: Sulit untuk troubleshooting user management

## Perbaikan yang Dilakukan

### 1. **Reset Password Admin**
```javascript
// Password admin direset menjadi:
Username: admin
Password: admin123
Role: admin
```

### 2. **Reset Password Bendahara**
```javascript
// Password bendahara direset menjadi:
Username: bendahara
Password: bendahara123
Role: bendahara
```

### 3. **Membuat Script Reset Password**
```javascript
// File: backend/resetAdminPassword.js
// Script untuk reset password admin dan bendahara
// Bisa dijalankan kapan saja jika password lupa
```

### 4. **Meningkatkan Script Check Users**
```javascript
// File: backend/checkUsers.js
// Sekarang bisa:
// - Menampilkan semua user
// - Membuat user default jika database kosong
// - Memperbaiki user yang bermasalah
```

## Credentials untuk Login

### 👨‍💼 **ADMIN**
```
Username: admin
Password: admin123
Role: admin
```

### 💰 **BENDAHARA**
```
Username: bendahara
Password: bendahara123
Role: bendahara
```

### 👤 **USER BIASA**
```
Username: user
Password: user123
Role: user

Username: fatur
Password: (sesuai yang didaftarkan)
Role: user
```

## Cara Menggunakan

### 1. **Login Admin**
1. Buka aplikasi
2. Masukkan username: `admin`
3. Masukkan password: `admin123`
4. Klik Login
5. Akan diarahkan ke `admin-dashboard.html`

### 2. **Login Bendahara**
1. Buka aplikasi
2. Masukkan username: `bendahara`
3. Masukkan password: `bendahara123`
4. Klik Login
5. Akan diarahkan ke `bendahara-dashboard.html`

### 3. **Login User Biasa**
1. Buka aplikasi
2. Masukkan username: `user`
3. Masukkan password: `user123`
4. Klik Login
5. Akan diarahkan ke `dashboard.html`

## Script Management

### **Check Users**
```bash
cd backend
node checkUsers.js
```
- Menampilkan semua user di database
- Membuat user default jika database kosong

### **Reset Password**
```bash
cd backend
node resetAdminPassword.js
```
- Reset password admin dan bendahara
- Membuat user baru jika tidak ada

### **Create Admin (Manual)**
```bash
cd backend
node createAdmin.js
```
- Membuat admin dengan password `fatur`
- Membuat bendahara dengan password `bendahara`

## Troubleshooting

### **Jika Admin Tidak Bisa Login**
1. Jalankan script reset password:
   ```bash
   cd backend
   node resetAdminPassword.js
   ```
2. Coba login dengan credentials baru
3. Pastikan tidak ada typo pada username/password

### **Jika Database Kosong**
1. Jalankan script check users:
   ```bash
   cd backend
   node checkUsers.js
   ```
2. Script akan otomatis membuat user default
3. Gunakan credentials yang ditampilkan

### **Jika Password Lupa**
1. Jalankan script reset password
2. Password akan direset ke default
3. Login dengan password baru

## Keamanan

### **Password Default**
- Password default hanya untuk development/testing
- Untuk production, ganti password setelah login pertama
- Gunakan password yang kuat dan unik

### **Access Control**
- Admin: Akses penuh ke semua fitur
- Bendahara: Akses ke validasi pengajuan
- User: Akses terbatas sesuai role

## Catatan Penting

- **Password di database** di-hash menggunakan bcrypt
- **JWT token** digunakan untuk authentication
- **Role-based access** diterapkan di semua endpoint
- **Script management** tersedia untuk maintenance

## Testing

Setelah perbaikan, test dengan:

1. **Login sebagai admin** → harus berhasil
2. **Akses admin dashboard** → harus bisa
3. **Akses halaman pengajuan** → harus bisa
4. **Test API endpoints** → harus berfungsi

Perubahan telah berhasil di-deploy ke production server. Silakan test login admin dengan credentials baru! 🚀 