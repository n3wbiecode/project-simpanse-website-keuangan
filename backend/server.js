const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

// ✅ Inisialisasi app sebelum digunakan
const app = express();

// ✅ Konfigurasi CORS
const cors = require("cors");

// Atur allowed origin seperti ini
const allowedOriginRegex = /^https:\/\/arsip-keuangan.*\.vercel\.app$/;

const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOriginRegex.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS: " + origin));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

app.use(cors(corsOptions));       // Pasang cors sebelum route
app.options("*", cors(corsOptions)); // Pastikan OPTIONS request di-handle

// ✅ Middleware
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Root endpoint
app.get("/", (req, res) => {
  res.send("Server API aktif. Silakan akses endpoint melalui /api/*");
});

// ✅ Koneksi MongoDB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error", err));

// ✅ Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/user"));
app.use("/api/pdf", require("./routes/pdf"));

// ✅ Jalankan server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
