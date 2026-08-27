const fs = require("fs");
const path = require("path");
const express = require("express");
const { v4: uuidv4 } = require("uuid");
const requireRole = require("../middleware/requireRole");
const productRepository = require("../repositories/productRepository");
const featureRepository = require("../repositories/featureRepository");
const docRepository = require("../repositories/docRepository");
const { buildFeatureTree } = require("../services/treeService");
const { generateDocBody } = require("../services/docGeneratorService");
const notificationService = require("../services/notificationService");
const { DOC_FILES_DIR } = require("../constants");
const { ensureDir } = require("../utils/storage");
const { nowIso } = require("../utils/time");
const { VALID_DOC_FORMAT, VALID_DOC_TYPE } = require("../utils/validators");

const router = express.Router({ mergeParams: true });

function ensureProduct(productId) {
  return productRepository.findProductById(productId);
}

function isDownloadBlocked(doc, user) {
  if (user.role === "admin") {
    return false;
  }
  if (doc.type === "internal" && doc.status === "auto_approved") {
    return false;
  }
  return doc.status !== "approved";
}

router.post("/generate", requireRole(["admin", "editor"]), (req, res) => {
  const productId = req.params.productId;
  const product = ensureProduct(productId);
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }

  const { type, format } = req.body;
  if (!VALID_DOC_TYPE.includes(type) || !VALID_DOC_FORMAT.includes(format)) {
    return res.status(400).json({ error: "Invalid type or format." });
  }

  const features = featureRepository.listFeaturesByProduct(productId, false);
  const tree = buildFeatureTree(features);
  const body = generateDocBody({ product, tree, type, format });
  const ts = nowIso();
  const docId = uuidv4();
  const extension = format === "markdown" ? "md" : "html";
  const productDir = path.join(DOC_FILES_DIR, productId);
  ensureDir(productDir);
  const filePath = path.join(productDir, `${docId}.${extension}`);
  fs.writeFileSync(filePath, body);

  const status = type === "internal" ? "auto_approved" : "pending_approval";
  const doc = docRepository.createDoc({
    id: docId,
    productId,
    type,
    format,
    filePath,
    generatedBy: req.user.id,
    generatedAt: ts,
    status,
    reviewedBy: null,
    reviewedAt: null,
    rejectionReason: null
  });

  if (status === "pending_approval") {
    notificationService.createNotification({
      productId,
      type: "doc_pending_approval",
      message: `Customer-facing doc pending approval for product ${product.name}`,
      relatedEntityType: "doc",
      relatedEntityId: doc.id,
      actorId: req.user.id,
      recipientRole: "admin"
    });
  }

  return res.status(201).json(doc);
});

router.get("/", (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  return res.json(docRepository.listDocsByProduct(productId));
});

router.get("/pending", requireRole(["admin"]), (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const pending = docRepository
    .listDocsByProduct(productId)
    .filter((item) => item.status === "pending_approval");
  return res.json(pending);
});

router.get("/:id/download", (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const doc = docRepository.findDocById(productId, req.params.id);
  if (!doc) {
    return res.status(404).json({ error: "Doc not found." });
  }
  if (isDownloadBlocked(doc, req.user)) {
    return res.status(403).json({ error: "Doc is not downloadable for your role/state." });
  }
  if (!fs.existsSync(doc.filePath)) {
    return res.status(404).json({ error: "Generated file missing." });
  }
  return res.download(doc.filePath);
});

router.put("/:id/approve", requireRole(["admin"]), (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const doc = docRepository.findDocById(productId, req.params.id);
  if (!doc) {
    return res.status(404).json({ error: "Doc not found." });
  }
  if (doc.type !== "customer_facing") {
    return res.status(400).json({ error: "Only customer-facing docs require approval." });
  }
  if (doc.status !== "pending_approval") {
    return res.status(400).json({ error: "Doc is not pending approval." });
  }

  const updated = docRepository.updateDoc(productId, doc.id, {
    status: "approved",
    reviewedBy: req.user.id,
    reviewedAt: nowIso(),
    rejectionReason: null
  });
  notificationService.createNotification({
    productId,
    type: "doc_approved",
    message: `Doc approved: ${updated.id}`,
    relatedEntityType: "doc",
    relatedEntityId: updated.id,
    actorId: req.user.id
  });
  return res.json(updated);
});

router.put("/:id/reject", requireRole(["admin"]), (req, res) => {
  const productId = req.params.productId;
  if (!ensureProduct(productId)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const doc = docRepository.findDocById(productId, req.params.id);
  if (!doc) {
    return res.status(404).json({ error: "Doc not found." });
  }
  if (doc.type !== "customer_facing") {
    return res.status(400).json({ error: "Only customer-facing docs can be rejected." });
  }
  if (doc.status !== "pending_approval") {
    return res.status(400).json({ error: "Doc is not pending approval." });
  }

  const reason = req.body.reason ? String(req.body.reason) : null;
  const updated = docRepository.updateDoc(productId, doc.id, {
    status: "rejected",
    reviewedBy: req.user.id,
    reviewedAt: nowIso(),
    rejectionReason: reason
  });
  notificationService.createNotification({
    productId,
    type: "doc_rejected",
    message: reason ? `Doc rejected: ${updated.id}. Reason: ${reason}` : `Doc rejected: ${updated.id}`,
    relatedEntityType: "doc",
    relatedEntityId: updated.id,
    actorId: req.user.id
  });
  return res.json(updated);
});

module.exports = router;
