const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "data");
const DOC_FILES_DIR = path.join(DATA_DIR, "docs");
const JWT_SECRET = process.env.JWT_SECRET || "replace-this-secret-in-production";
const JWT_EXPIRES_IN = "1d";
const NOTIFICATION_RETENTION_DAYS = 30;

module.exports = {
  DATA_DIR,
  DOC_FILES_DIR,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  NOTIFICATION_RETENTION_DAYS
};
