const express = require("express");

const db = require("../db");
const { requireAdmin } = require("../middleware/authMiddleware");
const { isNonEmptyString, parsePositiveInt, parseIntInRange } = require("../middleware/validate");

const router = express.Router();

router.use(requireAdmin);

const EXAM_KEYS = ["JEE_MAIN", "NEET", "GATE", "CAT"];

// Exams CRUD
router.get("/exams", async (_req, res) => {
  try {
    const rows = await db.query("SELECT id, name, year, shift FROM exams ORDER BY year DESC, name ASC");
    return res.json({ exams: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to load exams" });
  }
});

router.post("/exams", async (req, res) => {
  try {
    const { name, year, shift } = req.body || {};
    if (!isNonEmptyString(name)) return res.status(400).json({ error: "Exam name is required" });

    const yearInt = parseIntInRange(year, 1980, 2100);
    if (!yearInt) return res.status(400).json({ error: "Year must be valid" });

    const shiftInt = parseIntInRange(shift, 1, 3);
    if (!shiftInt) return res.status(400).json({ error: "Shift must be 1 or 2" });

    const result = await db.execute(
      "INSERT INTO exams (name, year, shift) VALUES (?, ?, ?)",
      [name.trim(), yearInt, shiftInt]
    );
    return res.status(201).json({ message: "Exam added", examId: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to add exam" });
  }
});

router.put("/exams/:id", async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid exam id" });

    const { name, year, shift } = req.body || {};
    if (!isNonEmptyString(name)) return res.status(400).json({ error: "Exam name is required" });

    const yearInt = parseIntInRange(year, 1980, 2100);
    if (!yearInt) return res.status(400).json({ error: "Year must be valid" });

    const shiftInt = parseIntInRange(shift, 1, 3);
    if (!shiftInt) return res.status(400).json({ error: "Shift must be 1 or 2" });

    const result = await db.execute(
      "UPDATE exams SET name = ?, year = ?, shift = ? WHERE id = ?",
      [name.trim(), yearInt, shiftInt, id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "Exam not found" });
    return res.json({ message: "Exam updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update exam" });
  }
});

router.delete("/exams/:id", async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid exam id" });

    const result = await db.execute("DELETE FROM exams WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "Exam not found" });
    return res.json({ message: "Exam deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete exam" });
  }
});

// Colleges CRUD (cutoff data lives here)
router.get("/colleges", async (_req, res) => {
  try {
    const rows = await db.query(
      "SELECT id, exam_key, gate_branch, name, branch, cutoff_rank, city FROM colleges ORDER BY exam_key ASC, cutoff_rank ASC, name ASC"
    );
    return res.json({ colleges: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to load colleges" });
  }
});

router.post("/colleges", async (req, res) => {
  try {
    const { examKey: examKeyRaw, gateBranch, name, branch, cutoffRank, city } = req.body || {};
    const examKey = String(examKeyRaw || "").trim().toUpperCase();
    if (!EXAM_KEYS.includes(examKey)) {
      return res.status(400).json({ error: "Invalid exam key (use JEE_MAIN, NEET, GATE, CAT)" });
    }

    if (!isNonEmptyString(name)) return res.status(400).json({ error: "College name is required" });
    if (!isNonEmptyString(branch)) return res.status(400).json({ error: "Branch is required" });
    if (!isNonEmptyString(city)) return res.status(400).json({ error: "City is required" });

    const cutoffInt = parsePositiveInt(cutoffRank);
    if (!cutoffInt) return res.status(400).json({ error: "Cutoff rank must be valid" });

    let gate = null;
    if (examKey === "GATE" && isNonEmptyString(gateBranch)) gate = String(gateBranch).trim();

    const result = await db.execute(
      "INSERT INTO colleges (exam_key, gate_branch, name, branch, cutoff_rank, city) VALUES (?, ?, ?, ?, ?, ?)",
      [examKey, gate, name.trim(), branch.trim(), cutoffInt, city.trim()]
    );

    return res.status(201).json({ message: "College added", collegeId: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to add college" });
  }
});

router.put("/colleges/:id", async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid college id" });

    const { examKey: examKeyRaw, gateBranch, name, branch, cutoffRank, city } = req.body || {};
    const examKey = String(examKeyRaw || "").trim().toUpperCase();
    if (!EXAM_KEYS.includes(examKey)) {
      return res.status(400).json({ error: "Invalid exam key (use JEE_MAIN, NEET, GATE, CAT)" });
    }

    if (!isNonEmptyString(name)) return res.status(400).json({ error: "College name is required" });
    if (!isNonEmptyString(branch)) return res.status(400).json({ error: "Branch is required" });
    if (!isNonEmptyString(city)) return res.status(400).json({ error: "City is required" });

    const cutoffInt = parsePositiveInt(cutoffRank);
    if (!cutoffInt) return res.status(400).json({ error: "Cutoff rank must be valid" });

    let gate = null;
    if (examKey === "GATE" && isNonEmptyString(gateBranch)) gate = String(gateBranch).trim();

    const result = await db.execute(
      "UPDATE colleges SET exam_key = ?, gate_branch = ?, name = ?, branch = ?, cutoff_rank = ?, city = ? WHERE id = ?",
      [examKey, gate, name.trim(), branch.trim(), cutoffInt, city.trim(), id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ error: "College not found" });
    return res.json({ message: "College updated" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to update college" });
  }
});

router.delete("/colleges/:id", async (req, res) => {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) return res.status(400).json({ error: "Invalid college id" });

    const result = await db.execute("DELETE FROM colleges WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: "College not found" });
    return res.json({ message: "College deleted" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to delete college" });
  }
});

module.exports = router;

