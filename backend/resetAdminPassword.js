const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('🔧 Reset password admin...\n');

  // Cari admin
  const admin = await User.findOne({ username: 'admin' });
  
  if (!admin) {
    console.log('❌ Admin tidak ditemukan!');
    console.log('🚀 Membuat admin baru...\n');
    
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
    console.log('✅ Admin baru berhasil dibuat!');
    console.log('   Username: admin');
    console.log('   Password: admin123');
    console.log('   Role: admin\n');
  } else {
    console.log('✅ Admin ditemukan:');
    console.log(`   Username: ${admin.username}`);
    console.log(`   Nama: ${admin.nama}`);
    console.log(`   Role: ${admin.role}\n`);
    
    // Reset password
    const newPassword = 'admin123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    admin.password = hashedPassword;
    await admin.save();
    
    console.log('✅ Password admin berhasil direset!');
    console.log(`   Username: admin`);
    console.log(`   Password baru: ${newPassword}`);
    console.log(`   Role: admin\n`);
  }

  // Cek bendahara juga
  const bendahara = await User.findOne({ username: 'bendahara' });
  
  if (!bendahara) {
    console.log('❌ Bendahara tidak ditemukan!');
    console.log('🚀 Membuat bendahara baru...\n');
    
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
    console.log('✅ Bendahara baru berhasil dibuat!');
    console.log('   Username: bendahara');
    console.log('   Password: bendahara123');
    console.log('   Role: bendahara\n');
  } else {
    console.log('✅ Bendahara ditemukan:');
    console.log(`   Username: ${bendahara.username}`);
    console.log(`   Nama: ${bendahara.nama}`);
    console.log(`   Role: ${bendahara.role}\n`);
    
    // Reset password
    const newPassword = 'bendahara123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    bendahara.password = hashedPassword;
    await bendahara.save();
    
    console.log('✅ Password bendahara berhasil direset!');
    console.log(`   Username: bendahara`);
    console.log(`   Password baru: ${newPassword}`);
    console.log(`   Role: bendahara\n`);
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
  console.log('👤 USER BIASA:');
  console.log('   Username: user');
  console.log('   Password: user123');
  console.log('   Username: fatur');
  console.log('   Password: (sesuai yang didaftarkan)');
  console.log('');

  mongoose.disconnect();
  console.log('✅ Selesai reset password!');
})
.catch(err => {
  console.error('❌ Error:', err);
  mongoose.disconnect();
}); 