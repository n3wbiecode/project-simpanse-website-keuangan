const mongoose = require('mongoose');

const ValidasiSchema = new mongoose.Schema({
  level: { 
    type: String, 
    required: true,
    enum: ['PPABP', 'Bendahara', 'PPK', 'PPSPM']
  },
  validator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { 
    type: String, 
    enum: ['Menunggu', 'Disetujui', 'Ditolak', 'Diteruskan', 'Revisi'], 
    default: 'Menunggu' 
  },
  catatan: String,
  tanggal: { type: Date, default: Date.now }
});

const KomentarSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isi: String,
  tanggal: { type: Date, default: Date.now }
});

const AuditTrailSchema = new mongoose.Schema({
  aksi: String, // contoh: 'Pengajuan dibuat', 'Disetujui', 'Ditolak', 'Diteruskan'
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tanggal: { type: Date, default: Date.now },
  keterangan: String,
  level: { 
    type: String, 
    enum: ['PPABP', 'Bendahara', 'PPK', 'PPSPM']
  }
});

const PengajuanSchema = new mongoose.Schema({
  judul: { type: String, required: true }, // Jenis pengajuan/keperluan
  rincian: { type: String }, // Rincian pengajuan
  jumlah: { type: Number, required: true }, // Nominal pengajuan
  noGaji: { type: String }, // Nomor gaji
  jenisGaji: { 
    type: String, 
    enum: [
      'Slip Gaji Rutin',
      'Syarat Pengajuan Pinjaman Bank',
      'Syarat BPJS',
      'Riwayat Penghasilan'
    ],
    required: true
  }, // Jenis gaji dengan opsi spesifik
  pengaju: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // PPABP yang membuat pengajuan atas nama user
  ppabp: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // User/Karyawan yang diajukan
  userDiajukan: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tanggalPengajuan: { type: Date, default: Date.now },
  dokumen: [{ type: String }], // array of path/file dokumen pendukung
  status: {
    type: String,
    enum: [
      'Menunggu Validasi PPABP',
      'Diteruskan ke Bendahara', 
      'Perlu Revisi',
      'Diteruskan ke PPK',
      'Revisi',
      'Diteruskan ke PPSPM',
      'Disetujui', 
      'Ditolak'
    ],
    default: 'Menunggu Validasi PPABP'
  },
  // Status approval untuk setiap level (untuk tampilan simbol)
  statusApproval: {
    ppabp: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' },
    bendahara: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' },
    ppk: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' },
    ppspm: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' }
  },
  riwayatValidasi: [ValidasiSchema],
  catatanPenolakan: String,
  auditTrail: [AuditTrailSchema],
  komentar: [KomentarSchema],
  // Tracking progress
  currentLevel: {
    type: String,
    enum: ['PPABP', 'Bendahara', 'PPK', 'PPSPM'],
    default: 'PPABP'
  },
  // Timestamps untuk setiap level
  timestamps: {
    ppabp: { type: Date },
    bendahara: { type: Date },
    ppk: { type: Date },
    ppspm: { type: Date }
  }
});

module.exports = mongoose.model('Pengajuan', PengajuanSchema); 