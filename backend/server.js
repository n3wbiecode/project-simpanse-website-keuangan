const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");

dotenv.config();

const app = express();

const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/user");
const pdfRoutes = require("./routes/pdf");

// ✅ CORS konfigurasi yang aman
const corsOptions = {
  origin: function (origin, callback) {
    if (!origin) return callback(null, true);
    const allowed = /^https:\/\/arsip-keuangan.*\.vercel\.app$/;
    if (allowed.test(origin)) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS: " + origin));
    }
  },
  credentials: true
};

app.use(cors(corsOptions));
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/auth", authRoutes);   // ✅ PENTING
app.use("/api/users", userRoutes);  // ✅
app.use("/api/pdf", pdfRoutes);     // ✅

app.get("/", (req, res) => {
  res.send("API Aktif");
});

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("MongoDB connection error:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server berjalan di port ${PORT}`));
