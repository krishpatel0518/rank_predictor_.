const express = require("express");
const db = require("../db");

const router = express.Router();

router.get("/names", async (_req, res) => {
  try {
    const rows = await db.query("SELECT DISTINCT name FROM exams ORDER BY name ASC");
    return res.json({ exams: rows.map((r) => r.name) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Failed to load exams" });
  }
});

module.exports = router;

