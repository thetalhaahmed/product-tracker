const express = require("express");
const { v4: uuidv4 } = require("uuid");
const requireRole = require("../middleware/requireRole");
const productRepository = require("../repositories/productRepository");
const featureRepository = require("../repositories/featureRepository");
const notificationService = require("../services/notificationService");
const { buildFeatureTree } = require("../services/treeService");
const { nowIso } = require("../utils/time");
const { VALID_PRIORITY, VALID_STATUS, isNonEmptyString } = require("../utils/validators");

const router = express.Router({ mergeParams: true });

function ensureProduct(productId) {
  return productRepository.findProductById(productId);
}

router.post("/", requireRole(["admin", "editor"]), (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }

  const { name, description, status, priority, parentId } = req.body;
  if (!isNonEmptyString(name)) {
    return res.status(400).json({ error: "name is required." });
  }

  const normalizedStatus = status || "idea";
  const normalizedPriority = priority || "medium";
  if (!VALID_STATUS.includes(normalizedStatus) || !VALID_PRIORITY.includes(normalizedPriority)) {
    return res.status(400).json({ error: "Invalid status or priority." });
  }

  let rootId = null;
  if (parentId) {
    const parent = featureRepository.findFeatureById(productId, parentId, false);
    if (!parent || parent.archived) {
      return res.status(400).json({ error: "Invalid parentId." });
    }
    rootId = parent.rootId;
  }

  const ts = nowIso();
  const id = uuidv4();
  const feature = {
    id,
    productId,
    parentId: parentId || null,
    rootId: rootId || id,
    name: name.trim(),
    description: isNonEmptyString(description) ? description.trim() : "",
    status: normalizedStatus,
    priority: normalizedPriority,
    archived: false,
    createdAt: ts,
    updatedAt: ts
  };

  featureRepository.createFeature(feature);
  notificationService.createNotification({
    productId,
    type: "feature_created",
    message: `Feature created: ${feature.name}`,
    relatedEntityType: "feature",
    relatedEntityId: feature.id,
    actorId: req.user.id
  });
  return res.status(201).json(feature);
});

router.get("/", (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  return res.json(featureRepository.listFeaturesByProduct(productId, false));
});

router.get("/tree", (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const features = featureRepository.listFeaturesByProduct(productId, false);
  return res.json(buildFeatureTree(features));
});

router.get("/:id", (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const feature = featureRepository.findFeatureById(productId, req.params.id, false);
  if (!feature || feature.archived) {
    return res.status(404).json({ error: "Feature not found." });
  }
  return res.json(feature);
});

router.put("/:id", requireRole(["admin", "editor"]), (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const existing = featureRepository.findFeatureById(productId, req.params.id, true);
  if (!existing || existing.archived) {
    return res.status(404).json({ error: "Feature not found." });
  }

  const { name, description, status, priority, parentId } = req.body;
  if (parentId !== undefined && parentId !== existing.parentId) {
    return res.status(400).json({ error: "Changing parentId is disabled in v1." });
  }
  if (name !== undefined && !isNonEmptyString(name)) {
    return res.status(400).json({ error: "Invalid name." });
  }
  if (status !== undefined && !VALID_STATUS.includes(status)) {
    return res.status(400).json({ error: "Invalid status." });
  }
  if (priority !== undefined && !VALID_PRIORITY.includes(priority)) {
    return res.status(400).json({ error: "Invalid priority." });
  }

  const updated = featureRepository.updateFeature(productId, existing.id, {
    name: name !== undefined ? name.trim() : existing.name,
    description: description !== undefined ? String(description) : existing.description,
    status: status || existing.status,
    priority: priority || existing.priority,
    updatedAt: nowIso()
  });
  const type = status !== undefined && status !== existing.status ? "feature_status_changed" : "feature_updated";
  notificationService.createNotification({
    productId,
    type,
    message: `Feature updated: ${updated.name}`,
    relatedEntityType: "feature",
    relatedEntityId: updated.id,
    actorId: req.user.id
  });
  return res.json(updated);
});

router.delete("/:id", requireRole(["admin", "editor"]), (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const existing = featureRepository.findFeatureById(productId, req.params.id, true);
  if (!existing || existing.archived) {
    return res.status(404).json({ error: "Feature not found." });
  }

  const archived = featureRepository.archiveFeature(productId, existing.id, nowIso());
  notificationService.createNotification({
    productId,
    type: "feature_archived",
    message: `Feature archived: ${archived.name}`,
    relatedEntityType: "feature",
    relatedEntityId: archived.id,
    actorId: req.user.id
  });
  return res.json(archived);
});

module.exports = router;
