const bcrypt = require("bcryptjs");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { DATA_DIR, DOC_FILES_DIR } = require("./constants");
const { ensureDir, ensureJsonFile, readJson, writeJson } = require("./utils/storage");
const { nowIso } = require("./utils/time");

function bootstrapDataFiles() {
  ensureDir(DATA_DIR);
  ensureDir(DOC_FILES_DIR);
  ensureJsonFile(path.join(DATA_DIR, "users.json"), []);
  ensureJsonFile(path.join(DATA_DIR, "products.json"), []);
  ensureJsonFile(path.join(DATA_DIR, "features.json"), []);
  ensureJsonFile(path.join(DATA_DIR, "docs.json"), []);
  ensureJsonFile(path.join(DATA_DIR, "notifications.json"), []);
}

function bootstrapAdminUser() {
  const usersPath = path.join(DATA_DIR, "users.json");
  const users = readJson(usersPath, []);
  if (users.length > 0) {
    return;
  }
  users.push({
    id: uuidv4(),
    email: "admin@example.com",
    passwordHash: bcrypt.hashSync("admin123", 10),
    role: "admin",
    createdAt: nowIso()
  });
  writeJson(usersPath, users);
}

function bootstrap() {
  bootstrapDataFiles();
  bootstrapAdminUser();
}

module.exports = bootstrap;
