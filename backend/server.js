require("dotenv").config();
const express = require("express");
const cors = require("cors");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");

const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const { protect } = require("./middleware/authMiddleware");
const { cleanData } = require("./utils/dataClean");

// Connect to MongoDB
connectDB();

const app = express();

// CORS
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: "GET,POST",
    allowedHeaders: "Content-Type,Authorization",
  }),
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Ensure uploads/ directory exists
const UPLOADS_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const upload = multer({ dest: UPLOADS_DIR });

// ================================
// Auth Routes (public)
// ================================
app.use("/api/auth", authRoutes);

// ================================
// Helper: safely delete temp file
// ================================
function deleteTempFile(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    console.warn("⚠️  Could not delete temp file:", filePath, err.message);
  }
}

// ================================
// POST /upload  (protected)
// ================================
app.post("/upload", protect, upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const results = [];
  const filePath = req.file.path;

  fs.createReadStream(filePath)
    .pipe(csv())
    .on("data", (data) => results.push(data))
    .on("end", () => {
      deleteTempFile(filePath);

      if (results.length === 0) {
        return res
          .status(422)
          .json({ error: "CSV file is empty or has no valid rows" });
      }

      const cleanedData = cleanData(results);

      if (cleanedData.length === 0) {
        return res
          .status(422)
          .json({ error: "No data remaining after cleaning" });
      }

      const summary = {
        originalRows: results.length,
        rows: cleanedData.length,
        removedRows: results.length - cleanedData.length,
        columns: Object.keys(cleanedData[0]).length,
        columnNames: Object.keys(cleanedData[0]),
        sample: cleanedData.slice(0, 10),
      };

      res.json({ cleanedData, summary });
    })
    .on("error", (err) => {
      deleteTempFile(filePath);
      console.error("❌ CSV parsing error:", err);
      res.status(500).json({ error: "Failed to parse CSV file" });
    });
});

// ================================
// Start server
// ================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
