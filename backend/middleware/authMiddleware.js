const jwt = require("jsonwebtoken");

function getToken(req) {
  if (req.cookies && req.cookies.token) return req.cookies.token;
  const authHeader = req.headers.authorization || "";
  const parts = authHeader.split(" ");
  if (parts.length === 2 && parts[0] === "Bearer") return parts[1];
  return null;
}

function attachUserIfTokenValid(req, res, next) {
  const token = getToken(req);
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      city: payload.city
    };
  } catch (_err) {
    req.user = null;
  }

  return next();
}

function requireAuth(req, res, next) {
  attachUserIfTokenValid(req, res, () => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    return next();
  });
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase();
    if (!adminEmail) return res.status(500).json({ error: "Admin not configured" });
    if ((req.user.email || "").toLowerCase() !== adminEmail) {
      return res.status(403).json({ error: "Forbidden (admin only)" });
    }
    return next();
  });
}

module.exports = {
  attachUserIfTokenValid,
  requireAuth,
  requireAdmin
};

