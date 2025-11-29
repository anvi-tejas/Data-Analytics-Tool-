const express = require("express");
const cors = require("cors");
const multer = require("multer");
const csv = require("csv-parser");
const fs = require("fs");

const app = express();

// CORS setup for React (localhost:3000)
app.use(cors({
  origin: ["http://localhost:3000", "http://localhost:5173"],
  methods: "GET,POST",
  allowedHeaders: "Content-Type"
}));

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Multer config
const upload = multer({ dest: "uploads/" });

// Clean data utility
function cleanData(data) {
  let cleaned = data.filter(row =>
    Object.values(row).some(value => value !== "" && value !== null && value !== undefined)
  );

  let unique = [];
  let jsonStrings = new Set();

  cleaned.forEach(item => {
    let str = JSON.stringify(item);
    if (!jsonStrings.has(str)) {
      jsonStrings.add(str);
      unique.push(item);
    }
  });

  return unique;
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

  try {
    fs.createReadStream(filePath)
      .pipe(csv())
      .on("data", data => results.push(data))
      .on("end", () => {
        fs.unlinkSync(filePath);

        const cleanedData = cleanData(results);

        const summary = {
          rows: cleanedData.length,
          columns: cleanedData[0] ? Object.keys(cleanedData[0]).length : 0,
          sample: cleanedData.slice(0, 10)
        };

        res.json({ cleanedData, summary });
      })
      .on("error", err => {
        console.error("CSV parsing error:", err);
        res.status(500).json({ error: "Failed to parse CSV" });
      });

  } catch (err) {
    console.error("File processing failed:", err);
    res.status(500).json({ error: "Server error" });
  }
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`✅ Backend running on http://localhost:${PORT}`);
});
