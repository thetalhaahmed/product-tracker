const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const requireAuth = require("../middleware/requireAuth");
const requireRole = require("../middleware/requireRole");
const userRepository = require("../repositories/userRepository");
const { JWT_EXPIRES_IN, JWT_SECRET } = require("../constants");
const { nowIso } = require("../utils/time");
const { VALID_ROLES, isNonEmptyString } = require("../utils/validators");

const router = express.Router();

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!isNonEmptyString(email) || !isNonEmptyString(password)) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  const user = userRepository.findUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials." });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: "Invalid credentials." });
  }

  const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN
  });
  return res.json({
    token,
    user: { id: user.id, email: user.email, role: user.role }
  });
});

router.post("/users", requireAuth, requireRole(["admin"]), async (req, res) => {
  const { email, password, role } = req.body;
  if (!isNonEmptyString(email) || !isNonEmptyString(password) || !VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: "Invalid payload." });
  }
  if (userRepository.findUserByEmail(email)) {
    return res.status(409).json({ error: "Email already exists." });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = userRepository.createUser({
    id: uuidv4(),
    email: email.toLowerCase(),
    passwordHash,
    role,
    createdAt: nowIso()
  });
  return res.status(201).json({
    id: newUser.id,
    email: newUser.email,
    role: newUser.role,
    createdAt: newUser.createdAt
  });
});

router.get("/users", requireAuth, requireRole(["admin"]), (req, res) => {
  const users = userRepository.listUsers().map((item) => ({
    id: item.id,
    email: item.email,
    role: item.role,
    createdAt: item.createdAt
  }));
  return res.json(users);
});

router.put("/users/:id/role", requireAuth, requireRole(["admin"]), (req, res) => {
  const { role } = req.body;
  if (!VALID_ROLES.includes(role)) {
    return res.status(400).json({ error: "Invalid role." });
  }
  const updated = userRepository.updateUserRole(req.params.id, role);
  if (!updated) {
    return res.status(404).json({ error: "User not found." });
  }
  return res.json({
    id: updated.id,
    email: updated.email,
    role: updated.role,
    createdAt: updated.createdAt
  });
});

module.exports = router;
