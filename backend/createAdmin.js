// backend/createAdmin.js

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User'); // Pastikan path sesuai
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  const existingAdmin = await User.findOne({ username: 'admin' });
  if (existingAdmin) {
    console.log('✅ Admin sudah ada di database.');
    return mongoose.disconnect();
  }

  const hashedPassword = await bcrypt.hash('fatur', 10);

  const admin = new User({
    nama: 'Admin Sistem',
    ttl: 'Jakarta, 1990-01-01', // Ganti ke ttl
    nip: '1234567890',
    username: 'admin',
    password: hashedPassword,
    role: 'admin'
  });

  await admin.save();
  console.log('✅ Admin berhasil dibuat!');
  mongoose.disconnect();
})
.catch(err => {
  console.error('❌ Gagal membuat admin:', err);
});
