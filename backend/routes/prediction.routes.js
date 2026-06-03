const express = require("express");

const db = require("../db");
const { requireAuth } = require("../middleware/authMiddleware");
const { isNonEmptyString, parseIntInRange } = require("../middleware/validate");

const router = express.Router();

const GATE_MARKS_MAX = 100;
const GATE_QUALIFYING_MARKS = 30;
const CAT_MARKS_MAX = 100;

function calculatePredictedRankUg(marks) {
  const predicted = Math.round(1000000 / (marks + 1));
  return Math.max(1, predicted);
}

/**
 * GATE: normalized score out of 100; qualifying cutoff (example year) = 30.
 * Rank improves as marks rise above the cutoff.
 */
function calculatePredictedRankGate(marks) {
  const excess = marks - GATE_QUALIFYING_MARKS;
  const predicted = Math.round(22000 / (excess + 0.5));
  return Math.max(1, predicted);
}

/**
 * CAT: treat input as 0–100 scaled score; higher marks => better (lower) rank.
 */
function calculatePredictedRankCat(marks) {
  const predicted = Math.round(45000 / (marks + 1.25));
  return Math.max(1, predicted);
}

router.post("/predict", requireAuth, async (req, res) => {
  try {
    const { firstName, examSection, examName, branch, year, shift, marks } = req.body || {};

    if (!isNonEmptyString(firstName)) return res.status(400).json({ error: "First Name is required" });
    if (!isNonEmptyString(examSection)) return res.status(400).json({ error: "Test Section is required" });

    const section = String(examSection).trim().toLowerCase();
    const allowedSections = ["ug", "pg", "management"];
    if (!allowedSections.includes(section)) {
      return res.status(400).json({ error: "Invalid Test Section" });
    }

    let normalizedExamName = isNonEmptyString(examName) ? String(examName).trim() : "";
    const gateBranch = isNonEmptyString(branch) ? String(branch).trim() : "";

    if (section === "ug") {
      if (!normalizedExamName) return res.status(400).json({ error: "Exam Name is required" });
    } else if (section === "pg") {
      if (!gateBranch) return res.status(400).json({ error: "GATE branch is required" });
      normalizedExamName = "GATE";
    } else if (section === "management") {
      normalizedExamName = "CAT";
    }

    const yearInt = parseIntInRange(year, 1980, 2100);
    if (!yearInt) return res.status(400).json({ error: "Year must be a valid number" });

    const shiftInt = parseIntInRange(shift, 1, 3);
    if (!shiftInt) return res.status(400).json({ error: "Shift must be 1 or 2" });

    const marksNum = Number(marks);
    if (!Number.isFinite(marksNum)) return res.status(400).json({ error: "Marks must be a valid number" });
    const marksRounded = Math.round(marksNum * 100) / 100;

    let predictedRank;
    let marksForDb;

    if (section === "pg") {
      if (marksRounded < GATE_QUALIFYING_MARKS || marksRounded > GATE_MARKS_MAX) {
        return res.status(400).json({
          error: `GATE score is out of 100. Enter marks between ${GATE_QUALIFYING_MARKS} and ${GATE_MARKS_MAX} (qualifying cutoff this year: ${GATE_QUALIFYING_MARKS}).`
        });
      }
      marksForDb = Math.round(marksRounded);
      predictedRank = calculatePredictedRankGate(marksForDb);
    } else if (section === "management") {
      if (marksRounded < 0 || marksRounded > CAT_MARKS_MAX) {
        return res.status(400).json({
          error: `CAT score must be between 0 and ${CAT_MARKS_MAX} (out of 100).`
        });
      }
      marksForDb = Math.round(marksRounded);
      predictedRank = calculatePredictedRankCat(marksForDb);
    } else {
      let marksMax = 200000;
      if (normalizedExamName === "JEE Main") marksMax = 300;
      else if (normalizedExamName === "NEET") marksMax = 720;

      const marksUg = Math.round(marksNum);
      if (marksUg < 0 || marksUg > marksMax) {
        return res.status(400).json({
          error: `Marks must be between 0 and ${marksMax} for ${normalizedExamName}.`
        });
      }
      marksForDb = marksUg;
      predictedRank = calculatePredictedRankUg(marksForDb);
    }

    // Save every prediction for logged-in users.
    await db.execute(
      "INSERT INTO results (user_id, marks, predicted_rank) VALUES (?, ?, ?)",
      [req.user.id, marksForDb, predictedRank]
    );

    return res.json({
      predictedRank,
      examSection: section,
      examName: normalizedExamName,
      branch: section === "pg" ? gateBranch : null,
      marksScale:
        section === "pg"
          ? { max: GATE_MARKS_MAX, qualifyingCutoff: GATE_QUALIFYING_MARKS }
          : section === "management"
            ? { max: CAT_MARKS_MAX }
            : null
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Prediction failed" });
  }
});

module.exports = router;

