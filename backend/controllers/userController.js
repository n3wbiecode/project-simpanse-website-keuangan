const User = require('../models/User');
const PDF = require('../models/pdf');

// Get user profile
exports.getProfile = async (req, res) => {
  try {
  const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
  res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  try {
    const { nama, ttl, nip, email, telepon, jabatan, unitKerja } = req.body;
    const updated = await User.findByIdAndUpdate(
      req.user.id, 
      { 
        nama, 
        ttl, 
        nip, 
        email, 
        telepon, 
        jabatan, 
        unitKerja,
        updatedAt: new Date()
      }, 
      { new: true }
    ).select('-password');
    
    if (!updated) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PPABP: Get all users (for creating anggaran)
exports.getAllUsers = async (req, res) => {
  try {
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat mengakses data user.' });
    }
    
    const { term } = req.query;
    let filter = { isActive: true };
    if (term) {
      filter.$or = [
        { nama: { $regex: term, $options: 'i' } },
        { nip: { $regex: term, $options: 'i' } }
      ];
    }
    const users = await User.find(filter).select('nama nip ttl username role email jabatan unitKerja');
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PPABP: Pendaftaran karyawan baru (dengan field spesifik)
exports.pendaftaranKaryawan = async (req, res) => {
  try {
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat mendaftarkan karyawan baru.' });
    }
    
    const { nama, nip, ttl, username, password, role } = req.body;
    
    // Validasi required fields sesuai permintaan
    if (!nama || !nip || !ttl || !username || !password) {
      return res.status(400).json({ 
        message: 'Semua field wajib diisi: nama, nip, tempat tanggal lahir, username, dan password.' 
      });
    }
    
    // Validasi password (minimal 6 karakter)
    if (password.length < 6) {
      return res.status(400).json({ 
        message: 'Password minimal 6 karakter.' 
      });
    }
    
    // Validasi username (minimal 3 karakter, hanya huruf dan angka)
    if (username.length < 3) {
      return res.status(400).json({ 
        message: 'Username minimal 3 karakter.' 
      });
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return res.status(400).json({ 
        message: 'Username hanya boleh berisi huruf, angka, dan underscore (_).' 
      });
    }
    
    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username sudah digunakan.' });
    }
    
    // Check if NIP already exists
    const existingNIP = await User.findOne({ nip });
    if (existingNIP) {
      return res.status(400).json({ message: 'NIP sudah terdaftar.' });
    }
    
    const allowedRoles = ['user', 'ppabp', 'bendahara', 'ppk', 'ppspm'];
    const finalRole = allowedRoles.includes(role) ? role : 'user';
    
    // Create new karyawan (role: user/ppabp/bendahara/ppk/ppspm)
    const newKaryawan = new User({
      nama,
      nip,
      ttl,
      username,
      password, // Will be hashed by pre-save middleware
      role: finalRole,
      isActive: true,
      // Set default values untuk field opsional
      email: `${username}@example.com`, // Default email
      telepon: '-',
      jabatan: finalRole === 'user' ? 'Karyawan' : finalRole.toUpperCase(),
      unitKerja: 'Unit Kerja'
    });
    
    await newKaryawan.save();
    
    // Return karyawan without password
    const karyawanResponse = newKaryawan.toObject();
    delete karyawanResponse.password;
    
    console.log(`[PENDAFTARAN] Karyawan baru didaftarkan oleh PPABP ${req.user.id}: ${nama} (${username})`);
    res.status(201).json({
      message: 'Pendaftaran karyawan berhasil!',
      data: karyawanResponse
    });
  } catch (err) {
    console.error('Error pendaftaran karyawan:', err);
    res.status(500).json({ message: err.message });
  }
};

// PPABP: Create new user/karyawan (fungsi lama untuk kompatibilitas)
exports.createUser = async (req, res) => {
  try {
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat membuat user baru.' });
    }
    
    const { nama, ttl, nip, username, password, email, telepon, jabatan, unitKerja } = req.body;
    
    // Validasi required fields
    if (!nama || !username || !password) {
      return res.status(400).json({ message: 'Nama, username, dan password wajib diisi.' });
    }
    
    // Check if username already exists
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: 'Username sudah digunakan.' });
    }
    
    // Create new user (default role: user)
    const newUser = new User({
      nama,
      ttl,
      nip,
      username,
      password, // Will be hashed by pre-save middleware
      email,
      telepon,
      jabatan,
      unitKerja,
      role: 'user',
      isActive: true
    });
    
    await newUser.save();
    
    // Return user without password
    const userResponse = newUser.toObject();
    delete userResponse.password;
    
    console.log(`[NOTIFIKASI] User baru dibuat oleh PPABP ${req.user.id}: ${username}`);
    res.status(201).json(userResponse);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PPABP: Update user
