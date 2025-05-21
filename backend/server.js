const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Menyajikan file statis dari folder 'uploads'
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Menyajikan file statis dari folder 'public'
app.use(express.static(path.join(__dirname, "public")));

// Koneksi ke MongoDB
mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch((err) => console.error("MongoDB connection error:", err));

// Rute API
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/user"));
app.use("/api/pdf", require("./routes/pdf"));

// Rute untuk root path
app.get("/", (req, res) => {
  res.send("Server API aktif. Silakan akses endpoint melalui /api/*");
});

// Menangani rute yang tidak dikenali
app.use((req, res) => {
  res.status(404).send("Halaman tidak ditemukan");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server berjalan pada port ${PORT}`));
