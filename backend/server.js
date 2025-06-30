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
const pengajuanRoutes = require("./routes/pengajuan");

// Import setNativeDb untuk menyimpan koneksi native GridFS
const { setNativeDb } = require("./utils/db");

const allowedOrigins = [
  "https://website-keuangan-drab.vercel.app",
  "https://website-keuangan-n3wbiecodes-projects.vercel.app",
  "https://arsip-keuangan.vercel.app",
  "https://sistem-pengembangan-web-keuangan.vercel.app",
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
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Tambahkan logging untuk setiap route
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Routes
app.use("/api/auth", authRoutes);   // ✅ login, register, dll
app.use("/api/user", userRoutes);   // ✅ kelola user
app.use("/api/pdf", pdfRoutes);     // ✅ upload, list, hapus, download PDF
app.use("/api/pengajuan", pengajuanRoutes); // ✅ pengajuan atas nama user & validasi

// Default route
app.get("/", (req, res) => {
  res.send("API Aktif");
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: "OK", 
    timestamp: new Date().toISOString(),
    env: {
      hasMongoUri: !!process.env.MONGO_URI,
      hasJwtSecret: !!process.env.JWT_SECRET,
      nodeEnv: process.env.NODE_ENV || 'development'
    }
  });
});

// Koneksi MongoDB + simpan nativeDb
mongoose.set('strictQuery', true);

// Check if environment variables are available
const mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET;

if (!mongoUri) {
  console.error("❌ MONGO_URI environment variable is not set!");
  console.error("Please set MONGO_URI in your environment variables.");
  process.exit(1);
}

if (!jwtSecret) {
  console.error("❌ JWT_SECRET environment variable is not set!");
  console.error("Please set JWT_SECRET in your environment variables.");
  process.exit(1);
}

mongoose.connect(mongoUri, { 
  useUnifiedTopology: true,
  useNewUrlParser: true,
  serverSelectionTimeoutMS: 5000,
  socketTimeoutMS: 45000,
})
.then((mongooseInstance) => {
  const native = mongooseInstance.connection.db;
  setNativeDb(native);
  console.log("✅ MongoDB connected successfully");
  
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`🚀 Server running on port ${port}`);
    console.log(`📊 Health check: http://localhost:${port}/health`);
  });
})
.catch(err => {
  console.error("❌ MongoDB connection error:", err);
  process.exit(1);
});

// Global error handler
app.use((err, req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.header("Access-Control-Allow-Credentials", "true");
  console.error('🔥 GLOBAL ERROR HANDLER:', err);
  // Don't expose internal errors in production
  const errorMessage = process.env.NODE_ENV === 'production' 
    ? 'Internal Server Error' 
    : err.message;
  res.status(500).json({ 
    message: errorMessage,
    timestamp: new Date().toISOString(),
    path: req.originalUrl
  });
});

// Handle 404 errors
app.use((req, res) => {
  res.status(404).json({ 
    message: 'Route not found',
    path: req.originalUrl,
    timestamp: new Date().toISOString()
  });
});
