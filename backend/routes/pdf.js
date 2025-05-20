const express = require("express");
const multer = require("multer");
const path = require("path");
const { auth, isAdmin } = require("../middleware/auth");
const PDF = require("../models/pdf");
const router = express.Router();


const storage = multer.diskStorage({
    destination: "./uploads",
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});
const upload = multer({ storage });

router.post("/upload", auth, upload.single("file"), async (req, res) => {
  try {
    const { userId, bulan } = req.body;
    const file = req.file?.filename;
    if (!file || !bulan || !userId) {
      return res.status(400).json({ message: "Data tidak lengkap" });
    }

    const newPDF = new PDF({ user: userId, file, bulan });
    await newPDF.save();
    res.json({ message: "Upload berhasil", pdf: newPDF });
  } catch (err) {
    res.status(500).json({ message: "Gagal upload", error: err.message });
  }
});


router.get("/", auth, isAdmin, async (req, res) => {
    const data = await PDF.find().populate("user", "nama");
    res.json(data);
});

router.get("/user", auth, async (req, res) => {
  const userId = req.user.id;
  const bulan = req.query.bulan;
  const filter = { user: userId };
  if (bulan) filter.bulan = bulan;
  const data = await PDF.find(filter).populate("user");
  res.json(data);
});


router.delete("/:id", auth, isAdmin, async (req, res) => {
    await PDF.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
});

router.get("/files/:filename", (req, res) => {
    res.sendFile(path.join(__dirname, "../uploads", req.params.filename));
});

module.exports = router;
