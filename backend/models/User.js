const mongoose = require("mongoose");
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  nama: String,
  ttl: String,
  nip: String,
  username: String,
  password: String,
  role: { 
    type: String, 
    enum: ["ppabp", "bendahara", "ppk", "ppspm", "user"], 
    default: "user" 
  },
  jabatan: String,
  unitKerja: String,
  email: String,
  telepon: String,
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

module.exports = mongoose.model("User", userSchema);
