const { getNativeDb } = require("../utils/db");
const { GridFSBucket } = require("mongodb");
const PDF = require("../models/pdf");

// ✅ Upload PDF dan metadata
exports.uploadPDF = async (req, res) => {
  try {
    const { userId, tanggalUpload, jenisGaji, noGaji } = req.body;
    const file = req.file?.filename;

    if (!file || !userId || !tanggalUpload) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }
    // Validasi format tanggalUpload harus dd/mm/yyyy
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(tanggalUpload)) {
      return res.status(400).json({ message: "Format tanggalUpload harus dd/mm/yyyy" });
    }
    // Format tanggal dd/mm/yyyy
    let day, month, year;
    [day, month, year] = tanggalUpload.split("/");
    const bulan = `${month}/${year}`;

    // --- AUTO GENERATE NO GAJI ---
    let finalNoGaji = noGaji;
    if (!finalNoGaji) {
      // Cari noGaji terbesar tahun ini
      const yearStr = year;
      const regex = new RegExp(`^GJ-${yearStr}-\\d{4}$`);
      const lastPDF = await PDF.findOne({ noGaji: { $regex: regex } })
        .sort({ noGaji: -1 });
      let nextNumber = 1;
      if (lastPDF && lastPDF.noGaji) {
        // Ambil nomor terakhir
        const match = lastPDF.noGaji.match(/GJ-\d{4}-(\d{4})/);
        if (match) {
          nextNumber = parseInt(match[1], 10) + 1;
        }
      }
      finalNoGaji = `GJ-${yearStr}-${String(nextNumber).padStart(4, '0')}`;
    }
    // --- END AUTO GENERATE ---

    const newPDF = new PDF({
      user: userId,
      file,
      bulan,
      tanggalUpload: new Date(`${year}-${month}-${day}`),
      jenisGaji,
      noGaji: finalNoGaji,
      ppabp: req.user.id,
      statusValidasi: {
        ppabp: 'Menunggu',
        bendahara: 'Menunggu',
        ppk: 'Menunggu',
        ppspm: 'Menunggu'
      }
    });

    await newPDF.save();
    res.json({ message: "Upload berhasil", pdf: newPDF });
  } catch (err) {
    console.error("Upload error:", err);
    res.status(500).json({ message: "Gagal upload", error: err.message });
  }
};

// ✅ Ambil semua PDF (khusus PPABP)
exports.getAllPDFs = async (req, res) => {
  // Jika role bendahara, hanya tampilkan PDF yang siap divalidasi bendahara
  if (req.user && req.user.role === 'bendahara') {
    // Tampilkan PDF yang siap divalidasi bendahara (Menunggu) dan yang sudah selesai semua (Disetujui semua)
    const data = await PDF.find({
      $or: [
        {
          'statusValidasi.ppabp': 'Disetujui',
          'statusValidasi.bendahara': 'Menunggu'
        },
        {
          'statusValidasi.ppabp': 'Disetujui',
          'statusValidasi.bendahara': 'Disetujui',
          'statusValidasi.ppk': 'Disetujui',
          'statusValidasi.ppspm': 'Disetujui'
        }
      ]
    }).populate('user', 'nama nip');
    return res.json(data);
  }
  // Default: tampilkan semua (misal untuk PPABP)
  const data = await PDF.find().populate("user", "nama nip");
  res.json(data);
};

// ✅ Ambil PDF user saat ini
exports.getUserPDFs = async (req, res) => {
  const userId = req.user.id;
  const { bulan } = req.query;
  const filter = { user: userId };
  if (bulan) filter.bulan = bulan;
  // Only show PDFs that have been approved by all roles
  filter["statusValidasi.ppabp"] = 'Disetujui';
  filter["statusValidasi.bendahara"] = 'Disetujui';
  filter["statusValidasi.ppk"] = 'Disetujui';
  filter["statusValidasi.ppspm"] = 'Disetujui';
  const data = await PDF.find(filter).populate("user", "nama nip");
  res.json(data);
};

// ✅ Hapus file dan metadata PDF (PPABP)
exports.deletePDF = async (req, res) => {
  const nativeDb = getNativeDb();
  if (!nativeDb) return res.status(503).json({ error: "Database belum siap" });

  try {
    const pdf = await PDF.findById(req.params.id);
    if (!pdf) return res.status(404).json({ error: "Metadata tidak ditemukan" });

    const bucket = new GridFSBucket(nativeDb, { bucketName: "pdfs" });
    const fileDoc = await nativeDb.collection("pdfs.files").findOne({ filename: pdf.file });
    if (fileDoc) {
  try {
    await bucket.delete(fileDoc._id);
  } catch (e) {
    console.error("Gagal hapus file di GridFS:", e.message);
  }
}

    await PDF.findByIdAndDelete(req.params.id);
    res.json({ message: "File dan metadata berhasil dihapus" });
  } catch (err) {
    console.error("Error saat menghapus file:", err);
    res.status(500).json({ error: "Gagal menghapus file", detail: err.message });
  }
};

