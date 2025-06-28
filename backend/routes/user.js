const express = require("express");
const router = express.Router();
const { auth, authorizeRoles } = require("../middleware/auth");
const User = require("../models/User");

// Route untuk mendapatkan profil user yang sedang login
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan." });
    }
    res.json(user);
  } catch (err) {
    console.error('Error fetching user profile:', err);
    res.status(500).json({ message: err.message });
  }
});

// Route untuk edit profil user yang sedang login
router.put("/edit", auth, async (req, res) => {
  try {
    const { nama, ttl, nip } = req.body;
    const updated = await User.findByIdAndUpdate(req.user.id, { nama, ttl, nip }, { new: true });
    res.json(updated);
  } catch (err) {
    console.error('Error updating user profile:', err);
    res.status(500).json({ message: err.message });
  }
});

// Route untuk admin melihat user dengan role "user" saja
router.get("/users", auth, authorizeRoles("admin"), async (req, res) => {
  try {
    console.log('Admin requesting user list (role user only)');
    console.log('User making request:', req.user);
    const users = await User.find({ role: "user" }).select("nama nip role _id");
    console.log('Found users with role "user":', users);
    res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ message: err.message });
  }
});

// Route untuk admin melihat semua user
router.get("/all", auth, authorizeRoles("admin"), async (req, res) => {
  try {
    console.log('Admin requesting all users list');
    const users = await User.find().select("nama nip role _id");
    console.log('Found all users:', users);
    res.json(users);
  } catch (err) {
    console.error('Error fetching all users:', err);
    res.status(500).json({ message: err.message });
  }
});

// Route untuk admin melihat semua user (root path)
router.get("/", auth, authorizeRoles("admin"), async (req, res) => {
  try {
    console.log('Admin requesting user list (root path)');
    const users = await User.find().select("nama nip role _id");
    console.log('Found users:', users);
    res.json(users);
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).json({ message: err.message });
  }
});

// Get user by ID (for profile management)
router.get("/:id", auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan." });
    }

    // Authorization check: user hanya bisa lihat profilnya sendiri, admin bisa lihat semua
    if (req.user.role !== "admin" && req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Anda tidak memiliki akses untuk melihat user ini." });
    }

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Contoh endpoint khusus bendahara
router.get("/bendahara-only", auth, authorizeRoles("bendahara"), (req, res) => {
  res.json({ message: "Halo Bendahara!" });
});

// Contoh endpoint khusus user
router.get("/user-only", auth, authorizeRoles("user"), (req, res) => {
  res.json({ message: "Halo User!" });
});

// Update user (PUT) - user hanya bisa update profilnya sendiri, admin bisa update semua
router.put("/:id", auth, async (req, res) => {
  try {
    const { nama, ttl, nip, username, password } = req.body;
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan." });
    }

    // Authorization check: user hanya bisa update profilnya sendiri, admin bisa update semua
    if (req.user.role !== "admin" && req.user.id !== req.params.id) {
      return res.status(403).json({ message: "Anda tidak memiliki akses untuk mengubah user ini." });
    }

    // Update fields
    if (nama) user.nama = nama;
    if (ttl) user.ttl = ttl;
    if (nip) user.nip = nip;
    if (username) user.username = username;
    if (password) user.password = password; // Note: should be hashed in production

    await user.save();
    res.json({ message: "User berhasil diupdate.", user: { id: user._id, nama: user.nama, nip: user.nip, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Delete user (DELETE) - hanya admin yang bisa delete user
router.delete("/:id", auth, authorizeRoles("admin"), async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ message: "User tidak ditemukan." });
    }

    // Prevent admin from deleting themselves
    if (req.user.id === req.params.id) {
      return res.status(400).json({ message: "Admin tidak dapat menghapus akunnya sendiri." });
    }

    // Prevent deleting other admins
    if (user.role === "admin") {
      return res.status(400).json({ message: "Tidak dapat menghapus user dengan role admin." });
    }

    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "User berhasil dihapus." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
