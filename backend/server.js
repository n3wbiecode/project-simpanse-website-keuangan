const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// Import routes
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const pdfRoutes = require("./routes/pdf");
const anggaranRoutes = require("./routes/anggaran");

// Import setNativeDb untuk menyimpan koneksi native GridFS
const { setNativeDb } = require("./utils/db");

const allowedOrigins = [
  "https://website-keuangan-drab.vercel.app",
  "https://website-keuangan-n3wbiecodes-projects.vercel.app",
  "https://arsip-keuangan.vercel.app",
  "http://127.0.0.1:5500",
  "http://localhost:5500",
  "http://127.0.0.1:3000",
  "http://localhost:3000"
];

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS: " + origin), false);
    }
  },
  credentials: true
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Tambahkan logging untuk setiap route
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Routes
app.use("/api/auth", authRoutes);   // ✅ login, register, dll
app.use("/api/users", userRoutes);  // ✅ kelola user
app.use("/api/pdf", pdfRoutes);     // ✅ upload, list, hapus, download PDF
app.use("/api/anggaran", anggaranRoutes); // ✅ pengajuan & validasi anggaran

// Default route
app.get("/", (req, res) => {
  res.send("API Aktif");
});

// Koneksi MongoDB + simpan nativeDb
mongoose.set('strictQuery', true);
mongoose.connect(process.env.MONGO_URI, { useUnifiedTopology: true })
  .then((mongooseInstance) => {
    const native = mongooseInstance.connection.db;
    console.log("MongoDB connected");
    app.listen(5000, () => console.log("Server running on port 5000"));
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
  });

// Global error handler
app.use((err, req, res, next) => {
  console.error('GLOBAL ERROR HANDLER:', err);
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});
