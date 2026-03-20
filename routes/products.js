var express = require('express');
var router = express.Router();
let slugify = require('slugify')
let store = require('../utils/memoryStore')
//mongoose --- mongoDB

/* GET users listing. */
///api/v1/products
router.get('/', function (req, res) {
  try {
    let titleQ = req.query.title ? req.query.title.toLowerCase() : '';
    let maxPrice = req.query.maxPrice ? Number(req.query.maxPrice) : 1E4;
    let minPrice = req.query.minPrice ? Number(req.query.minPrice) : 0;
    let data = store.listProducts();
    let result = data.filter(function (e) {
      return e.title.toLowerCase().includes(titleQ)
        && e.price >= minPrice
        && e.price <= maxPrice;
    });
    res.send(result);
  } catch (error) {
    res.status(500).send(error.message);
  }
});
router.get('/slug/:slug', async function (req, res, next) {
  try {
    let slug = req.params.slug;
    let result = store.getProductBySlug(slug);
    if (result) {
      res.status(200).send(result)
    } else {
      res.status(404).send({
        message: "SLUG NOT FOUND"
      })
    }
  } catch (error) {
    res.status(500).send(error.message);
  }
});
///api/v1/products/1
router.get('/:id', async function (req, res, next) {
  try {
    let result = store.getProductById(req.params.id);
    if (result && !result.isDeleted) {
      res.status(200).send(result)
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
  } catch (error) {
    res.status(500).send(error.message);
  }
});
router.post('/', async function (req, res, next) {
  try {
    let payload = {
      title: req.body.title,
      slug: slugify(req.body.title, {
        replacement: '-', lower: true, locale: 'vi',
      }),
      price: req.body.price,
      description: req.body.description,
      categoryId: req.body.categoryId,
      images: req.body.images
    }
    let newObj = store.createProduct(payload);
    res.send(newObj);
  } catch (error) {
    res.status(400).send(error.message);
  }
})
router.put('/:id', async function (req, res, next) {
  try {
    let updates = Object.assign({}, req.body);
    if (updates.title && !updates.slug) {
      updates.slug = slugify(updates.title, {
        replacement: '-', lower: true, locale: 'vi',
      });
    }
    let result = store.updateProduct(req.params.id, updates);
    if (!result) {
      return res.status(404).send({ message: "ID NOT FOUND" });
    }
    res.status(200).send(result)
  } catch (error) {
    res.status(400).send(error.message);
  }
})
router.delete('/:id', async function (req, res, next) {
  try {
    let result = store.softDeleteProduct(req.params.id);
    if (!result) {
      return res.status(404).send({ message: "ID NOT FOUND" });
    }
    res.status(200).send(result)
  } catch (error) {
    res.status(400).send(error.message);
  }
})

module.exports = router;
