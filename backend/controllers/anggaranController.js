const Pengajuan = require('../models/anggaran');
const User = require('../models/User');

// PPABP membuat pengajuan atas nama user
exports.createPengajuan = async (req, res) => {
  try {
    const { judul, rincian, jumlah, noGaji, jenisGaji, userDiajukanId, tanggalPengajuan } = req.body;
    let dokumen = [];
    if (req.files && req.files.length > 0) {
      dokumen = req.files.map(file => file.path);
    }
    
    // Validasi role PPABP
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat membuat pengajuan.' });
    }

    // Validasi user yang diajukan
    if (!userDiajukanId) {
      return res.status(400).json({ message: 'User yang diajukan wajib dipilih.' });
    }
    
    const userDiajukan = await User.findById(userDiajukanId);
    if (!userDiajukan) {
      return res.status(400).json({ message: 'User yang diajukan tidak ditemukan.' });
    }
    
    if (userDiajukan.role !== 'user') {
      return res.status(400).json({ message: 'Hanya bisa membuat pengajuan untuk user/karyawan.' });
    }

    if (!judul || !jumlah) {
      return res.status(400).json({ message: 'Judul dan jumlah wajib diisi.' });
    }

    // Pastikan jumlah adalah angka murni
    const jumlahNumber = Number(jumlah);
    if (isNaN(jumlahNumber) || jumlahNumber <= 0) {
      return res.status(400).json({ message: 'Jumlah harus berupa angka dan lebih dari 0.' });
    }

    const pengajuan = new Pengajuan({
      judul,
      rincian,
      jumlah: jumlahNumber,
      noGaji,
      jenisGaji,
      pengaju: req.user.id, // PPABP yang membuat
      ppabp: req.user.id, // PPABP yang membuat
      userDiajukan: userDiajukanId, // User yang diajukan
      dokumen: dokumen.length > 0 ? dokumen : undefined,
      tanggalPengajuan: tanggalPengajuan ? new Date(tanggalPengajuan) : new Date(),
      status: 'Menunggu Validasi PPABP',
      currentLevel: 'PPABP',
      statusApproval: {
        ppabp: 'Menunggu',
        bendahara: 'Menunggu',
        ppk: 'Menunggu',
        ppspm: 'Menunggu'
      },
      timestamps: {
        ppabp: new Date()
      }
    });
    
    // Audit trail: log pengajuan dibuat
    pengajuan.auditTrail.push({
      aksi: 'Pengajuan dibuat',
      user: req.user.id,
      keterangan: `Pengajuan dibuat oleh PPABP untuk user ${userDiajukan.nama}`,
      tanggal: new Date(),
      level: 'PPABP'
    });
    
    await pengajuan.save();
    console.log(`[NOTIFIKASI] Pengajuan baru dibuat oleh PPABP ${req.user.id} untuk user ${userDiajukanId}`);
    res.status(201).json(pengajuan);
  } catch (err) {
    console.error('Error creating pengajuan:', err);
    res.status(500).json({ message: err.message });
  }
};

