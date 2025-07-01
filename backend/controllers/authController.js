const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  try {
    const { nama, ttl, nip, username, password } = req.body;
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ nama, ttl, nip, username, password: hashed });
    await user.save();
    res.status(201).json({ message: 'Registrasi berhasil' });
  } catch (err) {
    res.status(400).json({ error: 'Username sudah digunakan' });
  }
};

exports.login = async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username dan password wajib diisi' });
  }
  const user = await User.findOne({ username, isActive: true });
  if (!user) return res.status(404).json({ error: 'User tidak ditemukan atau tidak aktif' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Password salah' });

  const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET);
  res.json({ 
    token, 
    id: user._id,
    role: user.role, 
    nama: user.nama,
    username: user.username
  });
};
