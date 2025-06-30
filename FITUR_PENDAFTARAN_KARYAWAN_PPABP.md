# FITUR PENDAFTARAN KARYAWAN OLEH PPABP

## Deskripsi Fitur

PPABP (Pejabat Pembuat Anggaran Belanja Pegawai) memiliki menu khusus untuk mendaftarkan karyawan baru dengan field yang spesifik sesuai permintaan user.

## Field Pendaftaran Karyawan

### Field Wajib
1. **Nama** - Nama lengkap karyawan
2. **NIP** - Nomor Induk Pegawai (8-18 digit)
3. **Tempat Tanggal Lahir** - Tempat dan tanggal lahir karyawan
4. **Username** - Username untuk login (minimal 3 karakter, hanya huruf, angka, dan underscore)
5. **Password** - Password untuk login (minimal 6 karakter)

### Field Default (Otomatis)
- **Email**: `username@example.com`
- **Telepon**: `-`
- **Jabatan**: `Karyawan`
- **Unit Kerja**: `Unit Kerja`
- **Role**: `user`
- **Status**: `Aktif`

## API Endpoint

### Pendaftaran Karyawan Baru
```
POST /api/user/pendaftaran-karyawan
```

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "nama": "John Doe",
  "nip": "123456789012345",
  "ttl": "Jakarta, 15 Januari 1990",
  "username": "johndoe",
  "password": "password123"
}
```

**Response Success (201):**
```json
{
  "message": "Pendaftaran karyawan berhasil!",
  "data": {
    "_id": "64f8a1b2c3d4e5f6a7b8c9d0",
    "nama": "John Doe",
    "nip": "123456789012345",
    "ttl": "Jakarta, 15 Januari 1990",
    "username": "johndoe",
    "email": "johndoe@example.com",
    "telepon": "-",
    "jabatan": "Karyawan",
    "unitKerja": "Unit Kerja",
    "role": "user",
    "isActive": true,
    "createdAt": "2023-09-06T10:30:00.000Z",
    "updatedAt": "2023-09-06T10:30:00.000Z"
  }
}
```

## Validasi

### 1. Field Wajib
- Semua field (nama, nip, ttl, username, password) harus diisi
- Jika ada yang kosong, akan mengembalikan error 400

### 2. Format NIP
- Minimal 8 digit
- Maksimal 18 digit
- Hanya boleh berisi angka

### 3. Format Username
- Minimal 3 karakter
- Hanya boleh berisi huruf (a-z, A-Z), angka (0-9), dan underscore (_)
- Tidak boleh mengandung spasi atau karakter khusus lainnya

### 4. Format Password
- Minimal 6 karakter
- Tidak ada batasan karakter khusus

### 5. Uniqueness
- Username harus unik (tidak boleh sama dengan user lain)
- NIP harus unik (tidak boleh sama dengan user lain)

## Error Responses

### 1. Field Kosong
```json
{
  "message": "Semua field wajib diisi: nama, nip, tempat tanggal lahir, username, dan password."
}
```

### 2. NIP Invalid
```json
{
  "message": "NIP harus antara 8-18 digit."
}
```

### 3. Username Invalid
```json
{
  "message": "Username minimal 3 karakter."
}
```
atau
```json
{
  "message": "Username hanya boleh berisi huruf, angka, dan underscore (_)."
}
```

### 4. Password Invalid
```json
{
  "message": "Password minimal 6 karakter."
}
```

### 5. Username Sudah Ada
```json
{
  "message": "Username sudah digunakan."
}
```

### 6. NIP Sudah Ada
```json
{
  "message": "NIP sudah terdaftar."
}
```

### 7. Unauthorized
```json
{
  "message": "Hanya PPABP yang dapat mendaftarkan karyawan baru."
}
```

## Contoh Penggunaan

### 1. Pendaftaran Karyawan Sukses
```javascript
const response = await fetch('/api/user/pendaftaran-karyawan', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    nama: "Sarah Johnson",
    nip: "198501152010012001",
    ttl: "Bandung, 15 Januari 1985",
    username: "sarah.johnson",
    password: "sarah123"
  })
});

const result = await response.json();
console.log(result.message); // "Pendaftaran karyawan berhasil!"
```

### 2. Error Handling
```javascript
try {
  const response = await fetch('/api/user/pendaftaran-karyawan', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      nama: "Test User",
      nip: "123", // NIP terlalu pendek
      ttl: "Jakarta, 1 Januari 1990",
      username: "test",
      password: "123" // Password terlalu pendek
    })
  });

  if (!response.ok) {
    const error = await response.json();
    console.error('Error:', error.message);
  }
} catch (error) {
  console.error('Network error:', error);
}
```

## Logging

Setiap pendaftaran karyawan berhasil akan dicatat dalam log:
```
[PENDAFTARAN] Karyawan baru didaftarkan oleh PPABP <ppabp_id>: <nama> (<username>)
```

## Keamanan

1. **Authentication**: Hanya PPABP yang bisa mengakses endpoint ini
2. **Password Hashing**: Password akan di-hash menggunakan bcrypt sebelum disimpan
3. **Input Validation**: Semua input divalidasi untuk mencegah data yang tidak valid
4. **Duplicate Prevention**: Username dan NIP harus unik

## Integrasi dengan Sistem

Setelah karyawan didaftarkan:
1. Karyawan dapat login menggunakan username dan password yang dibuat
2. PPABP dapat membuat pengajuan atas nama karyawan yang baru didaftarkan
3. Karyawan dapat melihat status pengajuan yang dibuat atas namanya
4. Data karyawan dapat diupdate atau dihapus oleh PPABP

## Testing

### Test Cases
1. **Valid Registration**: Semua field valid
2. **Missing Fields**: Satu atau lebih field kosong
3. **Invalid NIP**: NIP terlalu pendek atau panjang
4. **Invalid Username**: Username dengan karakter tidak valid
5. **Weak Password**: Password terlalu pendek
6. **Duplicate Username**: Username sudah ada
7. **Duplicate NIP**: NIP sudah ada
8. **Unauthorized Access**: User non-PPABP mencoba akses

### Test Data
```json
{
  "valid": {
    "nama": "Test Karyawan",
    "nip": "123456789012345",
    "ttl": "Jakarta, 1 Januari 1990",
    "username": "test_karyawan",
    "password": "password123"
  },
  "invalid": {
    "nama": "",
    "nip": "123",
    "ttl": "",
    "username": "t",
    "password": "123"
  }
}
``` 