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
  // Admin
  const existingAdmin = await User.findOne({ username: 'admin' });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('fatur', 10);
    const admin = new User({
      nama: 'Admin Sistem',
      ttl: 'Jakarta, 1990-01-01',
      nip: '1234567890',
      username: 'admin',
      password: hashedPassword,
      role: 'admin'
    });
    await admin.save();
    console.log('✅ Admin berhasil dibuat!');
  } else {
    console.log('✅ Admin sudah ada di database.');
  }

  // Bendahara
  const existingBendahara = await User.findOne({ username: 'bendahara' });
  if (!existingBendahara) {
    const hashedPassword = await bcrypt.hash('bendahara', 10);
    const bendahara = new User({
      nama: 'Bendahara',
      ttl: 'Bandung, 1992-02-02',
      nip: '9876543210',
      username: 'bendahara',
      password: hashedPassword,
      role: 'bendahara'
    });
    await bendahara.save();
    console.log('✅ Bendahara berhasil dibuat!');
  } else {
    console.log('✅ Bendahara sudah ada di database.');
  }

  mongoose.disconnect();
})
.catch(err => {
  console.error('❌ Gagal membuat user:', err);
});
