const express = require('express');
const { queryAll, queryOne } = require('../db/database');

const router = express.Router();

// Get all products with optional category, search, and sort filters
router.get('/', (req, res) => {
  try {
    const { category, search, sort } = req.query;
    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && category !== 'All') {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (search && search.trim()) {
      sql += ' AND (LOWER(name) LIKE ? OR LOWER(short_desc) LIKE ? OR LOWER(category) LIKE ?)';
      const term = `%${search.trim().toLowerCase()}%`;
      params.push(term, term, term);
    }

    if (sort === 'price_asc') {
      sql += ' ORDER BY price ASC';
    } else if (sort === 'price_desc') {
      sql += ' ORDER BY price DESC';
    } else if (sort === 'rating') {
      sql += ' ORDER BY rating DESC';
    } else {
      sql += ' ORDER BY id ASC';
    }

    const products = queryAll(sql, params);
    res.json({ products });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch products.' });
  }
});

// Get single product details
router.get('/:id', (req, res) => {
  try {
    const product = queryOne('SELECT * FROM products WHERE id = ?', [Number(req.params.id)]);
    if (!product) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    const related = queryAll(
      'SELECT * FROM products WHERE category = ? AND id != ? LIMIT 3',
      [product.category, product.id]
    );
    res.json({ product, related });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch product details.' });
  }
});

module.exports = router;
