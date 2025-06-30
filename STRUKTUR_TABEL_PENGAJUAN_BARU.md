# STRUKTUR TABEL PENGAJUAN BARU

## Overview
Dokumen ini menjelaskan struktur tabel pengajuan yang telah diperbarui dengan sistem 5 role dan workflow validasi multi-level.

## Struktur Tabel Pengajuan

### Field Utama
| Field | Tipe | Required | Deskripsi |
|-------|------|----------|-----------|
| `_id` | ObjectId | Auto | Primary key |
| `judul` | String | Yes | Jenis pengajuan/keperluan |
| `rincian` | String | No | Rincian pengajuan |
| `jumlah` | Number | Yes | Nominal pengajuan |
| `noGaji` | String | No | Nomor gaji |
| `jenisGaji` | String | Yes | Jenis gaji dengan opsi: |
| | | | - "Slip Gaji Rutin" |
| | | | - "Syarat Pengajuan Pinjaman Bank" |
| | | | - "Syarat BPJS" |
| | | | - "Riwayat Penghasilan" |
| `pengaju` | ObjectId | Yes | Reference ke User (PPABP yang membuat) |
| `ppabp` | ObjectId | Yes | Reference ke User (PPABP yang membuat) |
| `userDiajukan` | ObjectId | Yes | Reference ke User (User/Karyawan yang diajukan) |
| `tanggalPengajuan` | Date | Auto | Tanggal pengajuan dibuat |
| `dokumen` | [String] | No | Array path dokumen pendukung |
| `status` | String | Auto | Status workflow (enum) |
| `statusApproval` | Object | Auto | Status approval per role |
| `riwayatValidasi` | [Object] | Auto | Array riwayat validasi |
| `catatanPenolakan` | String | No | Catatan jika ditolak |
| `auditTrail` | [Object] | Auto | Array audit trail |
| `komentar` | [Object] | Auto | Array komentar |
| `currentLevel` | String | Auto | Level saat ini dalam workflow |
| `timestamps` | Object | Auto | Timestamp per level |

### Status Workflow
```javascript
enum: [
  'Menunggu Validasi PPABP',
  'Diteruskan ke Bendahara', 
  'Perlu Revisi',
  'Diteruskan ke PPK',
  'Revisi',
  'Diteruskan ke PPSPM',
  'Disetujui', 
  'Ditolak'
]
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

### Status Approval Object
```javascript
statusApproval: {
  ppabp: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' },
  bendahara: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' },
  ppk: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' },
  ppspm: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' }
}
```

### Workflow Stages
1. **PPABP** - Membuat pengajuan atas nama user/karyawan
2. **PPABP** - Validasi awal (Diteruskan ke Bendahara / Perlu Revisi)
3. **Bendahara** - Validasi (Diteruskan ke PPK / Perlu Revisi)
4. **PPK** - Validasi (Diteruskan ke PPSPM / Revisi)
5. **PPSPM** - Validasi akhir (Disetujui / Ditolak)

## Simbol Status untuk Frontend

### Simbol yang Digunakan
- ✅ **Checkmark Hijau** - Disetujui
- ❌ **Cross Merah** - Ditolak
- ⏳ **Jam Pasir** - Menunggu
- 🔄 **Refresh** - Diteruskan/Revisi

### Implementasi CSS
```css
.status-symbol {
  font-size: 18px;
  margin-right: 5px;
}

.status-approved { color: #28a745; }
.status-rejected { color: #dc3545; }
.status-waiting { color: #ffc107; }
.status-forwarded { color: #17a2b8; }
```

### Contoh Penggunaan
```html
<!-- PPABP Status -->
<span class="status-symbol status-approved">✅</span>
<span class="status-symbol status-waiting">⏳</span>
<span class="status-symbol status-rejected">❌</span>

<!-- Tooltip untuk detail -->
<div class="status-tooltip" title="Disetujui oleh PPABP pada 2024-01-15">
  <span class="status-symbol status-approved">✅</span>
</div>
```

## API Endpoints

### Pengajuan Management
- `POST /api/pengajuan` - Buat pengajuan baru (PPABP)
- `GET /api/pengajuan` - Ambil semua pengajuan (filtered by role)
- `GET /api/pengajuan/:id` - Ambil detail pengajuan
- `PUT /api/pengajuan/:id` - Update pengajuan (PPABP)
- `DELETE /api/pengajuan/:id` - Hapus pengajuan (PPABP)

### Validasi Endpoints
- `POST /api/pengajuan/:id/validasi-ppabp` - Validasi PPABP
- `POST /api/pengajuan/:id/validasi-bendahara` - Validasi Bendahara
- `POST /api/pengajuan/:id/validasi-ppk` - Validasi PPK
- `POST /api/pengajuan/:id/validasi-ppspm` - Validasi PPSPM

### Utility Endpoints
- `GET /api/pengajuan/jenis-gaji/options` - Ambil opsi jenis gaji
- `POST /api/pengajuan/:id/komentar` - Tambah komentar
- `GET /api/pengajuan/statistik/dashboard` - Statistik dashboard
- `GET /api/pengajuan/laporan/rekap` - Laporan rekapitulasi

## Contoh Data

### Pengajuan Baru
```javascript
{
  judul: "Pengajuan Slip Gaji Januari 2024",
  rincian: "Slip gaji untuk keperluan administrasi",
  jumlah: 5000000,
  noGaji: "GAJI-2024-001",
  jenisGaji: "Slip Gaji Rutin",
  pengaju: "507f1f77bcf86cd799439011", // PPABP ID
  ppabp: "507f1f77bcf86cd799439011", // PPABP ID
  userDiajukan: "507f1f77bcf86cd799439012", // User ID
  dokumen: ["uploads/slip-gaji-jan-2024.pdf"],
  status: "Menunggu Validasi PPABP",
  statusApproval: {
    ppabp: "Menunggu",
    bendahara: "Menunggu", 
    ppk: "Menunggu",
    ppspm: "Menunggu"
  }
}
```

### Pengajuan Setelah Validasi
```javascript
{
  // ... field lainnya
  status: "Diteruskan ke Bendahara",
  statusApproval: {
    ppabp: "Disetujui",
    bendahara: "Menunggu",
    ppk: "Menunggu", 
    ppspm: "Menunggu"
  },
  riwayatValidasi: [
    {
      level: "PPABP",
      validator: "507f1f77bcf86cd799439011",
      status: "Diteruskan",
      catatan: "Dokumen lengkap, diteruskan ke Bendahara",
      tanggal: "2024-01-15T10:30:00.000Z"
    }
  ],
  timestamps: {
    ppabp: "2024-01-15T10:30:00.000Z",
    bendahara: "2024-01-15T10:30:00.000Z"
  }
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

## Migration Notes

### Dari Sistem Lama
- Field `anggaran` diubah menjadi `pengajuan`
- Ditambahkan field `jenisGaji` dengan enum options
- Ditambahkan field `noGaji`
- Ditambahkan `statusApproval` object
- Ditambahkan `timestamps` object
- Workflow diubah dari 3 role ke 5 role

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