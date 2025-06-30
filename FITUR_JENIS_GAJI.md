# FITUR JENIS GAJI - ARSIP KEUANGAN

## Overview
Fitur jenis gaji memungkinkan PPABP untuk memilih jenis gaji yang spesifik saat membuat pengajuan atas nama user/karyawan. Sistem mendukung 4 jenis gaji utama yang umum digunakan dalam administrasi kepegawaian.

## Jenis Gaji yang Didukung

### 1. **Slip Gaji Rutin**
- **Deskripsi**: Slip gaji bulanan rutin karyawan
- **Kegunaan**: 
  - Administrasi kepegawaian rutin
  - Bukti penghasilan bulanan
  - Laporan keuangan internal
- **Dokumen Pendukung**: Slip gaji resmi dari HRD/Keuangan
- **Contoh Penggunaan**: "Slip Gaji Januari 2024 untuk John Doe"

### 2. **Syarat Pengajuan Pinjaman Bank**
- **Deskripsi**: Dokumen pendukung untuk pengajuan pinjaman bank
- **Kegunaan**:
  - Pengajuan KPR (Kredit Pemilikan Rumah)
  - Pengajuan kredit kendaraan
  - Pengajuan kredit usaha
  - Pengajuan kartu kredit
- **Dokumen Pendukung**: 
  - Slip gaji 3 bulan terakhir
  - Surat keterangan kerja
  - SK pengangkatan
- **Contoh Penggunaan**: "Syarat Pinjaman Bank BCA untuk KPR"

### 3. **Syarat BPJS**
- **Deskripsi**: Dokumen pendukung untuk administrasi BPJS
- **Kegunaan**:
  - Pendaftaran BPJS Kesehatan
  - Pendaftaran BPJS Ketenagakerjaan
  - Perubahan data BPJS
  - Klaim BPJS
- **Dokumen Pendukung**:
  - Slip gaji terbaru
  - Kartu keluarga
  - KTP
- **Contoh Penggunaan**: "Syarat BPJS Kesehatan untuk Jane Smith"

### 4. **Riwayat Penghasilan**
- **Deskripsi**: Dokumen riwayat penghasilan karyawan
- **Kegunaan**:
  - Laporan pajak tahunan
  - Pengajuan visa/permit
  - Evaluasi kinerja
  - Audit internal
- **Dokumen Pendukung**:
  - Slip gaji tahun berjalan
  - Bukti potong pajak
  - Laporan penghasilan
- **Contoh Penggunaan**: "Riwayat Penghasilan 2023 untuk Bob Wilson"

## Implementasi Backend

### Model Schema
```javascript
jenisGaji: { 
  type: String, 
  enum: [
    'Slip Gaji Rutin',
    'Syarat Pengajuan Pinjaman Bank',
    'Syarat BPJS',
    'Riwayat Penghasilan'
  ],
  required: true
}
```

### Controller Validation
```javascript
// Validasi jenis gaji
const validJenisGaji = [
  'Slip Gaji Rutin',
  'Syarat Pengajuan Pinjaman Bank',
  'Syarat BPJS',
  'Riwayat Penghasilan'
];

if (!validJenisGaji.includes(jenisGaji)) {
  return res.status(400).json({ 
    message: 'Jenis gaji tidak valid. Pilihan yang tersedia: ' + validJenisGaji.join(', ')
  });
}
```

### API Endpoint
```javascript
// GET /api/pengajuan/jenis-gaji/options
exports.getJenisGajiOptions = async (req, res) => {
  try {
    const jenisGajiOptions = [
      'Slip Gaji Rutin',
      'Syarat Pengajuan Pinjaman Bank',
      'Syarat BPJS',
      'Riwayat Penghasilan'
    ];
    
    res.json({
      options: jenisGajiOptions,
      message: 'Opsi jenis gaji berhasil diambil'
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
```

## Implementasi Frontend

### Form Pengajuan
```html
<div class="form-group">
  <label for="jenisGaji">Jenis Gaji *</label>
  <select id="jenisGaji" name="jenisGaji" class="form-control" required>
    <option value="">Pilih Jenis Gaji</option>
    <option value="Slip Gaji Rutin">Slip Gaji Rutin</option>
    <option value="Syarat Pengajuan Pinjaman Bank">Syarat Pengajuan Pinjaman Bank</option>
    <option value="Syarat BPJS">Syarat BPJS</option>
    <option value="Riwayat Penghasilan">Riwayat Penghasilan</option>
  </select>
  <small class="form-text text-muted">
    Pilih jenis gaji sesuai keperluan pengajuan
  </small>
</div>
```

### JavaScript untuk Load Options
```javascript
// Load jenis gaji options dari API
async function loadJenisGajiOptions() {
  try {
    const response = await fetch('/api/pengajuan/jenis-gaji/options', {
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    if (response.ok) {
      const data = await response.json();
      const select = document.getElementById('jenisGaji');
      
      // Clear existing options
      select.innerHTML = '<option value="">Pilih Jenis Gaji</option>';
      
      // Add new options
      data.options.forEach(option => {
        const optionElement = document.createElement('option');
        optionElement.value = option;
        optionElement.textContent = option;
        select.appendChild(optionElement);
      });
    }
  } catch (error) {
    console.error('Error loading jenis gaji options:', error);
  }
}

// Call on page load
document.addEventListener('DOMContentLoaded', loadJenisGajiOptions);
```

