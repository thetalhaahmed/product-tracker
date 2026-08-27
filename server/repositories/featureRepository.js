const { featuresPath } = require("./paths");
const { readJson, writeJson } = require("../utils/storage");

function listFeatures() {
  return readJson(featuresPath, []);
}

function listFeaturesByProduct(productId, includeArchived = false) {
  return listFeatures().filter((item) => item.productId === productId && (includeArchived || !item.archived));
}

function findFeatureById(productId, featureId, includeArchived = true) {
  return listFeatures().find((item) => item.productId === productId && item.id === featureId && (includeArchived || !item.archived));
}

function saveFeatures(features) {
  writeJson(featuresPath, features);
}

function createFeature(feature) {
  const all = listFeatures();
  all.push(feature);
  saveFeatures(all);
  return feature;
}

function updateFeature(productId, featureId, updates) {
  const all = listFeatures();
  const index = all.findIndex((item) => item.productId === productId && item.id === featureId);
  if (index < 0) {
    return null;
  }
  all[index] = { ...all[index], ...updates };
  saveFeatures(all);
  return all[index];
}

function archiveFeature(productId, featureId, archivedAt) {
  return updateFeature(productId, featureId, { archived: true, updatedAt: archivedAt });
}

function deleteByProductId(productId) {
  const all = listFeatures();
  const filtered = all.filter((item) => item.productId !== productId);
  writeJson(featuresPath, filtered);
}

module.exports = {
  listFeatures,
  listFeaturesByProduct,
  findFeatureById,
  createFeature,
  updateFeature,
  archiveFeature,
  deleteByProductId
};
