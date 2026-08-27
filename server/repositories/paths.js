const path = require("path");
const { DATA_DIR } = require("../constants");

module.exports = {
  usersPath: path.join(DATA_DIR, "users.json"),
  productsPath: path.join(DATA_DIR, "products.json"),
  featuresPath: path.join(DATA_DIR, "features.json"),
  docsPath: path.join(DATA_DIR, "docs.json"),
  notificationsPath: path.join(DATA_DIR, "notifications.json")
};
