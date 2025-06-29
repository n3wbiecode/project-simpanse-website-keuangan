const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { auth } = require("../middleware/auth");

// router.post("/register", async (req, res) => {
//   const { nama, ttl, nip, username, password } = req.body;
//   const exists = await User.findOne({ username });
//   if (exists) return res.status(400).json({ message: "Username exists" });

//   const hashed = await bcrypt.hash(password, 10);
//   const user = await User.create({ nama, ttl, nip, username, password: hashed });
//   res.json({ message: "Registered successfully", user });
// });

router.post("/login", async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.status(400).json({ message: "Invalid username" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid password" });

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: "1d" });
  
  // Send complete user information
  res.json({ 
    token, 
    role: user.role,
    id: user._id,
    username: user.username,
    nama: user.nama
  });
});

// Route untuk debugging - get current user info
router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json({
      id: user._id,
      nama: user.nama,
      username: user.username,
      role: user.role,
      ttl: user.ttl,
      nip: user.nip
    });
  } catch (error) {
    console.error('Error in /me route:', error);
    res.status(500).json({ message: "Internal server error" });
  }
});

module.exports = router;
