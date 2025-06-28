const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
require('dotenv').config();

// Database connection
const MONGODB_URI = process.env.MONGO_URI || 'mongodb+srv://n3wbiecode:n3wbiecode@cluster0.mongodb.net/arsip-keuangan?retryWrites=true&w=majority';

async function createAccounts() {
  try {
    // Connect to MongoDB
    mongoose.set('strictQuery', true);
    await mongoose.connect(MONGODB_URI, { useUnifiedTopology: true });
    console.log('✅ Connected to MongoDB');

    // Check if accounts already exist
    const existingUsers = await User.find({
      username: { $in: ['admin', 'bendahara', 'user'] }
    });

    if (existingUsers.length > 0) {
      console.log('⚠️  Some accounts already exist:');
      existingUsers.forEach(user => {
        console.log(`   - ${user.username} (${user.role})`);
      });
      console.log('\nSkipping existing accounts...\n');
    }

    // Create Admin Account
    const adminExists = await User.findOne({ username: 'admin' });
    if (!adminExists) {
      const adminPassword = await bcrypt.hash('admin123', 10);
      const admin = new User({
        nama: 'Administrator',
        ttl: 'Jakarta, 01 Januari 1990',
        nip: '19800101199001001',
        username: 'admin',
        password: adminPassword,
        role: 'admin'
      });
      await admin.save();
      console.log('✅ Admin account created successfully');
      console.log('   Username: admin');
      console.log('   Password: admin123');
      console.log('   Role: admin\n');
    }

    // Create Bendahara Account
    const bendaharaExists = await User.findOne({ username: 'bendahara' });
    if (!bendaharaExists) {
      const bendaharaPassword = await bcrypt.hash('bendahara123', 10);
      const bendahara = new User({
        nama: 'Bendahara Keuangan',
        ttl: 'Bandung, 15 Maret 1985',
        nip: '19850315198503001',
        username: 'bendahara',
        password: bendaharaPassword,
        role: 'bendahara'
      });
      await bendahara.save();
      console.log('✅ Bendahara account created successfully');
      console.log('   Username: bendahara');
      console.log('   Password: bendahara123');
      console.log('   Role: bendahara\n');
    }

    // Create User Account
    const userExists = await User.findOne({ username: 'user' });
    if (!userExists) {
      const userPassword = await bcrypt.hash('user123', 10);
      const user = new User({
        nama: 'Pengguna Biasa',
        ttl: 'Surabaya, 20 Juni 1995',
        nip: '19950620199506001',
        username: 'user',
        password: userPassword,
        role: 'user'
      });
      await user.save();
      console.log('✅ User account created successfully');
      console.log('   Username: user');
      console.log('   Password: user123');
      console.log('   Role: user\n');
    }

    // Create additional test users
    const testUsers = [
      {
        nama: 'John Doe',
        ttl: 'Medan, 10 April 1992',
        nip: '19920410199204001',
        username: 'john',
        password: 'john123',
        role: 'user'
      },
      {
        nama: 'Jane Smith',
        ttl: 'Semarang, 25 Agustus 1988',
        nip: '19880825198808001',
        username: 'jane',
        password: 'jane123',
        role: 'user'
      },
      {
        nama: 'Budi Santoso',
        ttl: 'Yogyakarta, 12 Desember 1990',
        nip: '19901212199012001',
        username: 'budi',
        password: 'budi123',
        role: 'user'
      }
    ];

    for (const testUser of testUsers) {
      const exists = await User.findOne({ username: testUser.username });
      if (!exists) {
        const hashedPassword = await bcrypt.hash(testUser.password, 10);
        const user = new User({
          nama: testUser.nama,
          ttl: testUser.ttl,
          nip: testUser.nip,
          username: testUser.username,
          password: hashedPassword,
          role: testUser.role
        });
        await user.save();
        console.log(`✅ Test user '${testUser.username}' created successfully`);
        console.log(`   Username: ${testUser.username}`);
        console.log(`   Password: ${testUser.password}`);
        console.log(`   Role: ${testUser.role}\n`);
      }
    }

    console.log('🎉 Account creation completed!');
    console.log('\n📋 Summary of available accounts:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('👨‍💼 ADMIN ACCOUNTS:');
    console.log('   Username: admin | Password: admin123 | Role: admin');
    console.log('');
    console.log('💰 BENDAHARA ACCOUNTS:');
    console.log('   Username: bendahara | Password: bendahara123 | Role: bendahara');
    console.log('');
    console.log('👤 USER ACCOUNTS:');
    console.log('   Username: user | Password: user123 | Role: user');
    console.log('   Username: john | Password: john123 | Role: user');
    console.log('   Username: jane | Password: jane123 | Role: user');
    console.log('   Username: budi | Password: budi123 | Role: user');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n💡 You can now login to the system using any of these accounts!');

  } catch (error) {
    console.error('❌ Error creating accounts:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
}

// Run the script
createAccounts(); 