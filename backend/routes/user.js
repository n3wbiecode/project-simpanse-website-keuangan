const express = require("express");
const router = express.Router();
const { auth } = require("../middleware/auth");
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

module.exports = router;
