const express = require('express');
const router = express.Router();
const pengajuanController = require('../controllers/anggaranController');
const { 
  auth, 
  isPPABP, 
  isBendahara, 
  isPPK, 
  isPPSPM, 
  isUser, 
  authorizeRoles 
} = require('../middleware/auth');
const upload = require('../utils/upload');

// PPABP membuat pengajuan atas nama user (POST) - hanya PPABP
router.post('/', auth, isPPABP, upload.array('dokumen', 5), pengajuanController.createPengajuan);

// Ambil semua pengajuan berdasarkan role (GET)
router.get('/', auth, pengajuanController.getAllPengajuan);

// Ambil pengajuan untuk user tertentu (GET)
router.get('/user/:userId', auth, pengajuanController.getPengajuanByUser);

// Ambil opsi jenis gaji (GET) - untuk dropdown/select
router.get('/jenis-gaji/options', auth, pengajuanController.getJenisGajiOptions);

// Ambil detail pengajuan by ID (GET)
router.get('/:id', auth, pengajuanController.getPengajuanById);

// PPABP melakukan validasi awal
router.patch('/:id/validasi-ppabp', auth, isPPABP, pengajuanController.validasiPPABP);

// Bendahara melakukan validasi
router.patch('/:id/validasi-bendahara', auth, isBendahara, pengajuanController.validasiBendahara);

// PPK melakukan validasi
router.patch('/:id/validasi-ppk', auth, isPPK, pengajuanController.validasiPPK);

// PPSPM melakukan validasi akhir
router.patch('/:id/validasi-ppspm', auth, isPPSPM, pengajuanController.validasiPPSPM);

// Tambah komentar pada pengajuan (semua role)
router.post('/:id/komentar', auth, pengajuanController.addKomentar);

// Laporan rekapitulasi (hanya PPABP)
router.get('/laporan/rekap', auth, isPPABP, pengajuanController.laporanRekap);

// Statistik dashboard berdasarkan role
router.get('/statistik/dashboard', auth, pengajuanController.statistikDashboard);

// Update pengajuan (PUT) - hanya PPABP
router.put('/:id', auth, isPPABP, pengajuanController.updatePengajuan);

// Delete pengajuan (DELETE) - hanya PPABP
router.delete('/:id', auth, isPPABP, pengajuanController.deletePengajuan);

// Get pengajuan berdasarkan status untuk setiap role
router.get('/status/:status', auth, pengajuanController.getPengajuanByStatus);

module.exports = router; 