// Ambil semua pengajuan berdasarkan role
exports.getAllPengajuan = async (req, res) => {
  try {
    console.log('🔍 getAllPengajuan called with query:', req.query);
    console.log('🔍 User:', req.user);
    
    const filter = {};
    
    // Filter berdasarkan role
    if (req.user.role === 'user') {
      // User hanya bisa lihat pengajuan atas namanya yang sudah disetujui semua level
      filter.userDiajukan = req.user.id;
      filter.status = 'Disetujui'; // Hanya pengajuan yang sudah disetujui PPSPM
    } else if (req.user.role === 'ppabp') {
      // PPABP bisa lihat semua pengajuan yang dia buat
      filter.ppabp = req.user.id;
    } else if (req.user.role === 'bendahara') {
      // Bendahara bisa lihat pengajuan yang sudah divalidasi PPABP
      filter.status = { $in: ['Diteruskan ke Bendahara', 'Perlu Revisi'] };
    } else if (req.user.role === 'ppk') {
      // PPK bisa lihat pengajuan yang sudah divalidasi Bendahara
      filter.status = { $in: ['Diteruskan ke PPK', 'Revisi'] };
    } else if (req.user.role === 'ppspm') {
      // PPSPM bisa lihat pengajuan yang sudah divalidasi PPK
      filter.status = { $in: ['Diteruskan ke PPSPM'] };
    }
    
    // Filter tambahan
    if (req.query.status) filter.status = req.query.status;
    if (req.query.noGaji) filter.noGaji = { $regex: req.query.noGaji, $options: 'i' };
    if (req.query.jenisGaji) filter.jenisGaji = { $regex: req.query.jenisGaji, $options: 'i' };
    if (req.query.tanggalMulai && req.query.tanggalAkhir) {
      filter.tanggalPengajuan = {
        $gte: new Date(req.query.tanggalMulai),
        $lte: new Date(req.query.tanggalAkhir)
      };
    }
    
    console.log('🔍 Applied filter:', JSON.stringify(filter, null, 2));
    
    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    
    const total = await Pengajuan.countDocuments(filter);
    const pengajuan = await Pengajuan.find(filter)
      .populate('pengaju', 'nama email')
      .populate('ppabp', 'nama email')
      .populate('userDiajukan', 'nama nip')
      .sort({ tanggalPengajuan: -1 })
      .skip(skip)
      .limit(limit);
    
    const response = {
      data: pengajuan,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
    
    res.json(response);
    
  } catch (err) {
    console.error('❌ Error in getAllPengajuan:', err);
    res.status(500).json({ 
      message: 'Internal server error while fetching pengajuan data',
      error: process.env.NODE_ENV === 'development' ? err.message : 'Database error',
      timestamp: new Date().toISOString()
    });
  }
};

// Ambil pengajuan untuk user tertentu
exports.getPengajuanByUser = async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Authorization check - user hanya bisa akses pengajuan atas namanya
    if (req.user.role === 'user' && req.user.id !== userId) {
      return res.status(403).json({ message: 'Anda hanya bisa melihat pengajuan atas nama Anda sendiri.' });
    }
    
    // PPABP bisa akses pengajuan yang dia buat untuk user tertentu
    if (req.user.role === 'ppabp') {
      const pengajuan = await Pengajuan.find({ 
        userDiajukan: userId,
        ppabp: req.user.id 
      })
      .populate('pengaju', 'nama email')
      .populate('ppabp', 'nama email')
      .populate('userDiajukan', 'nama nip')
      .sort({ tanggalPengajuan: -1 });
      
      return res.json(pengajuan);
    }
    
    // User hanya bisa melihat pengajuan yang sudah disetujui semua level
    if (req.user.role === 'user') {
      const pengajuan = await Pengajuan.find({ 
        userDiajukan: userId,
        status: 'Disetujui' // Hanya pengajuan yang sudah disetujui PPSPM
      })
        .populate('pengaju', 'nama email')
        .populate('ppabp', 'nama email')
        .populate('userDiajukan', 'nama nip')
        .sort({ tanggalPengajuan: -1 });
        
      return res.json(pengajuan);
    }
    
    // Role lain tidak bisa akses endpoint ini
    return res.status(403).json({ message: 'Anda tidak memiliki akses ke endpoint ini.' });
    
  } catch (err) {
    console.error('Error in getPengajuanByUser:', err);
    res.status(500).json({ message: err.message });
  }
};

