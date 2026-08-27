const { productsPath } = require("./paths");
const { readJson, writeJson } = require("../utils/storage");

function listProducts() {
  return readJson(productsPath, []);
}

function findProductById(id) {
  return listProducts().find((item) => item.id === id);
}

function saveProducts(products) {
  writeJson(productsPath, products);
}

function createProduct(product) {
  const products = listProducts();
  products.push(product);
  saveProducts(products);
  return product;
}

function updateProduct(id, updates) {
  const products = listProducts();
  const index = products.findIndex((item) => item.id === id);
  if (index < 0) {
    return null;
  }
  products[index] = { ...products[index], ...updates };
  saveProducts(products);
  return products[index];
}

function deleteProduct(id) {
  const products = listProducts();
  const filtered = products.filter((item) => item.id !== id);
  if (filtered.length === products.length) {
    return false;
  }
  saveProducts(filtered);
  return true;
}

module.exports = {
  listProducts,
  findProductById,
  createProduct,
  updateProduct,
  deleteProduct
};
