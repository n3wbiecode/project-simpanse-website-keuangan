const mongoose = require("mongoose");

const pdfSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  file: String,
 bulan: { type: String, required: true }, // Format: "2025-05"
});

module.exports = mongoose.model("PDF", pdfSchema);
