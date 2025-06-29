require('dotenv').config();
const mongoose = require('mongoose');

console.log('🔧 Testing Environment Configuration...\n');

// Check environment variables
console.log('📋 Environment Variables:');
console.log('  MONGO_URI:', process.env.MONGO_URI ? '✅ Set' : '❌ Missing');
console.log('  JWT_SECRET:', process.env.JWT_SECRET ? '✅ Set' : '❌ Missing');
console.log('  NODE_ENV:', process.env.NODE_ENV || 'development');
console.log('  PORT:', process.env.PORT || '5000');

if (!process.env.MONGO_URI) {
  console.error('\n❌ MONGO_URI is not set! Please configure it in your environment variables.');
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error('\n❌ JWT_SECRET is not set! Please configure it in your environment variables.');
  process.exit(1);
}

// Test database connection
console.log('\n🔌 Testing Database Connection...');
mongoose.set('strictQuery', true);

mongoose.connect(process.env.MONGO_URI, { 
  useUnifiedTopology: true,
  useNewUrlParser: true,
  serverSelectionTimeoutMS: 5000,
})
.then(() => {
  console.log('✅ Database connection successful!');
  console.log('✅ Environment configuration is correct!');
  process.exit(0);
})
.catch(err => {
  console.error('❌ Database connection failed:', err.message);
  process.exit(1);
}); 