const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  nama: String,
  ttl: String,
  nip: String,
  username: String,
  password: String,
  role: { type: String, enum: ["user", "admin", "bendahara"], default: "user" }
});

module.exports = mongoose.model("User", userSchema);
