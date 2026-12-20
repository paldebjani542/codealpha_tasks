const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const bcrypt = require('bcryptjs');

const DB_PATH = path.join(__dirname, 'ecommerce.sqlite');
let db = null;

function saveDatabase() {
  if (!db) return;
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

function runQuery(sql, params = []) {
  db.run(sql, params);
  const idRow = queryOne('SELECT last_insert_rowid() AS id');
  saveDatabase();
  return { lastInsertRowid: idRow ? idRow.id : null };
}

async function initDatabase() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL,
      original_price REAL NOT NULL,
      rating REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 10,
      image TEXT NOT NULL,
      short_desc TEXT NOT NULL,
      description TEXT NOT NULL,
      specs TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'Confirmed',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `);

  // Seed demo user (Debjani) if users table is empty
  const userCount = queryOne('SELECT COUNT(*) AS count FROM users');
  if (userCount.count === 0) {
    const hash = bcrypt.hashSync('password123', 10);
    db.run(
      'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
      ['Debjani Pal', 'debjani@example.com', hash]
    );
  }

  // Seed products if products table is empty
  const prodCount = queryOne('SELECT COUNT(*) AS count FROM products');
  if (prodCount.count === 0) {
    const products = [
      [
        'AeroSound Pro Wireless Headphones',
        'Electronics',
        2999,
        4499,
        4.8,
        18,
        '/images/headphones.svg',
        'Active noise-canceling over-ear headphones with 40-hour battery life.',
        'Experience studio-grade clarity with AeroSound Pro. Designed with plush memory-foam earcups, hybrid active noise cancellation, and multi-device Bluetooth 5.3 connectivity for seamless work and travel.',
        'Bluetooth 5.3 | 40h Battery | USB-C Fast Charge | Active Noise Cancellation'
      ],
      [
        'PulseFit Smart Watch S4',
        'Electronics',
        3499,
        4999,
        4.6,
        14,
        '/images/smartwatch.svg',
        'AMOLED fitness tracker with heart-rate, SpO2, and 10-day battery.',
        'Stay connected and active with PulseFit S4. Features a crisp 1.43-inch AMOLED display, 100+ workout modes, sleep quality tracking, and 5ATM water resistance.',
        '1.43" AMOLED | 5ATM Waterproof | SpO2 & HR Monitor | 10-Day Battery'
      ],
      [
        'Nomad Minimalist Laptop Backpack',
        'Accessories',
        1899,
        2699,
        4.7,
        25,
        '/images/backpack.svg',
        'Water-resistant 15.6-inch tech backpack with hidden anti-theft pocket.',
        'Engineered for daily commuters and students. Features a padded laptop compartment, ergonomic breathable back panel, luggage strap, and durable weather-resistant fabric.',
        'Fits 15.6" Laptop | Water-Resistant Oxford Fabric | 22L Capacity | USB Pass-through'
      ],
      [
        'Lumina Desk LED Architect Lamp',
        'Home & Living',
        1499,
        2199,
        4.5,
        20,
        '/images/lamp.svg',
        'Stepless dimming eye-care desk lamp with 3 color temperature modes.',
        'Upgrade your study or work-from-home desk with flicker-free lighting. Aluminum body with adjustable dual-hinge arm, touch controls, and auto-off reading timer.',
        '3 Color Modes (3000K-6000K) | Touch Dimmer | 12W LED | Aluminum Frame'
      ],
      [
        'BrewCraft Ceramic Pour-Over Set',
        'Home & Living',
        1299,
        1799,
        4.9,
        12,
        '/images/coffee.svg',
        'Hand-glazed stoneware coffee dripper and matching 400ml server.',
        'Craft barista-style filter coffee at home. High-fired matte ceramic retains heat evenly while the spiral-rib interior ensures smooth extraction every morning.',
        '400ml Server | Food-Safe Matte Ceramic | Dishwasher Safe | Includes 40 Filters'
      ],
      [
        'UrbanStride Everyday Sneakers',
        'Fashion',
        2499,
        3499,
        4.6,
        16,
        '/images/sneakers.svg',
        'Lightweight breathable knit sneakers with cloud-foam cushioning.',
        'Built for all-day comfort without compromising on street style. Features an engineered knit upper, responsive EVA midsole, and non-slip rubber outsole.',
        'Breathable Mesh Upper | Cloud-Foam Insole | Anti-Slip Sole | Unisex Sizing'
      ],
      [
        'KeyFlow Mechanical Keyboard 75%',
        'Electronics',
        3999,
        5299,
        4.8,
        9,
        '/images/keyboard.svg',
        'Compact hot-swappable mechanical keyboard with tactile brown switches.',
        'Precision typing meets compact desk aesthetics. Includes PBT keycaps, subtle white backlighting, detachable braided USB-C cable, and Windows/Mac layout support.',
        '75% Compact Layout | Hot-Swappable | Tactile Switches | Detachable USB-C'
      ],
      [
        'VelvetAura Classic Tote Bag',
        'Fashion',
        1599,
        2299,
        4.7,
        22,
        '/images/tote.svg',
        'Structured vegan leather tote with zippered organizer compartment.',
        'Versatile enough for office hours and weekend plans. Crafted from cruelty-free pebbled vegan leather with reinforced handles and interior pockets for essentials.',
        'Vegan Pebbled Leather | Zip Closure | Fits 14" Laptop | Reinforced Straps'
      ]
    ];

    for (const p of products) {
      db.run(
        `INSERT INTO products (name, category, price, original_price, rating, stock, image, short_desc, description, specs)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        p
      );
    }
  }

  saveDatabase();
  console.log('SQLite database initialized at:', DB_PATH);
}

module.exports = { initDatabase, queryAll, queryOne, runQuery };
