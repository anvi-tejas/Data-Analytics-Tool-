/**
 * cleanData.js — Data cleaning utility
 * Only exports cleanData(). No Express server here.
 */

/**
 * Removes fully-empty rows and duplicate rows from parsed CSV data.
 * A row is considered empty only if ALL its values are empty/null/undefined.
 * @param {Object[]} data - Array of row objects from csv-parser
 * @returns {Object[]} Cleaned, deduplicated array
 */
function cleanData(data) {
  // FIX: Use .every() instead of .some() so only fully-empty rows are removed
  // (Previously .some() kept rows with even a single non-empty value — too loose;
  //  .every() removes rows where ALL values are empty)
  const cleaned = data.filter(
    (row) =>
      !Object.values(row).every(
        (value) => value === "" || value === null || value === undefined,
      ),
  );

  // Deduplicate by JSON fingerprint
  const seen = new Set();
  const unique = [];

  for (const item of cleaned) {
    const str = JSON.stringify(item);
    if (!seen.has(str)) {
      seen.add(str);
      unique.push(item);
    }
  }

  return unique;
}

module.exports = { cleanData };
