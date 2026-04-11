const express = require("express");
const cors = require("cors");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");
const path = require("path");

const { cleanData } = require("./utils/dataClean"); // FIX: import from utility

const app = express();

// FIX: Ensure uploads/ directory exists before multer tries to use it
const UPLOADS_DIR = path.join(__dirname, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// CORS setup for React dev servers
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: "GET,POST",
    allowedHeaders: "Content-Type",
  }),
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Multer config — stores files in uploads/
const upload = multer({ dest: UPLOADS_DIR });

// ================================
// Helper: safely delete a temp file
// ================================
function deleteTempFile(filePath) {
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    console.warn("⚠️  Could not delete temp file:", filePath, err.message);
  }
}

// ================================
// 🚀 CSV UPLOAD ROUTE
// ================================
app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const results = [];
  const filePath = req.file.path;

  // FIX: No try/catch around streams — handle errors via .on("error") instead
  fs.createReadStream(filePath)
    .pipe(csv())
    .on("data", (data) => results.push(data))
    .on("end", () => {
      deleteTempFile(filePath); // FIX: always clean up

      // FIX: Handle empty CSV gracefully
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
      // FIX: clean up temp file even on parse error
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