### Form Validation
```javascript
// Client-side validation
function validatePengajuanForm() {
  const jenisGaji = document.getElementById('jenisGaji').value;
  
  if (!jenisGaji) {
    alert('Jenis gaji harus dipilih');
    return false;
  }
  
  const validOptions = [
    'Slip Gaji Rutin',
    'Syarat Pengajuan Pinjaman Bank',
    'Syarat BPJS',
    'Riwayat Penghasilan'
  ];
  
  if (!validOptions.includes(jenisGaji)) {
    alert('Jenis gaji tidak valid');
    return false;
  }
  
  return true;
}
```

## Tampilan Tabel

### Kolom Jenis Gaji
```html
<table class="table">
  <thead>
    <tr>
      <th>Nama</th>
      <th>NIP</th>
      <th>No Gaji</th>
      <th>Jenis Gaji</th>
      <th>Tanggal Upload</th>
      <th>Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>John Doe</td>
      <td>123456789012345</td>
      <td>GJ-2024-001</td>
      <td>
        <span class="badge badge-primary">Slip Gaji Rutin</span>
      </td>
      <td>15/01/2024</td>
      <td>Diteruskan ke Bendahara</td>
    </tr>
  </tbody>
</table>
```

### CSS Styling untuk Badge
```css
.badge {
  padding: 0.25em 0.6em;
  font-size: 0.75em;
  font-weight: 700;
  line-height: 1;
  text-align: center;
  white-space: nowrap;
  vertical-align: baseline;
  border-radius: 0.25rem;
}

.badge-primary {
  color: #fff;
  background-color: #007bff;
}

.badge-success {
  color: #fff;
  background-color: #28a745;
}

.badge-warning {
  color: #212529;
  background-color: #ffc107;
}

.badge-info {
  color: #fff;
  background-color: #17a2b8;
}
```

## Filter dan Pencarian

### Filter berdasarkan Jenis Gaji
```javascript
// Filter pengajuan berdasarkan jenis gaji
function filterByJenisGaji(jenisGaji) {
  const url = new URL(window.location);
  url.searchParams.set('jenisGaji', jenisGaji);
  window.location.href = url.toString();
}

// Filter dropdown
function createJenisGajiFilter() {
  const filterContainer = document.getElementById('jenisGajiFilter');
  const select = document.createElement('select');
  select.className = 'form-control';
  select.onchange = (e) => filterByJenisGaji(e.target.value);
  
  const options = [
    { value: '', text: 'Semua Jenis Gaji' },
    { value: 'Slip Gaji Rutin', text: 'Slip Gaji Rutin' },
    { value: 'Syarat Pengajuan Pinjaman Bank', text: 'Syarat Pengajuan Pinjaman Bank' },
    { value: 'Syarat BPJS', text: 'Syarat BPJS' },
    { value: 'Riwayat Penghasilan', text: 'Riwayat Penghasilan' }
  ];
  
  options.forEach(option => {
    const optionElement = document.createElement('option');
    optionElement.value = option.value;
    optionElement.textContent = option.text;
    select.appendChild(optionElement);
  });
  
  filterContainer.appendChild(select);
}
```

### API Query Parameter
```javascript
// GET /api/pengajuan?jenisGaji=Slip%20Gaji%20Rutin
const response = await fetch('/api/pengajuan?jenisGaji=' + encodeURIComponent(jenisGaji), {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Statistik dan Laporan

### Statistik per Jenis Gaji
```javascript
// Laporan rekapitulasi per jenis gaji
const perJenisGaji = await Pengajuan.aggregate([
  { $match: filter },
  { $group: { 
    _id: "$jenisGaji", 
    jumlah: { $sum: 1 }, 
    totalNominal: { $sum: "$jumlah" } 
  }}
]);
```

### Tampilan Statistik
```html
<div class="row">
  <div class="col-md-3">
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">Slip Gaji Rutin</h5>
        <p class="card-text">15 pengajuan</p>
        <p class="card-text">Total: Rp 75.000.000</p>
      </div>
    </div>
  </div>
  <div class="col-md-3">
    <div class="card">
      <div class="card-body">
        <h5 class="card-title">Syarat Pinjaman Bank</h5>
        <p class="card-text">8 pengajuan</p>
        <p class="card-text">Total: Rp 40.000.000</p>
      </div>
    </div>
  </div>
  <!-- ... lainnya -->
