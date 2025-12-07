const sqlite3 = require('sqlite3').verbose();

const db = new sqlite3.Database('./database.db', (err) => {
  if (err) {
    console.error('❌ Error opening database:', err);
  } else {
    console.log('✅ Connected to SQLite database');

    // --- Fruits Table ---
    db.run(`
      CREATE TABLE IF NOT EXISTS fruits (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        quantity INTEGER DEFAULT 0,
        srcpath TEXT,
        inventory INTEGER DEFAULT 5,
        qty INTEGER DEFAULT 0,
        type TEXT DEFAULT 'fruits'
      )
    `, [], (err) => {
      if (err) console.error("❌ Error creating fruits table:", err);
      else insertSampleFruits();
    });

    // --- Vegetables Table ---
    db.run(`
      CREATE TABLE IF NOT EXISTS vegetables (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        quantity INTEGER DEFAULT 0,
        srcpath TEXT,
        inventory INTEGER DEFAULT 5,
        qty INTEGER DEFAULT 0,
        type TEXT DEFAULT 'veg'
      )
    `, [], (err) => {
      if (err) console.error("❌ Error creating vegetables table:", err);
      else insertSampleVegetables();
    });

    // -----------------------------------------------------------
    // --- Razorpay Orders Table ---
    // -----------------------------------------------------------
    db.run(`
      CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        razorpay_order_id TEXT UNIQUE NOT NULL,
        amount INTEGER NOT NULL,
        currency TEXT DEFAULT 'INR',
        receipt TEXT,
        status TEXT DEFAULT 'created', 
        notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `, (err) => {
      if (err) console.error("❌ Error creating orders table:", err);
      else console.log("📦 Orders table ready");
    });

    // -----------------------------------------------------------
    // --- Razorpay Payments Table ---
    // -----------------------------------------------------------
    db.run(`
      CREATE TABLE IF NOT EXISTS payments (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER NOT NULL,
        razorpay_payment_id TEXT UNIQUE NOT NULL,
        razorpay_order_id TEXT NOT NULL,
        razorpay_signature TEXT NOT NULL,
        status TEXT DEFAULT 'verified',
        method TEXT,
        amount INTEGER,
        email TEXT,
        contact TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (order_id) REFERENCES orders(id)
      )
    `, (err) => {
      if (err) console.error("❌ Error creating payments table:", err);
      else console.log("💳 Payments table ready");
    });

  }
});

// --- Insert Sample Fruits ---
function insertSampleFruits() {
  db.get("SELECT COUNT(*) AS count FROM fruits", (err, row) => {
    if (err) console.log("❌ Error counting fruits:", err);
    else if (row.count === 0) {
      console.log("🍎 Inserting sample fruits...");
      const fruits = [
        ["Apple", 180, "/images/Apples.jpg", 5, 0, "fruits"],
        ["Banana", 60, "/images/Banana.jpg", 10, 0, "fruits"],
        ["Mango", 120, "/images/Mango.jpg", 8, 0, "fruits"]
      ];
      fruits.forEach(f => {
        db.run(
          "INSERT INTO fruits (name, quantity, srcpath, inventory, qty, type) VALUES (?, ?, ?, ?, ?, ?)",
          f
        );
      });
    }
  });
}

// --- Insert Sample Vegetables ---
function insertSampleVegetables() {
  db.get("SELECT COUNT(*) AS count FROM vegetables", (err, row) => {
    if (err) console.log("❌ Error counting vegetables:", err);
    else if (row.count === 0) {
      console.log("🥕 Inserting sample vegetables...");
      const vegetables = [
        ["Roma Tomato", 10, "/images/Tomato.jpg", 5, 0, "veg"],
        ["Carrot", 20, "/images/Carrot.jpg", 10, 0, "veg"],
        ["Onion", 30, "/images/Onion.jpg", 15, 0, "veg"]
      ];
      vegetables.forEach(v => {
        db.run(
          "INSERT INTO vegetables (name, quantity, srcpath, inventory, qty, type) VALUES (?, ?, ?, ?, ?, ?)",
          v
        );
      });
    }
  });
}

module.exports = db;