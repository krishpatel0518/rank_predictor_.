const express = require("express");

const db = require("../db");
const { parsePositiveInt, isNonEmptyString } = require("../middleware/validate");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

const EXAM_KEYS = ["JEE_MAIN", "NEET", "GATE", "CAT"];

router.post("/", requireAuth, async (req, res) => {
  try {
    const { predictedRank, examKey: examKeyRaw, gateBranch } = req.body || {};
    const rankInt = parsePositiveInt(predictedRank);
    if (!rankInt) return res.status(400).json({ error: "Predicted Rank must be a positive number" });

    const examKey = String(examKeyRaw || "").trim().toUpperCase();
    if (!EXAM_KEYS.includes(examKey)) {
      return res.status(400).json({ error: "Select a valid exam (JEE_MAIN, NEET, GATE, CAT)" });
    }

    let sql = `SELECT id, name, branch, cutoff_rank, city, exam_key, gate_branch
       FROM colleges
       WHERE exam_key = ? AND cutoff_rank >= ?`;
    const params = [examKey, rankInt];

    if (examKey === "GATE" && isNonEmptyString(gateBranch)) {
      sql += ` AND (gate_branch IS NULL OR gate_branch = ?)`;
      params.push(String(gateBranch).trim());
    }

    sql += ` ORDER BY cutoff_rank ASC`;

    const rows = await db.query(sql, params);

    return res.json({
      examKey,
      recommendedColleges: rows.map((r) => ({
        collegeName: r.name,
        branch: r.branch,
        cutoffRank: r.cutoff_rank,
        city: r.city,
        gateBranch: r.gate_branch
      }))
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Recommendation failed" });
  }
});

module.exports = router;

