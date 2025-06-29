const express = require('express');
const router = express.Router();
const anggaranController = require('../controllers/anggaranController');
const { auth, isAdmin, isBendahara, authorizeRoles } = require('../middleware/auth');
const upload = require('../utils/upload');

// Buat pengajuan anggaran (POST) - hanya user dan admin, bukan bendahara
router.post('/', auth, authorizeRoles('user', 'admin'), upload.array('dokumen', 5), anggaranController.createAnggaran);

// Ambil semua pengajuan (GET)
router.get('/', auth, anggaranController.getAllAnggaran);

// Ambil detail pengajuan by ID (GET)
router.get('/:id', auth, anggaranController.getAnggaranById);

// Admin meneruskan pengajuan ke bendahara
router.patch('/:id/teruskan', auth, isAdmin, anggaranController.teruskanKeBendahara);

// Validasi pengajuan (hanya bendahara)
router.patch('/:id/validasi', auth, isBendahara, anggaranController.validateAnggaran);

// Tambah komentar pada pengajuan
router.post('/:id/komentar', auth, anggaranController.addKomentar);

// Laporan rekapitulasi (hanya admin)
router.get('/laporan/rekap', auth, isAdmin, anggaranController.laporanRekap);

// Statistik dashboard (semua user login)
router.get('/statistik/dashboard', auth, anggaranController.statistikDashboard);

// Admin menolak pengajuan
router.patch('/:id/tolak', auth, isAdmin, anggaranController.tolakAnggaranOlehAdmin);

// Update pengajuan anggaran (PUT) - user hanya bisa update miliknya sendiri, admin bisa update semua
router.put('/:id', auth, anggaranController.updateAnggaran);

// Delete pengajuan anggaran (DELETE) - user hanya bisa delete miliknya sendiri, admin bisa delete semua
router.delete('/:id', auth, anggaranController.deleteAnggaran);

// Delete semua pengajuan (DELETE) - hanya admin yang bisa
router.delete('/', auth, isAdmin, anggaranController.deleteAllAnggaran);

// Admin: review semua pengajuan yang menunggu review
router.get('/review/admin', auth, isAdmin, anggaranController.getReviewAdmin);

module.exports = router; 