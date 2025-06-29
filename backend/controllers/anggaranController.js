const Anggaran = require('../models/anggaran');
const User = require('../models/User');

// Buat pengajuan anggaran baru
exports.createAnggaran = async (req, res) => {
  try {
    const { kategori, judul, rincian, jumlah, detailKategori, selectedUserId, tanggalPengajuan } = req.body;
    let dokumen = [];
    if (req.files && req.files.length > 0) {
      dokumen = req.files.map(file => file.path);
    }
    
    let pengaju = req.user ? req.user.id : null; // pastikan middleware auth
    
    // Jika admin membuat pengajuan gaji untuk user lain
    if (kategori === 'Gaji' && req.user.role === 'admin' && selectedUserId) {
      // Validasi user yang dipilih
      const selectedUser = await User.findById(selectedUserId);
      if (!selectedUser) {
        return res.status(400).json({ message: 'User yang dipilih tidak ditemukan.' });
      }
      if (selectedUser.role !== 'user') {
        return res.status(400).json({ message: 'Hanya bisa membuat pengajuan gaji untuk user biasa.' });
      }
      // Pengaju tetap admin, tapi untuk user yang dipilih
      pengaju = req.user.id;
    }

    console.log('Create anggaran - req.user:', req.user);
    console.log('Create anggaran - pengaju:', pengaju);
    console.log('Create anggaran - kategori:', kategori);
    console.log('Create anggaran - selectedUserId:', selectedUserId);

    if (!kategori || !judul || !jumlah) {
      return res.status(400).json({ message: 'Kategori, judul, dan jumlah wajib diisi.' });
    }

    // Pastikan jumlah adalah angka murni
    const jumlahNumber = Number(jumlah);
    if (isNaN(jumlahNumber) || jumlahNumber <= 0) {
      return res.status(400).json({ message: 'Jumlah harus berupa angka dan lebih dari 0.' });
    }

    if (!pengaju) {
      return res.status(400).json({ message: 'User tidak terautentikasi.' });
    }

    // Parsing detailKategori dengan aman
    let parsedDetailKategori = detailKategori;
    if (typeof detailKategori === 'string') {
      try {
        parsedDetailKategori = JSON.parse(detailKategori);
      } catch (e) {
        // Jika gagal parse, gunakan string as is
        parsedDetailKategori = detailKategori;
      }
    }

    const anggaran = new Anggaran({
      kategori,
      judul,
      rincian,
      jumlah: jumlahNumber,
      pengaju,
      dokumen: dokumen.length > 0 ? dokumen : undefined, // Hanya set jika ada dokumen
      detailKategori: parsedDetailKategori || undefined,
      tanggalPengajuan: tanggalPengajuan ? new Date(tanggalPengajuan) : new Date(),
      // Jika admin membuat pengajuan gaji, langsung ke bendahara
      status: (kategori === 'Gaji' && req.user.role === 'admin') ? 'Diteruskan ke Bendahara' : 'Menunggu Review Admin'
    });
    
    // Audit trail: log pengajuan dibuat
    anggaran.auditTrail.push({
      aksi: 'Pengajuan dibuat',
      user: pengaju,
      keterangan: kategori === 'Gaji' && selectedUserId ? 
        `Pengajuan gaji dibuat oleh admin untuk user ${selectedUserId}` : 
        (dokumen.length > 0 ? `Pengajuan dibuat dengan dokumen: ${dokumen.join(', ')}` : `Pengajuan dibuat oleh user`),
      tanggal: new Date(),
    });
    
    await anggaran.save();
    // Notifikasi dummy
    console.log(`[NOTIFIKASI] Pengajuan baru dibuat oleh user ${pengaju} (ID: ${anggaran._id})`);
    res.status(201).json(anggaran);
  } catch (err) {
    console.error('Error creating anggaran:', err);
    res.status(500).json({ message: err.message });
  }
};

