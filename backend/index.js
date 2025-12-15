const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');

const app = express();
app.use(cors());
app.use(express.json());

// Initialize Dataset
let cropData = [];
try {
  const dataPath = path.join(__dirname, 'data', 'crop_dataset.json');
  const rawData = fs.readFileSync(dataPath);
  cropData = JSON.parse(rawData);
  console.log(`Loaded ${cropData.length} crops from dataset.`);
} catch (err) {
  console.error("Error loading dataset:", err.message);
}

// ------------------------------------------
// API ENDPOINTS
// ------------------------------------------

// 1. RECOMMENDATION ENGINE
app.post('/api/recommendate', (req, res) => {
  console.log("Received Soil Data:", req.body);
  const { ph, nitrogen, phosphorus, moisture, soilType } = req.body;

  if (!soilType) {
    return res.status(400).json({ error: "Soil Type is required" });
  }

  // Normalize Inputs
  const userSoil = soilType.toLowerCase();
  const userPh = parseFloat(ph) || 7.0;
  const userN = parseFloat(nitrogen) || 0;
  const userP = parseFloat(phosphorus) || 0;

  // LOGIC: Filter by Soil Type first (Exact or Partial Match)
  // E.g. "loamy" matches "loamy", "clay loam"
  let possibleCrops = cropData.filter(c => {
    // If dataset soil_type is 'any' or matches user input
    if (c.soil_type === 'any') return true;
    return userSoil.includes(c.soil_type) || c.soil_type.includes(userSoil);
  });

  // If no soil match, fall back to all crops but penalize score
  if (possibleCrops.length === 0) {
    possibleCrops = [...cropData];
  }

  // SCORING ALGORITHM
  // Score = 100 - (Difference in pH * 10) - (Difference in N * 0.1) - (Difference in P * 0.1)
  const results = possibleCrops.map(crop => {
    let score = 100;

    // pH Score
    const avgPh = (crop.ph_min + crop.ph_max) / 2;
    const phDiff = Math.abs(userPh - avgPh);
    if (userPh < crop.ph_min || userPh > crop.ph_max) score -= (phDiff * 20); // Heavy penalty for pH mismatch
    else score -= (phDiff * 5); // Light penalty if in range but not perfect

    // N Score
    const avgN = (crop.n_min + crop.n_max) / 2;
    const nDiff = Math.abs(userN - avgN);
    // If N is needed (user has 50, crop needs 100), it's okay (add fertilizer).
    // If N is too high (user 200, crop needs 50), might be bad.
    score -= (nDiff * 0.05);

    // P Score
    const avgP = (crop.p_min + crop.p_max) / 2;
    const pDiff = Math.abs(userP - avgP);
    score -= (pDiff * 0.05);

    // Soil Type Bonus for exact match
    if (userSoil === crop.soil_type) score += 10;

    return { ...crop, matching_score: score };
  });

  // Sort by Best Score
  results.sort((a, b) => b.matching_score - a.matching_score);

  const bestMatch = results[0];
  const topCrops = results.slice(0, 3).map(c => c.crop);

  console.log(`Recommended: ${bestMatch?.crop} (Score: ${bestMatch?.matching_score?.toFixed(1)})`);

  res.json({
    crop: bestMatch ? bestMatch.crop : "Unknown",
    confidence: bestMatch ? `${Math.min(99, Math.max(50, Math.round(bestMatch.matching_score)))}%` : "0%",
    details: bestMatch ? `Ideal for ${bestMatch.soil_type} soil. pH Range: ${bestMatch.ph_min}-${bestMatch.ph_max}.` : "No matching crop found.",
    advice: bestMatch ? bestMatch.advice : "Please adjust your soil parameters.",
    top_crops: topCrops,
    expected_yield: bestMatch?.yield_per_ha || 0
  });
});

// 2. GET DATASET (For debugging or user view)
app.get('/api/dataset', (req, res) => {
  res.json(cropData);
});

// Start Server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`FARM AI Backend running on port ${PORT}`);
});