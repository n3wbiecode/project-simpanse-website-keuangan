const express = require("express");
const multer = require("multer");
const GridFsStorage = require("multer-gridfs-storage");
const { auth, isPPABPOnly } = require("../middleware/auth");
const pdfController = require("../controllers/pdfController");
const { setNativeDb } = require("../utils/db");
const router = express.Router();
require("dotenv").config();

const mongoURI = process.env.MONGO_URI;

// Konfigurasi GridFS storage
const storage = new GridFsStorage({
  url: mongoURI,
  file: (req, file) => ({
    filename: file.originalname,
    bucketName: "pdfs"
  })
});

storage.on('connection', (db) => {
  let nativeDb;
  if (db.client && typeof db.client.db === "function") {
    nativeDb = db.client.db('test');
  } else if (typeof db.db === "function") {
    nativeDb = db.db('test');
  } else {
    nativeDb = db;
  }
  setNativeDb(nativeDb);
  console.log("nativeDb set:", !!nativeDb, typeof nativeDb.collection);
  console.log("db keys:", Object.keys(nativeDb));
});

const upload = multer({ storage });

// ✅ Endpoint Upload PDF
router.post("/upload", auth, upload.single("file"), pdfController.uploadPDF);

// ✅ Ambil semua PDF (khusus PPABP)
router.get("/", auth, isPPABPOnly, pdfController.getAllPDFs);

// ✅ Ambil PDF user saat ini
router.get("/user", auth, pdfController.getUserPDFs);

// ✅ Hapus file dan metadata PDF (PPABP)
router.delete("/:id", auth, isPPABPOnly, pdfController.deletePDF);

// ✅ Download file dari GridFS
router.get("/files/:filename", pdfController.downloadPDF);

// ✅ Ambil user untuk dropdown upload (PPABP)
router.get("/users", auth, isPPABPOnly, pdfController.getRegisteredUsers);

// Update PDF (PUT) - hanya PPABP yang bisa update
router.put("/:id", auth, isPPABPOnly, upload.single('file'), pdfController.updatePDF);

module.exports = router;