// Ambil semua pengajuan (bisa difilter & pagination)
exports.getAllAnggaran = async (req, res) => {
  try {
    console.log('🔍 getAllAnggaran called with query:', req.query);
    console.log('🔍 User:', req.user);
    
    const filter = {};
    if (req.query.kategori) filter.kategori = req.query.kategori;
    if (req.query.status) filter.status = req.query.status;
    if (req.query.pengaju) filter.pengaju = req.query.pengaju;
    if (req.query.tanggalMulai && req.query.tanggalAkhir) {
      filter.tanggalPengajuan = {
        $gte: new Date(req.query.tanggalMulai),
        $lte: new Date(req.query.tanggalAkhir)
      };
    }
    if (req.query.nominalMin || req.query.nominalMax) {
      filter.jumlah = {};
      if (req.query.nominalMin) filter.jumlah.$gte = Number(req.query.nominalMin);
      if (req.query.nominalMax) filter.jumlah.$lte = Number(req.query.nominalMax);
    }
    
    console.log('🔍 Applied filter:', JSON.stringify(filter, null, 2));
    
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    console.log('🔍 Pagination - page:', page, 'limit:', limit, 'skip:', skip);
    
    const total = await Anggaran.countDocuments(filter);
    console.log('🔍 Total documents found:', total);
    
    const anggaran = await Anggaran.find(filter)
      .populate('pengaju', 'nama email')
      .sort({ tanggalPengajuan: -1 })
      .skip(skip)
      .limit(limit);
    
    console.log('🔍 Retrieved documents count:', anggaran.length);
    
    const response = {
      data: anggaran,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
    
    console.log('🔍 Sending response with', response.data.length, 'items');
    res.json(response);
    
  } catch (err) {
    console.error('❌ Error in getAllAnggaran:', err);
    console.error('❌ Error stack:', err.stack);
    
    // Send a proper JSON error response
    res.status(500).json({ 
      message: 'Internal server error while fetching anggaran data',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Database error',
      timestamp: new Date().toISOString()
    });
  }
};

// Ambil detail pengajuan by ID
exports.getAnggaranById = async (req, res) => {
  try {
    const anggaran = await Anggaran.findById(req.params.id).populate('pengaju', 'nama email');
    if (!anggaran) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    res.json(anggaran);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin meneruskan pengajuan ke bendahara
exports.teruskanKeBendahara = async (req, res) => {
  try {
    const anggaran = await Anggaran.findById(req.params.id);
    if (!anggaran) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    if (anggaran.status !== 'Menunggu Review Admin') {
      return res.status(400).json({ message: 'Pengajuan sudah diteruskan atau sudah divalidasi.' });
    }
    anggaran.status = 'Diteruskan ke Bendahara';
    anggaran.auditTrail.push({
      aksi: 'Diteruskan ke Bendahara',
      user: req.user ? req.user.id : null,
      keterangan: 'Diteruskan oleh admin',
      tanggal: new Date(),
    });
    await anggaran.save();
    // Notifikasi dummy
    console.log(`[NOTIFIKASI] Pengajuan ${anggaran._id} diteruskan ke bendahara oleh admin ${req.user ? req.user.id : ''}`);
    res.json(anggaran);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Validasi pengajuan oleh bendahara (setujui/tolak)
exports.validateAnggaran = async (req, res) => {
  try {
    const { status, catatan } = req.body; // status: 'Disetujui'/'Ditolak'
    const anggaran = await Anggaran.findById(req.params.id);
    if (!anggaran) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    if (anggaran.status !== 'Diteruskan ke Bendahara') {
      return res.status(400).json({ message: 'Pengajuan belum diteruskan oleh admin.' });
    }
    // Audit trail: log validasi
    anggaran.auditTrail.push({
      aksi: status === 'Disetujui' ? 'Disetujui' : 'Ditolak',
      user: req.user ? req.user.id : null,
      keterangan: catatan,
      tanggal: new Date(),
    });
    // Notifikasi dummy
    if (status === 'Disetujui') {
      console.log(`[NOTIFIKASI] Pengajuan ${anggaran._id} disetujui oleh bendahara ${req.user ? req.user.id : ''}`);
      anggaran.status = 'Disetujui';
    } else if (status === 'Ditolak') {
      console.log(`[NOTIFIKASI] Pengajuan ${anggaran._id} ditolak oleh bendahara ${req.user ? req.user.id : ''}`);
      anggaran.status = 'Ditolak';
      anggaran.catatanPenolakan = catatan;
    }
    await anggaran.save();
    res.json(anggaran);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tambah komentar pada pengajuan
exports.addKomentar = async (req, res) => {
  try {
    const { isi } = req.body;
    if (!isi) return res.status(400).json({ message: 'Komentar tidak boleh kosong.' });
    const anggaran = await Anggaran.findById(req.params.id);
    if (!anggaran) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    anggaran.komentar.push({
      user: req.user ? req.user.id : null,
      isi,
      tanggal: new Date(),
    });
    // Audit trail: log komentar
    anggaran.auditTrail.push({
      aksi: 'Komentar',
      user: req.user ? req.user.id : null,
      keterangan: isi,
      tanggal: new Date(),
    });
    await anggaran.save();
    // Notifikasi dummy
    console.log(`[NOTIFIKASI] Komentar baru oleh user ${req.user ? req.user.id : ''} pada pengajuan ${anggaran._id}`);
    res.json(anggaran.komentar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Rekapitulasi laporan anggaran
exports.laporanRekap = async (req, res) => {
  try {
    // Total pengajuan
    const total = await Anggaran.countDocuments();
    // Total per kategori
    const perKategori = await Anggaran.aggregate([
      { $group: { _id: "$kategori", jumlah: { $sum: 1 }, totalNominal: { $sum: "$jumlah" } } }
    ]);
    // Total per status
    const perStatus = await Anggaran.aggregate([
      { $group: { _id: "$status", jumlah: { $sum: 1 }, totalNominal: { $sum: "$jumlah" } } }
    ]);
    // Rekap per bulan (jumlah pengajuan per bulan)
    const perBulan = await Anggaran.aggregate([
      { $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$tanggalPengajuan" } },
        jumlah: { $sum: 1 },
        totalNominal: { $sum: "$jumlah" }
      } },
      { $sort: { _id: 1 } }
    ]);
    res.json({ total, perKategori, perStatus, perBulan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Statistik sederhana untuk dashboard
exports.statistikDashboard = async (req, res) => {
  try {
    const total = await Anggaran.countDocuments();
    const menunggu = await Anggaran.countDocuments({ status: 'Diteruskan ke Bendahara' });
    const disetujui = await Anggaran.countDocuments({ status: 'Disetujui' });
    const ditolak = await Anggaran.countDocuments({ status: 'Ditolak' });
    const totalNominal = await Anggaran.aggregate([
      { $group: { _id: null, total: { $sum: "$jumlah" } } }
    ]);
    res.json({
      total,
      menunggu,
      disetujui,
      ditolak,
      totalNominal: totalNominal[0] ? totalNominal[0].total : 0
    });
  } catch (err) {
    console.error('Error statistik dashboard:', err);
    res.status(500).json({ message: err.message });
  }
};

// Admin menolak pengajuan
exports.tolakAnggaranOlehAdmin = async (req, res) => {
  try {
    const { catatan } = req.body;
    const anggaran = await Anggaran.findById(req.params.id);
    if (!anggaran) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    if (anggaran.status !== 'Menunggu Review Admin') {
      return res.status(400).json({ message: 'Pengajuan sudah diproses.' });
    }
    if (!catatan || catatan.trim() === '') {
      return res.status(400).json({ message: 'Catatan penolakan wajib diisi.' });
    }
    anggaran.status = 'Ditolak';
    anggaran.catatanPenolakan = catatan;
    anggaran.auditTrail.push({
      aksi: 'Ditolak oleh Admin',
      user: req.user ? req.user.id : null,
      keterangan: catatan,
      tanggal: new Date(),
    });
    await anggaran.save();
    res.json(anggaran);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update pengajuan anggaran
exports.updateAnggaran = async (req, res) => {
  try {
    const { kategori, judul, rincian, jumlah, detailKategori } = req.body;
    const anggaran = await Anggaran.findById(req.params.id);
    
    if (!anggaran) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }

    // Authorization check: user hanya bisa update miliknya sendiri, admin bisa update semua
    if (req.user.role !== 'admin' && anggaran.pengaju.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses untuk mengubah pengajuan ini.' });
    }

    // Hanya bisa update jika status masih 'Menunggu Review Admin' atau 'Diteruskan ke Bendahara'
    if (anggaran.status !== 'Menunggu Review Admin' && anggaran.status !== 'Diteruskan ke Bendahara') {
      return res.status(400).json({ message: 'Pengajuan sudah diproses dan tidak dapat diubah.' });
    }

    // Update fields
    if (kategori) anggaran.kategori = kategori;
    if (judul) anggaran.judul = judul;
    if (rincian) anggaran.rincian = rincian;
    if (jumlah) anggaran.jumlah = jumlah;
    if (detailKategori) anggaran.detailKategori = detailKategori;

    // Add to audit trail
    anggaran.auditTrail.push({
      aksi: 'Diupdate',
      user: req.user.id,
      keterangan: 'Pengajuan diperbarui',
      tanggal: new Date(),
    });

    await anggaran.save();
    res.json(anggaran);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete pengajuan anggaran
exports.deleteAnggaran = async (req, res) => {
  try {
    const anggaran = await Anggaran.findById(req.params.id);
    
    if (!anggaran) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }

    // Authorization check: user hanya bisa delete miliknya sendiri, admin bisa delete semua
    if (req.user.role !== 'admin' && anggaran.pengaju.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses untuk menghapus pengajuan ini.' });
    }

    // Hanya bisa delete jika status masih 'Menunggu Review Admin'
    if (anggaran.status !== 'Menunggu Review Admin') {
      return res.status(400).json({ message: 'Pengajuan sudah diproses dan tidak dapat dihapus.' });
    }

    await Anggaran.findByIdAndDelete(req.params.id);
    res.json({ message: 'Pengajuan berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete semua pengajuan (hanya admin)
exports.deleteAllAnggaran = async (req, res) => {
  try {
    const { confirm } = req.body;
    
    if (!confirm || confirm !== 'HAPUS_SEMUA') {
      return res.status(400).json({ 
        message: 'Konfirmasi diperlukan. Kirim confirm: "HAPUS_SEMUA" untuk menghapus semua pengajuan.' 
      });
    }

    // Log sebelum menghapus
    const totalPengajuan = await Anggaran.countDocuments();
    console.log(`[ADMIN ACTION] Admin ${req.user.id} menghapus semua pengajuan (${totalPengajuan} records)`);

    // Hapus semua pengajuan
    const result = await Anggaran.deleteMany({});
    
    res.json({ 
      message: `Berhasil menghapus semua pengajuan (${result.deletedCount} records)`,
      deletedCount: result.deletedCount
    });
  } catch (err) {
    console.error('Error delete all anggaran:', err);
    res.status(500).json({ message: err.message });
  }
};

// Ambil semua pengajuan yang menunggu review admin
exports.getReviewAdmin = async (req, res) => {
  try {
    const pengajuan = await Anggaran.find({ status: 'Menunggu Review Admin' }).sort({ tanggalPengajuan: -1 });
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
}; 