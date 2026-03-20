const products = [];
const inventories = [];
let productCounter = 1;
let inventoryCounter = 1;

function nextProductId() {
  return productCounter++;
}

function nextInventoryId() {
  return inventoryCounter++;
}

function now() {
  return new Date();
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function findProductById(id) {
  return products.find(function (p) { return p._id === id; });
}

function findInventoryById(id) {
  return inventories.find(function (i) { return i._id === id; });
}

function ensureInventory(productId) {
  let existing = inventories.find(function (i) { return i.product === productId; });
  if (existing) {
    return existing;
  }
  let inventory = {
    _id: nextInventoryId(),
    product: productId,
    stock: 0,
    reserved: 0,
    soldCount: 0,
    createdAt: now(),
    updatedAt: now()
  };
  inventories.push(inventory);
  return inventory;
}

function createProduct(data) {
  if (products.some(function (p) { return p.title.toLowerCase() === data.title.toLowerCase(); })) {
    throw new Error('Product title already exists');
  }
  if (products.some(function (p) { return p.slug === data.slug; })) {
    throw new Error('Product slug already exists');
  }
  let product = {
    _id: nextProductId(),
    title: data.title,
    slug: data.slug,
    price: Number(data.price) || 0,
    description: data.description || '',
    category: data.categoryId || null,
    images: Array.isArray(data.images) && data.images.length ? data.images : ["https://smithcodistributing.com/wp-content/themes/hello-elementor/assets/default_product.png"],
    isDeleted: false,
    createdAt: now(),
    updatedAt: now()
  };
  products.push(product);
  ensureInventory(product._id);
  return clone(product);
}

function listProducts(options) {
  options = options || {};
  let includeDeleted = options.includeDeleted || false;
  return products.filter(function (p) { return includeDeleted || !p.isDeleted; }).map(clone);
}

function getProductById(id) {
  let product = findProductById(id);
  return product ? clone(product) : null;
}

function getProductBySlug(slug) {
  let product = products.find(function (p) { return p.slug === slug && !p.isDeleted; });
  return product ? clone(product) : null;
}

function updateProduct(id, updates) {
  let product = findProductById(id);
  if (!product || product.isDeleted) {
    return null;
  }
  Object.assign(product, updates);
  product.updatedAt = now();
  return clone(product);
}

function softDeleteProduct(id) {
  let product = findProductById(id);
  if (!product || product.isDeleted) {
    return null;
  }
  product.isDeleted = true;
  product.updatedAt = now();
  return clone(product);
}

function attachProduct(inventory) {
  if (!inventory) {
    return null;
  }
  let product = findProductById(inventory.product);
  return Object.assign({}, clone(inventory), {
    product: product ? clone(product) : null
  });
}

function listInventories() {
  return inventories.map(attachProduct);
}

function getInventoryById(id) {
  let inventory = findInventoryById(id);
  return inventory ? attachProduct(inventory) : null;
}

function getInventoryByProduct(productId) {
  let inventory = inventories.find(function (i) { return i.product === productId; });
  return inventory ? inventory : null;
}

function assertProductExists(productId) {
  let product = findProductById(productId);
  if (!product || product.isDeleted) {
    throw new Error('Product not found');
  }
  return product;
}

function addStock(productId, quantity) {
  assertProductExists(productId);
  let inventory = ensureInventory(productId);
  inventory.stock += quantity;
  inventory.updatedAt = now();
  return attachProduct(inventory);
}

function removeStock(productId, quantity) {
  assertProductExists(productId);
  let inventory = ensureInventory(productId);
  if (inventory.stock < quantity) {
    throw new Error('Insufficient stock');
  }
  inventory.stock -= quantity;
  inventory.updatedAt = now();
  return attachProduct(inventory);
}

function reserveStock(productId, quantity) {
  assertProductExists(productId);
  let inventory = ensureInventory(productId);
  if (inventory.stock < quantity) {
    throw new Error('Insufficient stock for reservation');
  }
  inventory.stock -= quantity;
  inventory.reserved += quantity;
  inventory.updatedAt = now();
  return attachProduct(inventory);
}

function markSold(productId, quantity) {
  assertProductExists(productId);
  let inventory = ensureInventory(productId);
  if (inventory.reserved < quantity) {
    throw new Error('Insufficient reserved items to mark as sold');
  }
  inventory.reserved -= quantity;
  inventory.soldCount += quantity;
  inventory.updatedAt = now();
  return attachProduct(inventory);
}

module.exports = {
  createProduct,
  listProducts,
  getProductById,
  getProductBySlug,
  updateProduct,
  softDeleteProduct,
  listInventories,
  getInventoryById,
  addStock,
  removeStock,
  reserveStock,
  markSold,
  ensureInventory,
  getInventoryByProduct
};