exports.updateUser = async (req, res) => {
  try {
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat mengubah data user.' });
    }
    const { id } = req.params;
    const { nama, ttl, nip, email, telepon, jabatan, unitKerja, isActive, role, password } = req.body;
    
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    if (user.role !== 'user' && user.role !== 'ppabp' && user.role !== 'bendahara' && user.role !== 'ppk' && user.role !== 'ppspm') {
      return res.status(403).json({ message: 'Hanya bisa mengubah data user/karyawan/ppabp/bendahara/ppk/ppspm.' });
    }
    
    // Cek NIP unik jika diubah
    if (nip && nip !== user.nip) {
      const existingNIP = await User.findOne({ nip });
      if (existingNIP && existingNIP._id.toString() !== id) {
        return res.status(400).json({ message: 'NIP sudah terdaftar pada user lain.' });
      }
    }

    // Update data
    user.nama = nama ?? user.nama;
    user.ttl = ttl ?? user.ttl;
    user.nip = nip ?? user.nip;
    user.email = email ?? user.email;
    user.telepon = telepon ?? user.telepon;
    user.jabatan = jabatan ?? user.jabatan;
    user.unitKerja = unitKerja ?? user.unitKerja;
    user.isActive = typeof isActive === 'boolean' ? isActive : user.isActive;
    if (role) user.role = role;
    if (password) user.password = password; // akan di-hash oleh pre-save

    user.updatedAt = new Date();
    await user.save();

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PPABP: Delete user (hard delete)
exports.deleteUser = async (req, res) => {
  try {
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat menghapus user.' });
    }
    const { id } = req.params;
    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    if (user.role !== 'user' && user.role !== 'ppabp' && user.role !== 'bendahara' && user.role !== 'ppk' && user.role !== 'ppspm') {
      return res.status(403).json({ message: 'Hanya bisa menghapus user/karyawan/ppabp/bendahara/ppk/ppspm.' });
    }
    // Hard delete - benar-benar hapus user dari database
    await User.findByIdAndDelete(id);
    console.log(`[NOTIFIKASI] User ${id} dihapus (hard delete) oleh PPABP ${req.user.id}`);
    res.json({ message: 'User berhasil dihapus.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get user by ID (for PPABP)
exports.getUserById = async (req, res) => {
  try {
    if (req.user.role !== 'ppabp') {
      return res.status(403).json({ message: 'Hanya PPABP yang dapat mengakses data user.' });
    }
    
    const { id } = req.params;
    const user = await User.findById(id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }
    
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Dashboard PPABP: Statistik ringkas
exports.getDashboardStats = async (req, res) => {
  try {
    if (req.user.role === 'ppabp') {
      // PPABP: seperti sebelumnya
      const perluValidasi = await PDF.countDocuments({ 'statusValidasi.ppabp': 'Menunggu' });
      const disetujui = await PDF.countDocuments({
        'statusValidasi.ppabp': 'Disetujui',
        'statusValidasi.bendahara': 'Disetujui',
        'statusValidasi.ppk': 'Disetujui',
        'statusValidasi.ppspm': 'Disetujui'
      });
      const ditolak = await PDF.countDocuments({
        $or: [
          { 'statusValidasi.ppabp': 'Ditolak' },
          { 'statusValidasi.bendahara': 'Ditolak' },
          { 'statusValidasi.ppk': 'Ditolak' },
          { 'statusValidasi.ppspm': 'Ditolak' },
          { 'statusValidasi.ppabp': 'Revisi' },
          { 'statusValidasi.bendahara': 'Revisi' },
          { 'statusValidasi.ppk': 'Revisi' },
          { 'statusValidasi.ppspm': 'Revisi' }
        ]
      });
      return res.json({ perluValidasi, disetujui, ditolak });
    } else if (req.user.role === 'bendahara') {
      // Bendahara: statistik sesuai kebutuhan
      // Perlu Validasi: statusValidasi.ppabp = 'Disetujui' dan statusValidasi.bendahara = 'Menunggu'
      const perluValidasi = await PDF.countDocuments({
        'statusValidasi.ppabp': 'Disetujui',
        'statusValidasi.bendahara': 'Menunggu'
      });
      // Disetujui: statusValidasi.bendahara = 'Disetujui' dan role lain juga 'Disetujui'
      const disetujui = await PDF.countDocuments({
        'statusValidasi.ppabp': 'Disetujui',
        'statusValidasi.bendahara': 'Disetujui',
        'statusValidasi.ppk': 'Disetujui',
        'statusValidasi.ppspm': 'Disetujui'
      });
      // Ditolak/Revisi: statusValidasi.bendahara = 'Ditolak' atau 'Revisi'
      const ditolak = await PDF.countDocuments({
        $or: [
          { 'statusValidasi.bendahara': 'Ditolak' },
          { 'statusValidasi.bendahara': 'Revisi' }
        ]
      });
      return res.json({ perluValidasi, disetujui, ditolak });
    } else if (req.user.role === 'ppk') {
      // PPK: statistik sesuai kebutuhan
      // Perlu Validasi: statusValidasi.bendahara = 'Disetujui' dan statusValidasi.ppk = 'Menunggu'
      const perluValidasi = await PDF.countDocuments({
        'statusValidasi.bendahara': 'Disetujui',
        'statusValidasi.ppk': 'Menunggu'
      });
      // Disetujui: statusValidasi.ppk = 'Disetujui' dan role lain juga 'Disetujui'
      const disetujui = await PDF.countDocuments({
        'statusValidasi.ppabp': 'Disetujui',
        'statusValidasi.bendahara': 'Disetujui',
        'statusValidasi.ppk': 'Disetujui',
        'statusValidasi.ppspm': 'Disetujui'
      });
      // Ditolak/Revisi: statusValidasi.ppk = 'Ditolak' atau 'Revisi'
      const ditolak = await PDF.countDocuments({
        $or: [
          { 'statusValidasi.ppk': 'Ditolak' },
          { 'statusValidasi.ppk': 'Revisi' }
        ]
      });
      return res.json({ perluValidasi, disetujui, ditolak });
    } else if (req.user.role === 'ppspm') {
      // PPSPM: statistik sesuai kebutuhan
      // Perlu Validasi: statusValidasi.ppk = 'Disetujui' dan statusValidasi.ppspm = 'Menunggu'
      const perluValidasi = await PDF.countDocuments({
        'statusValidasi.ppk': 'Disetujui',
        'statusValidasi.ppspm': 'Menunggu'
      });
      // Disetujui: statusValidasi.ppspm = 'Disetujui'
      const disetujui = await PDF.countDocuments({
        'statusValidasi.ppabp': 'Disetujui',
        'statusValidasi.bendahara': 'Disetujui',
        'statusValidasi.ppk': 'Disetujui',
        'statusValidasi.ppspm': 'Disetujui'
      });
      // Ditolak/Revisi: statusValidasi.ppspm = 'Ditolak' atau 'Revisi'
      const ditolak = await PDF.countDocuments({
        $or: [
          { 'statusValidasi.ppspm': 'Ditolak' },
          { 'statusValidasi.ppspm': 'Revisi' }
        ]
      });
      return res.json({ perluValidasi, disetujui, ditolak });
    } else if (req.user.role === 'user') {
      // User: statistik pengajuan milik sendiri
      const userId = req.user.id;
      // Perlu Validasi: ada status 'Menunggu' di salah satu role
      const perluValidasi = await PDF.countDocuments({
        user: userId,
        $or: [
          { 'statusValidasi.ppabp': 'Menunggu' },
          { 'statusValidasi.bendahara': 'Menunggu' },
          { 'statusValidasi.ppk': 'Menunggu' },
          { 'statusValidasi.ppspm': 'Menunggu' }
        ]
      });
      // Disetujui: semua statusValidasi = 'Disetujui'
      const disetujui = await PDF.countDocuments({
        user: userId,
        'statusValidasi.ppabp': 'Disetujui',
        'statusValidasi.bendahara': 'Disetujui',
        'statusValidasi.ppk': 'Disetujui',
        'statusValidasi.ppspm': 'Disetujui'
      });
      // Ditolak/Revisi: ada status 'Ditolak' atau 'Revisi' di salah satu role
      const ditolak = await PDF.countDocuments({
        user: userId,
        $or: [
          { 'statusValidasi.ppabp': 'Ditolak' },
          { 'statusValidasi.bendahara': 'Ditolak' },
          { 'statusValidasi.ppk': 'Ditolak' },
          { 'statusValidasi.ppspm': 'Ditolak' },
          { 'statusValidasi.ppabp': 'Revisi' },
          { 'statusValidasi.bendahara': 'Revisi' },
          { 'statusValidasi.ppk': 'Revisi' },
          { 'statusValidasi.ppspm': 'Revisi' }
        ]
      });
      return res.json({ perluValidasi, disetujui, ditolak });
    } else {
      return res.status(403).json({ message: 'Role tidak didukung untuk statistik dashboard.' });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
