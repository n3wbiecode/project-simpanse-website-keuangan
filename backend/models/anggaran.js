const mongoose = require('mongoose');

const ValidasiSchema = new mongoose.Schema({
  level: { type: String, required: true }, // contoh: 'Supervisor', 'Manager', 'Direktur'
  validator: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: { type: String, enum: ['Menunggu', 'Disetujui', 'Ditolak'], default: 'Menunggu' },
  catatan: String,
  tanggal: Date
});

const KomentarSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  isi: String,
  tanggal: { type: Date, default: Date.now }
});

const AuditTrailSchema = new mongoose.Schema({
  aksi: String, // contoh: 'Pengajuan dibuat', 'Disetujui', 'Ditolak'
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tanggal: { type: Date, default: Date.now },
  keterangan: String
});

const AnggaranSchema = new mongoose.Schema({
  kategori: {
    type: String,
    enum: ['Gaji', 'Kegiatan', 'Pembelian', 'Perjalanan Dinas', 'Operasional'],
    required: true
  },
  pengaju: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  judul: { type: String, required: true }, // Nama kegiatan/barang/karyawan
  rincian: { type: String }, // Rincian tambahan
  jumlah: { type: Number, required: true },
  tanggalPengajuan: { type: Date, default: Date.now },
  dokumen: [{ type: String }], // array of path/file dokumen pendukung
  status: {
    type: String,
    enum: ['Menunggu Review Admin', 'Diteruskan ke Bendahara', 'Disetujui', 'Ditolak'],
    default: 'Menunggu Review Admin'
  },
  riwayatValidasi: [ValidasiSchema],
  catatanPenolakan: String,
  detailKategori: { type: Object }, // Field dinamis sesuai kategori
  auditTrail: [AuditTrailSchema],
  komentar: [KomentarSchema],
});

module.exports = mongoose.model('Anggaran', AnggaranSchema); 