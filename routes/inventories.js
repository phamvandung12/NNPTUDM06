var express = require('express');
var router = express.Router();
let store = require('../utils/memoryStore');

function parseQuantity(value) {
  let quantity = Number(value);
  if (!Number.isFinite(quantity) || quantity <= 0) {
    return null;
  }
  return quantity;
}

function mapError(res, error) {
  if (/not found/i.test(error.message)) {
    return res.status(404).send({ message: error.message });
  }
  return res.status(400).send({ message: error.message });
}

router.get('/', function (req, res) {
  try {
    let inventories = store.listInventories();
    res.send(inventories);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

router.get('/:id', function (req, res) {
  try {
    let inventory = store.getInventoryById(req.params.id);
    if (!inventory) {
      return res.status(404).send({ message: 'Inventory not found' });
    }
    res.send(inventory);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

router.post('/add_stock', function (req, res) {
  let quantity = parseQuantity(req.body.quantity);
  let productId = req.body.product;
  if (!quantity || !productId) {
    return res.status(400).send({ message: 'product and positive quantity are required' });
  }
  try {
    let inventory = store.addStock(productId, quantity);
    res.send(inventory);
  } catch (error) {
    mapError(res, error);
  }
});

router.post('/remove_stock', function (req, res) {
  let quantity = parseQuantity(req.body.quantity);
  let productId = req.body.product;
  if (!quantity || !productId) {
    return res.status(400).send({ message: 'product and positive quantity are required' });
  }
  try {
    let inventory = store.removeStock(productId, quantity);
    res.send(inventory);
  } catch (error) {
    mapError(res, error);
  }
});

router.post('/reservation', function (req, res) {
  let quantity = parseQuantity(req.body.quantity);
  let productId = req.body.product;
  if (!quantity || !productId) {
    return res.status(400).send({ message: 'product and positive quantity are required' });
  }
  try {
    let inventory = store.reserveStock(productId, quantity);
    res.send(inventory);
  } catch (error) {
    mapError(res, error);
  }
});

router.post('/sold', function (req, res) {
  let quantity = parseQuantity(req.body.quantity);
  let productId = req.body.product;
  if (!quantity || !productId) {
    return res.status(400).send({ message: 'product and positive quantity are required' });
  }
  try {
    let inventory = store.markSold(productId, quantity);
    res.send(inventory);
  } catch (error) {
    mapError(res, error);
  }
});

module.exports = router;
