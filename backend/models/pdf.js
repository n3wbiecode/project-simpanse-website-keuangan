const mongoose = require("mongoose");

const pdfSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  file: { type: String, required: true },
  bulan: { type: String, required: true }, // contoh: "05/2024"
  tanggalUpload: { type: Date, required: true },
  jenisGaji: { type: String },
  noGaji: { type: String },
  ppabp: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  statusValidasi: {
    ppabp: { type: String, default: 'Menunggu' },
    bendahara: { type: String, default: 'Menunggu' },
    ppk: { type: String, default: 'Menunggu' },
    ppspm: { type: String, default: 'Menunggu' }
  }
});

module.exports = mongoose.model("PDF", pdfSchema);