// Ambil detail pengajuan by ID
exports.getPengajuanById = async (req, res) => {
  try {
    const pengajuan = await Pengajuan.findById(req.params.id)
      .populate('pengaju', 'nama email')
      .populate('ppabp', 'nama email')
      .populate('userDiajukan', 'nama nip');
      
    if (!pengajuan) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }
    
    // Authorization check
    if (req.user.role === 'user') {
      // User hanya bisa akses pengajuan atas namanya yang sudah disetujui
      if (pengajuan.userDiajukan.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke pengajuan ini.' });
      }
      if (pengajuan.status !== 'Disetujui') {
        return res.status(403).json({ message: 'Pengajuan belum disetujui oleh semua level. Silakan tunggu hingga proses validasi selesai.' });
      }
    }
    
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PPABP melakukan validasi awal
exports.validasiPPABP = async (req, res) => {
  try {
    const { status, catatan } = req.body; // status: 'Diteruskan ke Bendahara' atau 'Perlu Revisi'
    
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat melakukan validasi ini.' });
    }
    
    const pengajuan = await Pengajuan.findById(req.params.id);
    if (!pengajuan) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }
    
    if (pengajuan.status !== 'Menunggu Validasi PPABP') {
      return res.status(400).json({ message: 'Pengajuan sudah diproses.' });
    }
    
    if (pengajuan.ppabp.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Anda hanya bisa memvalidasi pengajuan yang Anda buat.' });
    }
    
    pengajuan.status = status;
    pengajuan.currentLevel = status === 'Diteruskan ke Bendahara' ? 'Bendahara' : 'PPABP';
    pengajuan.timestamps.bendahara = status === 'Diteruskan ke Bendahara' ? new Date() : undefined;
    
    // Update status approval PPABP
    pengajuan.statusApproval.ppabp = status === 'Diteruskan ke Bendahara' ? 'Disetujui' : 'Ditolak';
    
    // Tambah ke riwayat validasi
    pengajuan.riwayatValidasi.push({
      level: 'PPABP',
      validator: req.user.id,
      status: status === 'Diteruskan ke Bendahara' ? 'Diteruskan' : 'Revisi',
      catatan,
      tanggal: new Date()
    });
    
    // Audit trail
    pengajuan.auditTrail.push({
      aksi: status === 'Diteruskan ke Bendahara' ? 'Diteruskan ke Bendahara' : 'Perlu Revisi',
      user: req.user.id,
      keterangan: catatan,
      tanggal: new Date(),
      level: 'PPABP'
    });
    
    await pengajuan.save();
    console.log(`[NOTIFIKASI] Pengajuan ${pengajuan._id} ${status} oleh PPABP ${req.user.id}`);
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Bendahara melakukan validasi
exports.validasiBendahara = async (req, res) => {
  try {
    const { status, catatan } = req.body; // status: 'Diteruskan ke PPK' atau 'Perlu Revisi'
    
    if (req.user.role !== 'bendahara') {
      return res.status(403).json({ message: 'Hanya Bendahara yang dapat melakukan validasi ini.' });
    }
    
    const pengajuan = await Pengajuan.findById(req.params.id);
    if (!pengajuan) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }
    
    if (pengajuan.status !== 'Diteruskan ke Bendahara') {
      return res.status(400).json({ message: 'Pengajuan belum diteruskan oleh PPABP.' });
    }
    
    pengajuan.status = status;
    pengajuan.currentLevel = status === 'Diteruskan ke PPK' ? 'PPK' : 'Bendahara';
    pengajuan.timestamps.ppk = status === 'Diteruskan ke PPK' ? new Date() : undefined;
    
    // Update status approval Bendahara
    pengajuan.statusApproval.bendahara = status === 'Diteruskan ke PPK' ? 'Disetujui' : 'Ditolak';
    
    // Tambah ke riwayat validasi
    pengajuan.riwayatValidasi.push({
      level: 'Bendahara',
      validator: req.user.id,
      status: status === 'Diteruskan ke PPK' ? 'Diteruskan' : 'Revisi',
      catatan,
      tanggal: new Date()
    });
    
    // Audit trail
    pengajuan.auditTrail.push({
      aksi: status === 'Diteruskan ke PPK' ? 'Diteruskan ke PPK' : 'Perlu Revisi',
      user: req.user.id,
      keterangan: catatan,
      tanggal: new Date(),
      level: 'Bendahara'
    });
    
    await pengajuan.save();
    console.log(`[NOTIFIKASI] Pengajuan ${pengajuan._id} ${status} oleh Bendahara ${req.user.id}`);
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PPK melakukan validasi
exports.validasiPPK = async (req, res) => {
  try {
    const { status, catatan } = req.body; // status: 'Diteruskan ke PPSPM' atau 'Revisi'
    
    if (req.user.role !== 'ppk') {
      return res.status(403).json({ message: 'Hanya PPK yang dapat melakukan validasi ini.' });
    }
    
    const pengajuan = await Pengajuan.findById(req.params.id);
    if (!pengajuan) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }
    
    if (pengajuan.status !== 'Diteruskan ke PPK') {
      return res.status(400).json({ message: 'Pengajuan belum diteruskan oleh Bendahara.' });
    }
    
    pengajuan.status = status;
    pengajuan.currentLevel = status === 'Diteruskan ke PPSPM' ? 'PPSPM' : 'PPK';
    pengajuan.timestamps.ppspm = status === 'Diteruskan ke PPSPM' ? new Date() : undefined;
    
    // Update status approval PPK
    pengajuan.statusApproval.ppk = status === 'Diteruskan ke PPSPM' ? 'Disetujui' : 'Ditolak';
    
    // Tambah ke riwayat validasi
    pengajuan.riwayatValidasi.push({
      level: 'PPK',
      validator: req.user.id,
      status: status === 'Diteruskan ke PPSPM' ? 'Diteruskan' : 'Revisi',
      catatan,
      tanggal: new Date()
    });
    
    // Audit trail
    pengajuan.auditTrail.push({
      aksi: status === 'Diteruskan ke PPSPM' ? 'Diteruskan ke PPSPM' : 'Revisi',
      user: req.user.id,
      keterangan: catatan,
      tanggal: new Date(),
      level: 'PPK'
    });
    
    await pengajuan.save();
    console.log(`[NOTIFIKASI] Pengajuan ${pengajuan._id} ${status} oleh PPK ${req.user.id}`);
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PPSPM melakukan validasi akhir
exports.validasiPPSPM = async (req, res) => {
  try {
    const { status, catatan } = req.body; // status: 'Disetujui' atau 'Ditolak'
    
    if (req.user.role !== 'ppspm') {
      return res.status(403).json({ message: 'Hanya PPSPM yang dapat melakukan validasi akhir.' });
    }
    
    const pengajuan = await Pengajuan.findById(req.params.id);
    if (!pengajuan) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }
    
    if (pengajuan.status !== 'Diteruskan ke PPSPM') {
      return res.status(400).json({ message: 'Pengajuan belum diteruskan oleh PPK.' });
    }
    
    pengajuan.status = status;
    pengajuan.currentLevel = 'PPSPM';
    
    // Update status approval PPSPM
    pengajuan.statusApproval.ppspm = status === 'Disetujui' ? 'Disetujui' : 'Ditolak';
    
    // Tambah ke riwayat validasi
    pengajuan.riwayatValidasi.push({
      level: 'PPSPM',
      validator: req.user.id,
      status: status === 'Disetujui' ? 'Disetujui' : 'Ditolak',
      catatan,
      tanggal: new Date()
    });
    
    // Audit trail
    pengajuan.auditTrail.push({
      aksi: status === 'Disetujui' ? 'Disetujui' : 'Ditolak',
      user: req.user.id,
      keterangan: catatan,
      tanggal: new Date(),
      level: 'PPSPM'
    });
    
    if (status === 'Ditolak') {
      pengajuan.catatanPenolakan = catatan;
    }
    
    await pengajuan.save();
    console.log(`[NOTIFIKASI] Pengajuan ${pengajuan._id} ${status} oleh PPSPM ${req.user.id}`);
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Tambah komentar pada pengajuan
exports.addKomentar = async (req, res) => {
  try {
    const { isi } = req.body;
    if (!isi) return res.status(400).json({ message: 'Komentar tidak boleh kosong.' });
    
    const pengajuan = await Pengajuan.findById(req.params.id);
    if (!pengajuan) return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    
    // Authorization check
    if (req.user.role === 'user' && pengajuan.userDiajukan.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Anda tidak memiliki akses ke pengajuan ini.' });
    }
    
    pengajuan.komentar.push({
      user: req.user.id,
      isi,
      tanggal: new Date(),
    });
    
    // Audit trail
    pengajuan.auditTrail.push({
      aksi: 'Komentar',
      user: req.user.id,
      keterangan: isi,
      tanggal: new Date(),
      level: req.user.role.toUpperCase()
    });
    
    await pengajuan.save();
    console.log(`[NOTIFIKASI] Komentar baru oleh ${req.user.role} ${req.user.id} pada pengajuan ${pengajuan._id}`);
    res.json(pengajuan.komentar);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Statistik dashboard berdasarkan role
exports.statistikDashboard = async (req, res) => {
  try {
    let filter = {};
    let menunggu = 0, disetujui = 0, ditolak = 0, revisi = 0, total = 0;
    if (req.user.role === 'bendahara') {
      // Ambil semua pengajuan yang sudah disetujui PPABP
      const pengajuans = await Pengajuan.find({ 'statusValidasi.ppabp': 'Disetujui' });
      total = pengajuans.length;
      menunggu = pengajuans.filter(p => p.statusValidasi.bendahara === 'Menunggu').length;
      disetujui = pengajuans.filter(p => p.statusValidasi.bendahara === 'Disetujui').length;
      ditolak = pengajuans.filter(p => p.statusValidasi.bendahara === 'Ditolak').length;
      revisi = pengajuans.filter(p => p.statusValidasi.bendahara === 'Revisi').length;
      return res.json({ total, menunggu, disetujui, ditolak, revisi });
    }
    if (req.user.role === 'user') {
      filter.userDiajukan = req.user.id;
    } else if (req.user.role === 'ppabp') {
      filter.ppabp = req.user.id;
    } else if (req.user.role === 'ppk') {
      filter.status = { $in: ['Diteruskan ke PPK', 'Revisi'] };
    } else if (req.user.role === 'ppspm') {
      filter.status = { $in: ['Diteruskan ke PPSPM'] };
    }
    const total2 = await Pengajuan.countDocuments(filter);
    const menunggu2 = await Pengajuan.countDocuments({ ...filter, status: 'Menunggu Validasi PPABP' });
    const diteruskan = await Pengajuan.countDocuments({ ...filter, status: { $regex: /^Diteruskan/ } });
    const disetujui2 = await Pengajuan.countDocuments({ ...filter, status: 'Disetujui' });
    const ditolak2 = await Pengajuan.countDocuments({ ...filter, status: 'Ditolak' });
    const revisi2 = await Pengajuan.countDocuments({ ...filter, status: { $regex: /Revisi$/ } });
    res.json({ total: total2, menunggu: menunggu2, diteruskan, disetujui: disetujui2, ditolak: ditolak2, revisi: revisi2 });
  } catch (err) {
    console.error('Error statistik dashboard:', err);
    res.status(500).json({ message: err.message });
  }
};

// Rekapitulasi laporan pengajuan
exports.laporanRekap = async (req, res) => {
  try {
    // Hanya PPABP yang bisa akses laporan
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat mengakses laporan.' });
    }
    
    const filter = { ppabp: req.user.id };
    
    // Total pengajuan
    const total = await Pengajuan.countDocuments(filter);
    
    // Total per status
    const perStatus = await Pengajuan.aggregate([
      { $match: filter },
      { $group: { _id: "$status", jumlah: { $sum: 1 }, totalNominal: { $sum: "$jumlah" } } }
    ]);
    
    // Rekap per bulan
    const perBulan = await Pengajuan.aggregate([
      { $match: filter },
      { $group: {
        _id: { $dateToString: { format: "%Y-%m", date: "$tanggalPengajuan" } },
        jumlah: { $sum: 1 },
        totalNominal: { $sum: "$jumlah" }
      } },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({ total, perStatus, perBulan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update pengajuan (hanya PPABP yang bisa update)
exports.updatePengajuan = async (req, res) => {
  try {
    const { judul, rincian, jumlah, noGaji, jenisGaji } = req.body;
    
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat mengubah pengajuan.' });
    }
    
    const pengajuan = await Pengajuan.findById(req.params.id);
    
    if (!pengajuan) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }

    if (pengajuan.ppabp.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Anda hanya bisa mengubah pengajuan yang Anda buat.' });
    }

    // Hanya bisa update jika status masih 'Menunggu Validasi PPABP'
    if (pengajuan.status !== 'Menunggu Validasi PPABP') {
      return res.status(400).json({ message: 'Pengajuan sudah diproses dan tidak dapat diubah.' });
    }

    // Update fields
    if (judul) pengajuan.judul = judul;
    if (rincian) pengajuan.rincian = rincian;
    if (jumlah) pengajuan.jumlah = jumlah;
    if (noGaji) pengajuan.noGaji = noGaji;
    if (jenisGaji) pengajuan.jenisGaji = jenisGaji;

    // Add to audit trail
    pengajuan.auditTrail.push({
      aksi: 'Diupdate',
      user: req.user.id,
      keterangan: 'Pengajuan diperbarui oleh PPABP',
      tanggal: new Date(),
      level: 'PPABP'
    });

    await pengajuan.save();
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Delete pengajuan (hanya PPABP yang bisa delete)
exports.deletePengajuan = async (req, res) => {
  try {
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat menghapus pengajuan.' });
    }
    
    const pengajuan = await Pengajuan.findById(req.params.id);
    
    if (!pengajuan) {
      return res.status(404).json({ message: 'Pengajuan tidak ditemukan.' });
    }

    if (pengajuan.ppabp.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Anda hanya bisa menghapus pengajuan yang Anda buat.' });
    }

    // Hanya bisa delete jika status masih 'Menunggu Validasi PPABP'
    if (pengajuan.status !== 'Menunggu Validasi PPABP') {
      return res.status(400).json({ message: 'Pengajuan sudah diproses dan tidak dapat dihapus.' });
    }

    await Pengajuan.findByIdAndDelete(req.params.id);
    res.json({ message: 'Pengajuan berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get pengajuan berdasarkan status untuk setiap role
exports.getPengajuanByStatus = async (req, res) => {
  try {
    const { status } = req.params;
    let filter = { status };
    
    // Filter berdasarkan role
    if (req.user.role === 'user') {
      filter.userDiajukan = req.user.id;
    } else if (req.user.role === 'ppabp') {
      filter.ppabp = req.user.id;
    }
    
    const pengajuan = await Pengajuan.find(filter)
      .populate('pengaju', 'nama email')
      .populate('ppabp', 'nama email')
      .populate('userDiajukan', 'nama nip')
      .sort({ tanggalPengajuan: -1 });
      
    res.json(pengajuan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Ambil opsi jenis gaji (untuk dropdown/select)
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