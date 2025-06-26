const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(async () => {
  console.log('Connected to MongoDB');
  
  try {
    const users = await User.find().select('nama nip role _id');
    console.log('All users in database:');
    console.log(JSON.stringify(users, null, 2));
    
    const userRoleUsers = await User.find({ role: 'user' }).select('nama nip role _id');
    console.log('\nUsers with role "user":');
    console.log(JSON.stringify(userRoleUsers, null, 2));
    
    const adminUsers = await User.find({ role: 'admin' }).select('nama nip role _id');
    console.log('\nUsers with role "admin":');
    console.log(JSON.stringify(adminUsers, null, 2));
    
    const bendaharaUsers = await User.find({ role: 'bendahara' }).select('nama nip role _id');
    console.log('\nUsers with role "bendahara":');
    console.log(JSON.stringify(bendaharaUsers, null, 2));
    
  } catch (err) {
    console.error('Error:', err);
  }
  
  mongoose.disconnect();
})
.catch(err => {
  console.error('MongoDB connection error:', err);
}); 