// ✅ Download PDF dari GridFS
exports.downloadPDF = async (req, res) => {
  const nativeDb = getNativeDb();
  if (!nativeDb) {
    return res.status(503).json({ error: "Database belum siap" });
  }

  try {
    const bucket = new GridFSBucket(nativeDb, { bucketName: "pdfs" });
    const file = await nativeDb.collection("pdfs.files").findOne({ filename: req.params.filename });

    if (!file) {
      return res.status(404).json({ error: "File tidak ditemukan" });
    }

    res.set("Content-Type", file.contentType || "application/pdf");
    const stream = bucket.openDownloadStreamByName(req.params.filename);
    stream.pipe(res);
    stream.on("error", () => {
      res.status(404).json({ error: "Download error" });
    });
  } catch (err) {
    res.status(500).json({ error: "Gagal mengambil file", detail: err.message });
  }
};

// ✅ (Opsional) Ambil user untuk dropdown (di halaman upload PPABP)
exports.getRegisteredUsers = async (req, res) => {
  try {
    const User = require("../models/User");
    const users = await User.find({}, "nama nip _id");
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Gagal ambil data user", error: err.message });
  }
};

// ✅ Update PDF dan metadata
exports.updatePDF = async (req, res) => {
  const nativeDb = getNativeDb();
  if (!nativeDb) return res.status(503).json({ error: "Database belum siap" });

  try {
    const { userId, tanggalUpload, jenisGaji, noGaji, statusValidasi } = req.body;
    const pdf = await PDF.findById(req.params.id);
    
    if (!pdf) {
      return res.status(404).json({ message: "PDF tidak ditemukan." });
    }

    // Update metadata
    if (userId) pdf.user = userId;
    if (tanggalUpload) {
      let day, month, year;
      [day, month, year] = tanggalUpload.split("/");
      pdf.bulan = `${month}/${year}`;
      pdf.tanggalUpload = new Date(`${year}-${month}-${day}`);
    }
    if (jenisGaji) pdf.jenisGaji = jenisGaji;
    if (noGaji) pdf.noGaji = noGaji;
    if (statusValidasi) pdf.statusValidasi = statusValidasi;

    // Update file if new file is uploaded
    if (req.file) {
      // Delete old file from GridFS
      const bucket = new GridFSBucket(nativeDb, { bucketName: "pdfs" });
      const oldFileDoc = await nativeDb.collection("pdfs.files").findOne({ filename: pdf.file });
      if (oldFileDoc) {
        try {
          await bucket.delete(oldFileDoc._id);
        } catch (e) {
          console.error("Gagal hapus file lama di GridFS:", e.message);
        }
      }
      
      // Update with new file
      pdf.file = req.file.filename;
    }

    await pdf.save();
    res.json({ message: "PDF berhasil diupdate", pdf });
  } catch (err) {
    console.error("Update PDF error:", err);
    res.status(500).json({ message: "Gagal update PDF", error: err.message });
  }
};

// ✅ Approval PPABP
exports.approvalPPABP = async (req, res) => {
  try {
    const { status } = req.body; // 'Disetujui' atau 'Ditolak'
    const pdf = await PDF.findById(req.params.id);
    if (!pdf) return res.status(404).json({ message: 'PDF tidak ditemukan.' });
    pdf.statusValidasi.ppabp = status;
    await pdf.save();
    res.json({ message: `PDF berhasil di-${status.toLowerCase()}`, pdf });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Approval Bendahara
exports.approvalBendahara = async (req, res) => {
  try {
    const { status } = req.body; // 'Disetujui' atau 'Ditolak'
    const pdf = await PDF.findById(req.params.id);
    if (!pdf) return res.status(404).json({ message: 'PDF tidak ditemukan.' });
    if (pdf.statusValidasi.ppabp !== 'Disetujui') {
      return res.status(400).json({ message: 'Belum disetujui oleh PPABP.' });
    }
    pdf.statusValidasi.bendahara = status;
    await pdf.save();
    res.json({ message: `PDF berhasil di-${status.toLowerCase()}`, pdf });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Approval PPK
exports.approvalPPK = async (req, res) => {
  try {
    const { status } = req.body; // 'Disetujui' atau 'Ditolak'
    const pdf = await PDF.findById(req.params.id);
    if (!pdf) return res.status(404).json({ message: 'PDF tidak ditemukan.' });
    if (pdf.statusValidasi.bendahara !== 'Disetujui') {
      return res.status(400).json({ message: 'Belum disetujui oleh Bendahara.' });
    }
    pdf.statusValidasi.ppk = status;
    await pdf.save();
    res.json({ message: `PDF berhasil di-${status.toLowerCase()}`, pdf });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ✅ Approval PPSPM
exports.approvalPPSPM = async (req, res) => {
  try {
    const { status } = req.body; // 'Disetujui' atau 'Ditolak'
    const pdf = await PDF.findById(req.params.id);
    if (!pdf) return res.status(404).json({ message: 'PDF tidak ditemukan.' });
    if (pdf.statusValidasi.ppk !== 'Disetujui') {
      return res.status(400).json({ message: 'Belum disetujui oleh PPK.' });
    }
    pdf.statusValidasi.ppspm = status;
    await pdf.save();
    res.json({ message: `PDF berhasil di-${status.toLowerCase()}`, pdf });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
