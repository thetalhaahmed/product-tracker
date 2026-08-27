const jwt = require("jsonwebtoken");
const { JWT_SECRET } = require("../constants");
const userRepository = require("../repositories/userRepository");

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ error: "Missing bearer token." });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = userRepository.findUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: "Invalid token user." });
    }
    req.user = { id: user.id, email: user.email, role: user.role };
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
}

module.exports = requireAuth;
