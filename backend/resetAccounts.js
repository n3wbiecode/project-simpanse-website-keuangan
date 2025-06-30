const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

const mongoUri = process.env.MONGO_URI;

const defaultUsers = [
  {
    nama: 'PPABP',
    username: 'ppabp',
    password: 'ppabp123',
    role: 'ppabp',
    nip: '1000000001',
    ttl: 'Jakarta, 01-01-1980',
    isActive: true
  },
  {
    nama: 'Bendahara',
    username: 'bendahara',
    password: 'bendahara123',
    role: 'bendahara',
    nip: '1000000002',
    ttl: 'Bandung, 02-02-1981',
    isActive: true
  },
  {
    nama: 'PPK',
    username: 'ppk',
    password: 'ppk123',
    role: 'ppk',
    nip: '1000000003',
    ttl: 'Surabaya, 03-03-1982',
    isActive: true
  },
  {
    nama: 'PPSPM',
    username: 'ppspm',
    password: 'ppspm123',
    role: 'ppspm',
    nip: '1000000004',
    ttl: 'Semarang, 04-04-1983',
    isActive: true
  },
  {
    nama: 'User Karyawan',
    username: 'user',
    password: 'user123',
    role: 'user',
    nip: '1000000005',
    ttl: 'Yogyakarta, 05-05-1990',
    isActive: true
  }
];

async function resetAccounts() {
  try {
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('Connected to MongoDB');

    // Hapus semua user lama
    await User.deleteMany({});
    console.log('Semua user lama berhasil dihapus.');

    // Buat user default
    for (const user of defaultUsers) {
      const hash = await bcrypt.hash(user.password, 10);
      await User.create({
        nama: user.nama,
        username: user.username,
        password: hash,
        role: user.role,
        nip: user.nip,
        ttl: user.ttl,
        isActive: user.isActive
      });
      console.log(`Akun ${user.role} (${user.username}) berhasil dibuat.`);
    }

    console.log('Semua akun default berhasil dibuat!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

resetAccounts(); 