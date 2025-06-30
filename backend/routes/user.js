const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { auth, isPPABP, authorizeRoles } = require("../middleware/auth");

// Get current user profile
router.get("/me", auth, userController.getProfile);

// Update current user profile
router.put("/edit", auth, userController.updateProfile);

// PPABP: Get all users (for creating anggaran)
router.get("/users", auth, isPPABP, userController.getAllUsers);

// PPABP: Get all users (alternative route)
router.get("/all", auth, isPPABP, userController.getAllUsers);

// PPABP: Get user by ID
router.get("/:id", auth, isPPABP, userController.getUserById);

// PPABP: Pendaftaran karyawan baru (dengan field spesifik: nama, nip, ttl, username, password)
router.post("/pendaftaran-karyawan", auth, isPPABP, userController.pendaftaranKaryawan);

// PPABP: Create new user/karyawan (fungsi lama untuk kompatibilitas)
router.post("/", auth, isPPABP, userController.createUser);

// PPABP: Update user
router.put("/:id", auth, isPPABP, userController.updateUser);

// PPABP: Delete user (soft delete)
router.delete("/:id", auth, isPPABP, userController.deleteUser);

// Endpoint untuk cek ketersediaan username
router.get('/check-username', async (req, res) => {
  const { username } = req.query;
  if (!username) return res.status(400).json({ available: false, message: 'Username wajib diisi.' });
  const existing = await require('../models/User').findOne({ username });
  if (existing) return res.json({ available: false });
  res.json({ available: true });
});

// Dashboard PPABP: Statistik ringkas
router.get('/dashboard-stats', auth, isPPABP, userController.getDashboardStats);

module.exports = router;