</div>
```

## Testing

### Test Cases untuk Jenis Gaji

#### 1. **Validasi Input**
```javascript
describe('Jenis Gaji Validation', () => {
  test('should accept valid jenis gaji', () => {
    const validJenisGaji = [
      'Slip Gaji Rutin',
      'Syarat Pengajuan Pinjaman Bank',
      'Syarat BPJS',
      'Riwayat Penghasilan'
    ];
    
    validJenisGaji.forEach(jenis => {
      expect(validateJenisGaji(jenis)).toBe(true);
    });
  });
  
  test('should reject invalid jenis gaji', () => {
    const invalidJenisGaji = [
      'Gaji Pokok',
      'Tunjangan',
      'Bonus',
      '',
      null,
      undefined
    ];
    
    invalidJenisGaji.forEach(jenis => {
      expect(validateJenisGaji(jenis)).toBe(false);
    });
  });
});
```

#### 2. **API Testing**
```javascript
describe('Jenis Gaji API', () => {
  test('should return jenis gaji options', async () => {
    const response = await request(app)
      .get('/api/pengajuan/jenis-gaji/options')
      .set('Authorization', `Bearer ${token}`);
    
    expect(response.status).toBe(200);
    expect(response.body.options).toHaveLength(4);
    expect(response.body.options).toContain('Slip Gaji Rutin');
  });
  
  test('should create pengajuan with valid jenis gaji', async () => {
    const pengajuanData = {
      judul: 'Test Pengajuan',
      jumlah: 1000000,
      jenisGaji: 'Slip Gaji Rutin',
      userDiajukanId: 'user_id'
    };
    
    const response = await request(app)
      .post('/api/pengajuan')
      .set('Authorization', `Bearer ${ppabpToken}`)
      .send(pengajuanData);
    
    expect(response.status).toBe(201);
    expect(response.body.jenisGaji).toBe('Slip Gaji Rutin');
  });
});
```

#### 3. **Frontend Testing**
```javascript
describe('Jenis Gaji Frontend', () => {
  test('should load jenis gaji options in dropdown', () => {
    render(<PengajuanForm />);
    
    const select = screen.getByLabelText('Jenis Gaji');
    expect(select).toBeInTheDocument();
    
    const options = screen.getAllByRole('option');
    expect(options).toHaveLength(5); // 4 options + 1 placeholder
  });
  
  test('should filter by jenis gaji', () => {
    render(<PengajuanTable />);
    
    const filterSelect = screen.getByLabelText('Filter Jenis Gaji');
    fireEvent.change(filterSelect, { target: { value: 'Slip Gaji Rutin' } });
    
    // Check if only Slip Gaji Rutin items are shown
    const rows = screen.getAllByRole('row');
    rows.forEach(row => {
      if (row.cells[3]) { // Jenis Gaji column
        expect(row.cells[3]).toHaveTextContent('Slip Gaji Rutin');
      }
    });
  });
});
```

## Migration dan Maintenance

### Database Migration
```javascript
// Update existing records without jenisGaji
db.pengajuan.updateMany(
  { jenisGaji: { $exists: false } },
  { $set: { jenisGaji: "Slip Gaji Rutin" } }
);

// Add index for better performance
db.pengajuan.createIndex({ "jenisGaji": 1 });
```

### Monitoring
```javascript
// Track jenis gaji usage
const jenisGajiStats = await Pengajuan.aggregate([
  { $group: { 
    _id: "$jenisGaji", 
    count: { $sum: 1 },
    totalAmount: { $sum: "$jumlah" }
  }},
  { $sort: { count: -1 }}
]);

console.log('Jenis Gaji Statistics:', jenisGajiStats);
```

## Best Practices

### 1. **Validasi Konsisten**
- Validasi di frontend dan backend
- Pesan error yang jelas
- Fallback untuk data lama

### 2. **User Experience**
- Dropdown dengan placeholder yang jelas
- Tooltip untuk penjelasan setiap jenis
- Auto-complete untuk kemudahan

### 3. **Performance**
- Index database untuk jenis gaji
- Caching options di frontend
- Lazy loading untuk data besar

### 4. **Maintainability**
- Enum values di constant file
- Documentation yang lengkap
- Unit tests untuk setiap case

## Troubleshooting

### Common Issues

#### 1. **Jenis Gaji Tidak Muncul di Dropdown**
```javascript
// Check if API is working
fetch('/api/pengajuan/jenis-gaji/options')
  .then(response => response.json())
  .then(data => console.log(data))
  .catch(error => console.error('API Error:', error));
```

#### 2. **Validasi Error**
```javascript
// Check validation message
if (error.message.includes('Jenis gaji tidak valid')) {
  console.log('Available options:', error.message.split(': ')[1]);
}
```

#### 3. **Filter Tidak Berfungsi**
```javascript
// Check URL parameters
const urlParams = new URLSearchParams(window.location.search);
console.log('Current filter:', urlParams.get('jenisGaji'));
```

## Future Enhancements

### 1. **Custom Jenis Gaji**
- Allow PPABP to add custom jenis gaji
- Approval workflow for new types
- Category management

### 2. **Template Documents**
- Pre-filled forms based on jenis gaji
- Document templates per jenis
- Auto-generation of documents

### 3. **Analytics Dashboard**
- Usage analytics per jenis gaji
- Trend analysis
- Performance metrics

### 4. **Integration**
- Integration with HR system
- Integration with banking system
- Integration with BPJS system 