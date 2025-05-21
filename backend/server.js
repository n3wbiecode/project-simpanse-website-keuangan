const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

// ✅ Gunakan REGEX agar semua subdomain vercel.app bisa lolos
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true); // Allow postman or curl
    const allowed = /^https:\/\/arsip-keuangan.*\.vercel\.app$/;
    if (allowed.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS: " + origin));
    }
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
};

// ✅ PASANG CORS DULU SEBELUM ROUTES
app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); // Handle preflight requests

// Middleware lainnya
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/users", require("./routes/user"));
app.use("/api/pdf", require("./routes/pdf"));

// Root test
app.get("/", (req, res) => {
  res.send("API aktif");
});

// Koneksi DB dan jalankan server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB error", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
