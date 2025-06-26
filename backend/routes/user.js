const express = require("express");
const router = express.Router();
const { auth, authorizeRoles } = require("../middleware/auth");
const User = require("../models/User");

router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

router.put("/edit", auth, async (req, res) => {
  const { nama, ttl, nip } = req.body;
  const updated = await User.findByIdAndUpdate(req.user.id, { nama, ttl, nip }, { new: true });
  res.json(updated);
});

router.get("/all", auth, async (req, res) => {
  const users = await User.find({ role: "user" }).select("nama nip");
  res.json(users);
});

// Route untuk admin melihat semua user
router.get("/", auth, authorizeRoles("admin"), async (req, res) => {
  try {
    const users = await User.find().select("nama nip role _id");
    res.json(users);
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

module.exports = router;
