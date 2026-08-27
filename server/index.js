const express = require("express");
const cors = require("cors");
const bootstrap = require("./bootstrap");
const requireAuth = require("./middleware/requireAuth");
const authRouter = require("./routes/auth");
const productsRouter = require("./routes/products");
const featuresRouter = require("./routes/features");
const docsRouter = require("./routes/docs");
const notificationsRouter = require("./routes/notifications");
const notificationService = require("./services/notificationService");

bootstrap();
notificationService.pruneOldNotifications();

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/auth", authRouter);

app.use("/api", requireAuth);
app.use("/api/products", productsRouter);
app.use("/api/products/:productId/features", featuresRouter);
app.use("/api/products/:productId/docs", docsRouter);
app.use("/api/notifications", notificationsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }
  return res.status(500).json({ error: error.message || "Internal server error." });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server running on port ${port}`);
});
