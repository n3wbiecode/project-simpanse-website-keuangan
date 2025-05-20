const fs = require('fs');
const path = require('path');
const User = require('../models/User');

exports.getRegisteredUsers = async (req, res) => {
  const users = await User.find({ role: 'user' }).select('nama ttl nip');
  res.json(users);
};

exports.uploadPDF = async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'File tidak ditemukan' });
  res.json({ message: 'PDF berhasil diupload', filename: req.file.filename });
};

exports.deletePDF = (req, res) => {
  const filePath = path.join(__dirname, '../uploads', req.params.filename);
  fs.unlink(filePath, (err) => {
    if (err) return res.status(500).json({ error: 'Gagal menghapus file' });
    res.json({ message: 'File berhasil dihapus' });
  });
};
