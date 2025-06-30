const mongoose = require("mongoose");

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

module.exports = mongoose.model("User", userSchema);
