const express = require('express');
const { queryAll, queryOne, runQuery } = require('../db/database');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Create a new order
router.post('/', authenticateToken, (req, res) => {
  try {
    const { items, fullName, address, city, postalCode, paymentMethod } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Your cart is empty.' });
    }
    if (!fullName || !address || !city || !postalCode) {
      return res.status(400).json({ error: 'Please complete all shipping address fields.' });
    }

    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const product = queryOne('SELECT * FROM products WHERE id = ?', [Number(item.productId)]);
      const qty = Math.max(1, parseInt(item.quantity, 10) || 1);
      if (!product) {
        return res.status(404).json({ error: `Product ID ${item.productId} no longer exists.` });
      }
      if (product.stock < qty) {
        return res.status(400).json({ error: `Only ${product.stock} left in stock for ${product.name}.` });
      }
      subtotal += product.price * qty;
      validatedItems.push({ product, qty });
    }

    const shipping = subtotal >= 2500 ? 0 : 99;
    const total = subtotal + shipping;

    const orderResult = runQuery(
      `INSERT INTO orders (user_id, full_name, address, city, postal_code, payment_method, subtotal, shipping, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        fullName.trim(),
        address.trim(),
        city.trim(),
        postalCode.trim(),
        paymentMethod || 'Cash on Delivery',
        subtotal,
        shipping,
        total
      ]
    );

    const orderId = orderResult.lastInsertRowid;

    for (const { product, qty } of validatedItems) {
      runQuery(
        `INSERT INTO order_items (order_id, product_id, product_name, price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        [orderId, product.id, product.name, product.price, qty]
      );
      runQuery('UPDATE products SET stock = stock - ? WHERE id = ?', [qty, product.id]);
    }

    res.status(201).json({
      message: 'Order placed successfully!',
      orderId,
      subtotal,
      shipping,
      total
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Order processing failed.' });
  }
});

// Get logged-in user's order history
router.get('/my', authenticateToken, (req, res) => {
  try {
    const orders = queryAll(
      'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );
    const enriched = orders.map((order) => {
      const items = queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
      return { ...order, items };
    });
    res.json({ orders: enriched });
  } catch (err) {
    res.status(500).json({ error: 'Could not fetch orders.' });
  }
});

module.exports = router;
