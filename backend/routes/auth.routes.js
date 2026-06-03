const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const db = require("../db");
const { isNonEmptyString, isEmail } = require("../middleware/validate");
const { attachUserIfTokenValid, requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

function setAuthCookie(res, token) {
  // Note: for production, set `secure: true` when using HTTPS.
  res.cookie("token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
}

router.post("/signup", async (req, res) => {
  try {
    const { name, email, password, city } = req.body || {};

    if (!isNonEmptyString(name)) return res.status(400).json({ error: "Name is required" });
    if (!isEmail(email)) return res.status(400).json({ error: "Valid email is required" });
    if (!isNonEmptyString(city)) return res.status(400).json({ error: "City is required" });
    if (!isNonEmptyString(password) || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const existing = await db.query("SELECT id FROM users WHERE email = ?", [email.trim()]);
    if (existing.length > 0) return res.status(409).json({ error: "Email already in use" });

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await db.execute(
      "INSERT INTO users (name, email, password, city) VALUES (?, ?, ?, ?)",
      [name.trim(), email.trim().toLowerCase(), passwordHash, city.trim()]
    );

    return res.status(201).json({ message: "Signup successful", userId: result.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Signup failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!isEmail(email)) return res.status(400).json({ error: "Valid email is required" });
    if (!isNonEmptyString(password)) return res.status(400).json({ error: "Password is required" });

    const users = await db.query("SELECT * FROM users WHERE email = ?", [email.trim().toLowerCase()]);
    if (users.length === 0) return res.status(401).json({ error: "Invalid email or password" });

    const user = users[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: "Invalid email or password" });

    const token = jwt.sign(
      {
        sub: user.id,
        email: user.email,
        name: user.name,
        city: user.city
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    setAuthCookie(res, token);
    return res.json({
      message: "Login successful",
      user: { id: user.id, name: user.name, email: user.email, city: user.city }
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "Login failed" });
  }
});

router.post("/logout", (_req, res) => {
  res.clearCookie("token");
  return res.json({ message: "Logged out" });
});

router.get("/me", requireAuth, (req, res) => {
  // attachUserIfTokenValid is already used by requireAuth.
  const { id, name, email, city } = req.user;
  const isAdmin =
    (process.env.ADMIN_EMAIL || "").toLowerCase() === (email || "").toLowerCase();
  return res.json({ user: { id, name, email, city, isAdmin } });
});

// If you want to use /me on the public UI, you can swap requireAuth -> attachUserIfTokenValid.
router.use(attachUserIfTokenValid);

module.exports = router;

