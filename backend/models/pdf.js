const mongoose = require("mongoose");

const pdfSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  file: { type: String, required: true },
  bulan: { type: String, required: true }, // contoh: "05/2024"
  tanggalUpload: { type: Date, required: true }
});

module.exports = mongoose.model("PDF", pdfSchema);
