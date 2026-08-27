const { docsPath } = require("./paths");
const { readJson, writeJson } = require("../utils/storage");

function listDocs() {
  return readJson(docsPath, []);
}

function listDocsByProduct(productId) {
  return listDocs().filter((item) => item.productId === productId);
}

function findDocById(productId, docId) {
  return listDocs().find((item) => item.productId === productId && item.id === docId);
}

function saveDocs(docs) {
  writeJson(docsPath, docs);
}

function createDoc(doc) {
  const all = listDocs();
  all.push(doc);
  saveDocs(all);
  return doc;
}

function updateDoc(productId, docId, updates) {
  const all = listDocs();
  const index = all.findIndex((item) => item.productId === productId && item.id === docId);
  if (index < 0) {
    return null;
  }
  all[index] = { ...all[index], ...updates };
  saveDocs(all);
  return all[index];
}

module.exports = {
  listDocsByProduct,
  findDocById,
  createDoc,
  updateDoc
};
