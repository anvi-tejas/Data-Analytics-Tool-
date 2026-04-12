/**
 * dataClean.js — Enhanced Data Cleaning Utility
 * Features:
 * - Whitespace & case normalization
 * - Data type detection & conversion
 * - Missing value strategy (mean/median/mode/custom/drop)
 * - Missing value report per column
 * - Outlier detection (Z-score method)
 * - Duplicate removal
 */

// ================================
// HELPERS
// ================================
function numMean(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

function numMedian(arr) {
  if (!arr.length) return 0;
  const sorted = [...arr].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

function numMode(arr) {
  if (!arr.length) return 0;
  const freq = {};
  arr.forEach((v) => (freq[v] = (freq[v] || 0) + 1));
  return Number(
    Object.keys(freq).reduce((a, b) => (freq[a] > freq[b] ? a : b)),
  );
}

function numStddev(arr) {
  if (!arr.length) return 0;
  const m = numMean(arr);
  return Math.sqrt(
    arr.map((x) => (x - m) ** 2).reduce((a, b) => a + b, 0) / arr.length,
  );
}

function textMode(arr) {
  if (!arr.length) return "";
  const freq = {};
  arr.forEach((v) => (freq[v] = (freq[v] || 0) + 1));
  return Object.keys(freq).reduce((a, b) => (freq[a] > freq[b] ? a : b));
}

function isEmpty(val) {
  return val === "" || val === null || val === undefined;
}

// ================================
// 1. WHITESPACE & CASE NORMALIZATION
// ================================
function normalizeWhitespace(data) {
  return data.map((row) => {
    const cleaned = {};
    Object.keys(row).forEach((key) => {
      const cleanKey = key.trim();
      const val = row[key];
      cleaned[cleanKey] = typeof val === "string" ? val.trim() : val;
    });
    return cleaned;
  });
}

// ================================
// 2. DATA TYPE DETECTION & CONVERSION
// ================================
function detectAndConvert(data) {
  if (!data.length) return { data, columnTypes: {} };

  const columns = Object.keys(data[0]);
  const columnTypes = {};

  columns.forEach((col) => {
    const nonEmptyVals = data.map((r) => r[col]).filter((v) => !isEmpty(v));

    if (nonEmptyVals.length === 0) {
      columnTypes[col] = "unknown";
      return;
    }

    // Check boolean
    const boolSet = new Set(["true", "false", "yes", "no", "1", "0"]);
    if (nonEmptyVals.every((v) => boolSet.has(String(v).toLowerCase()))) {
      columnTypes[col] = "boolean";
      return;
    }

    // Check date
    const dateRegex =
      /^\d{4}-\d{2}-\d{2}$|^\d{2}\/\d{2}\/\d{4}$|^\d{2}-\d{2}-\d{4}$/;
    if (nonEmptyVals.every((v) => dateRegex.test(String(v).trim()))) {
      columnTypes[col] = "date";
      return;
    }

    // Check numeric
    if (
      nonEmptyVals.every((v) => !isNaN(Number(v)) && String(v).trim() !== "")
    ) {
      columnTypes[col] = "numeric";
      return;
    }

    columnTypes[col] = "text";
  });

  // Convert values based on detected types
  const converted = data.map((row) => {
    const newRow = {};
    columns.forEach((col) => {
      const val = row[col];
      if (isEmpty(val)) {
        newRow[col] = val; // keep empty for missing value handler
        return;
      }
      switch (columnTypes[col]) {
        case "numeric":
          newRow[col] = Number(val);
          break;
        case "boolean":
          newRow[col] = ["true", "yes", "1"].includes(
            String(val).toLowerCase(),
          );
          break;
        default:
          newRow[col] = val;
      }
    });
    return newRow;
  });

  return { data: converted, columnTypes };
}

// ================================
// 3. MISSING VALUE REPORT
// ================================
function buildMissingReport(data) {
  if (!data.length) return {};
  const columns = Object.keys(data[0]);
  const report = {};

  columns.forEach((col) => {
    const missing = data.filter((r) => isEmpty(r[col])).length;
    report[col] = {
      missing,
      total: data.length,
      percent: Number(((missing / data.length) * 100).toFixed(1)),
    };
  });

  return report;
}

// ================================
// 4. MISSING VALUE STRATEGY
// ================================
// strategy: "mean" | "median" | "mode" | "drop" | "none"
// customValues: { colName: "custom fill value" }
function handleMissingValues(data, strategy = "mean", customValues = {}) {
  if (!data.length) return data;
  const columns = Object.keys(data[0]);

  // Pre-compute fill values per column
  const fillValues = {};
  columns.forEach((col) => {
    if (customValues[col] !== undefined) {
      fillValues[col] = customValues[col];
      return;
    }

    const nonEmpty = data.map((r) => r[col]).filter((v) => !isEmpty(v));

    const numericVals = nonEmpty
      .filter((v) => !isNaN(Number(v)) && String(v).trim() !== "")
      .map(Number);

    if (numericVals.length === nonEmpty.length && numericVals.length > 0) {
      // Numeric column
      switch (strategy) {
        case "mean":
          fillValues[col] = Number(numMean(numericVals).toFixed(4));
          break;
        case "median":
          fillValues[col] = numMedian(numericVals);
          break;
        case "mode":
          fillValues[col] = numMode(numericVals);
          break;
        default:
          fillValues[col] = null;
      }
    } else {
      // Text column — always use mode
      fillValues[col] = nonEmpty.length ? textMode(nonEmpty.map(String)) : "";
    }
  });

  if (strategy === "drop") {
    // Drop any row that has at least one empty value
    return data.filter((row) => columns.every((col) => !isEmpty(row[col])));
  }

  if (strategy === "none") {
    return data; // leave missing values as-is
  }

  // Fill missing values
  return data.map((row) => {
    const newRow = { ...row };
    columns.forEach((col) => {
      if (isEmpty(newRow[col]) && fillValues[col] !== null) {
        newRow[col] = fillValues[col];
      }
    });
    return newRow;
  });
}

// ================================
// 5. OUTLIER DETECTION (Z-score)
// ================================
function detectOutliers(data, threshold = 3) {
  if (!data.length) return { data, outlierReport: {} };

  const columns = Object.keys(data[0]);
  const outlierReport = {};

  columns.forEach((col) => {
    const numericVals = data
      .map((r) => r[col])
      .filter((v) => !isEmpty(v) && !isNaN(Number(v)))
      .map(Number);

    if (numericVals.length < 3) return; // not enough data

    const m = numMean(numericVals);
    const sd = numStddev(numericVals);
    if (sd === 0) return;

    const outlierIndices = [];
    data.forEach((row, i) => {
      const val = row[col];
      if (!isEmpty(val) && !isNaN(Number(val))) {
        const z = Math.abs((Number(val) - m) / sd);
        if (z > threshold) {
          outlierIndices.push({
            rowIndex: i,
            value: val,
            zScore: Number(z.toFixed(2)),
          });
        }
      }
    });

    if (outlierIndices.length > 0) {
      outlierReport[col] = {
        count: outlierIndices.length,
        outliers: outlierIndices.slice(0, 10),
      };
    }
  });

  return { data, outlierReport };
}

// ================================
// 6. REMOVE FULLY EMPTY ROWS & DUPLICATES
// ================================
function removeEmptyAndDuplicates(data) {
  // Remove fully empty rows
  const nonEmpty = data.filter(
    (row) => !Object.values(row).every((v) => isEmpty(v)),
  );

  // Remove duplicates by JSON fingerprint
  const seen = new Set();
  return nonEmpty.filter((row) => {
    const key = JSON.stringify(row);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

// ================================
// MAIN cleanData EXPORT
// ================================
// options: { strategy, customValues, outlierThreshold }
function cleanData(data, options = {}) {
  const {
    strategy = "mean",
    customValues = {},
    outlierThreshold = 3,
  } = options;

  // Step 1: Normalize whitespace
  let cleaned = normalizeWhitespace(data);

  // Step 2: Remove fully empty rows + duplicates
  cleaned = removeEmptyAndDuplicates(cleaned);

  // Step 3: Missing value report (before filling)
  const missingReport = buildMissingReport(cleaned);

  // Step 4: Handle missing values
  cleaned = handleMissingValues(cleaned, strategy, customValues);

  // Step 5: Detect & convert data types
  const { data: converted, columnTypes } = detectAndConvert(cleaned);
  cleaned = converted;

  // Step 6: Detect outliers
  const { outlierReport } = detectOutliers(cleaned, outlierThreshold);

  return { cleaned, missingReport, columnTypes, outlierReport };
}

module.exports = { cleanData };
