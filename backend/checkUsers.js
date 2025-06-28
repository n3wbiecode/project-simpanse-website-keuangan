const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('🔍 Memeriksa user di database...\n');

  // Cek semua user
  const allUsers = await User.find({});
  console.log(`📊 Total user di database: ${allUsers.length}\n`);

  if (allUsers.length === 0) {
    console.log('❌ Tidak ada user di database!');
    console.log('🚀 Membuat user default...\n');
    
    // Buat admin
    const hashedPassword = await bcrypt.hash('admin123', 10);
    const admin = new User({
      nama: 'Administrator',
      ttl: 'Jakarta, 1990-01-01',
      nip: '1234567890',
      username: 'admin',
      password: hashedPassword,
      role: 'admin'
    });
    await admin.save();
    console.log('✅ Admin berhasil dibuat!');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   Role: admin\n');

    // Buat bendahara
    const hashedPasswordBendahara = await bcrypt.hash('bendahara123', 10);
    const bendahara = new User({
      nama: 'Bendahara',
      ttl: 'Bandung, 1992-02-02',
      nip: '9876543210',
      username: 'bendahara',
      password: hashedPasswordBendahara,
      role: 'bendahara'
    });
    await bendahara.save();
    console.log('✅ Bendahara berhasil dibuat!');
    console.log('   Username: bendahara');
    console.log('   Password: bendahara123');
    console.log('   Role: bendahara\n');

    // Buat user biasa
    const hashedPasswordUser = await bcrypt.hash('user123', 10);
    const user = new User({
      nama: 'User Biasa',
      ttl: 'Surabaya, 1995-03-03',
      nip: '5555555555',
      username: 'user',
      password: hashedPasswordUser,
      role: 'user'
    });
    await user.save();
    console.log('✅ User biasa berhasil dibuat!');
    console.log('   Username: user');
    console.log('   Password: user123');
    console.log('   Role: user\n');

  } else {
    // Tampilkan semua user yang ada
    console.log('📋 Daftar user yang ada:');
    allUsers.forEach((user, index) => {
      console.log(`${index + 1}. Username: ${user.username}`);
      console.log(`   Nama: ${user.nama}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   NIP: ${user.nip}`);
      console.log(`   TTL: ${user.ttl}`);
      console.log('');
    });

    // Cek apakah ada admin
    const admin = await User.findOne({ role: 'admin' });
    if (!admin) {
      console.log('❌ Tidak ada admin di database!');
      console.log('🚀 Membuat admin...\n');
      
      const hashedPassword = await bcrypt.hash('admin123', 10);
      const newAdmin = new User({
        nama: 'Administrator',
        ttl: 'Jakarta, 1990-01-01',
        nip: '1234567890',
        username: 'admin',
        password: hashedPassword,
        role: 'admin'
      });
      await newAdmin.save();
      console.log('✅ Admin berhasil dibuat!');
      console.log('   Username: admin');
      console.log('   Password: admin123');
      console.log('   Role: admin\n');
    } else {
      console.log('✅ Admin sudah ada:');
      console.log(`   Username: ${admin.username}`);
      console.log(`   Nama: ${admin.nama}`);
      console.log(`   Role: ${admin.role}\n`);
    }

    // Cek apakah ada bendahara
    const bendahara = await User.findOne({ role: 'bendahara' });
    if (!bendahara) {
      console.log('❌ Tidak ada bendahara di database!');
      console.log('🚀 Membuat bendahara...\n');
      
      const hashedPassword = await bcrypt.hash('bendahara123', 10);
      const newBendahara = new User({
        nama: 'Bendahara',
        ttl: 'Bandung, 1992-02-02',
        nip: '9876543210',
        username: 'bendahara',
        password: hashedPassword,
        role: 'bendahara'
      });
      await newBendahara.save();
      console.log('✅ Bendahara berhasil dibuat!');
      console.log('   Username: bendahara');
      console.log('   Password: bendahara123');
      console.log('   Role: bendahara\n');
    } else {
      console.log('✅ Bendahara sudah ada:');
      console.log(`   Username: ${bendahara.username}`);
      console.log(`   Nama: ${bendahara.nama}`);
      console.log(`   Role: ${bendahara.role}\n`);
    }
  }

  console.log('🎯 CREDENTIALS UNTUK LOGIN:');
  console.log('========================');
  console.log('👨‍💼 ADMIN:');
  console.log('   Username: admin');
  console.log('   Password: admin123');
  console.log('');
  console.log('💰 BENDAHARA:');
  console.log('   Username: bendahara');
  console.log('   Password: bendahara123');
  console.log('');
  console.log('👤 USER:');
  console.log('   Username: user');
  console.log('   Password: user123');
  console.log('');

  mongoose.disconnect();
  console.log('✅ Selesai memeriksa database!');
})
.catch(err => {
  console.error('❌ Error:', err);
  mongoose.disconnect();
}); 