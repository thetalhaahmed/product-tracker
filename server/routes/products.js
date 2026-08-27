const express = require("express");
const { v4: uuidv4 } = require("uuid");
const requireRole = require("../middleware/requireRole");
const productRepository = require("../repositories/productRepository");
const featureRepository = require("../repositories/featureRepository");
const notificationService = require("../services/notificationService");
const { buildDashboard } = require("../services/dashboardService");
const { nowIso } = require("../utils/time");
const { isNonEmptyString } = require("../utils/validators");

const router = express.Router();

router.post("/", requireRole(["admin", "editor"]), (req, res) => {
  const { name, description } = req.body;
  if (!isNonEmptyString(name)) {
    return res.status(400).json({ error: "name is required." });
  }
  const ts = nowIso();
  const product = productRepository.createProduct({
    id: uuidv4(),
    name: name.trim(),
    description: isNonEmptyString(description) ? description.trim() : "",
    createdAt: ts,
    updatedAt: ts
  });
  notificationService.createNotification({
    productId: product.id,
    type: "product_created",
    message: `Product created: ${product.name}`,
    relatedEntityType: "product",
    relatedEntityId: product.id,
    actorId: req.user.id
  });
  return res.status(201).json(product);
});

router.get("/", (req, res) => {
  return res.json(productRepository.listProducts());
});

router.get("/:id", (req, res) => {
  const product = productRepository.findProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }
  return res.json(product);
});

router.put("/:id", requireRole(["admin", "editor"]), (req, res) => {
  const existing = productRepository.findProductById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Product not found." });
  }
  const { name, description } = req.body;
  if (name !== undefined && !isNonEmptyString(name)) {
    return res.status(400).json({ error: "Invalid name." });
  }

  const updated = productRepository.updateProduct(existing.id, {
    name: name !== undefined ? name.trim() : existing.name,
    description: description !== undefined ? String(description) : existing.description,
    updatedAt: nowIso()
  });
  notificationService.createNotification({
    productId: updated.id,
    type: "product_updated",
    message: `Product updated: ${updated.name}`,
    relatedEntityType: "product",
    relatedEntityId: updated.id,
    actorId: req.user.id
  });
  return res.json(updated);
});

router.delete("/:id", requireRole(["admin"]), (req, res) => {
  const existing = productRepository.findProductById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Product not found." });
  }
  const deleted = productRepository.deleteProduct(existing.id);
  if (!deleted) {
    return res.status(500).json({ error: "Delete failed." });
  }
  featureRepository.deleteByProductId(existing.id);
  return res.status(204).send();
});

router.get("/:id/dashboard", (req, res) => {
  const existing = productRepository.findProductById(req.params.id);
  if (!existing) {
    return res.status(404).json({ error: "Product not found." });
  }
  const features = featureRepository.listFeaturesByProduct(existing.id, false);
  return res.json(buildDashboard(features));
});

module.exports = router;
