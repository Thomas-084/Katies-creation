const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const Razorpay = require("razorpay");
const crypto = require("crypto");

const db = require("./db"); // your db.js

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// ------------------------------------------------------
// 🔐 Razorpay Setup (use ENV variables in production)
// ------------------------------------------------------
const razorpay = new Razorpay({
  key_id: "rzp_test_RoiUStH1u6dFTd",
  key_secret: "DNPnfSjmGL9bigUJ0Bckme1T",
});

// ------------------------------------------------------
// 🍎 GET FRUITS
// ------------------------------------------------------
app.get("/fruits", (req, res) => {
  db.all("SELECT * FROM fruits", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const formatted = rows.map((item) => ({
      id: item.id,
      name: item.name,
      amount: item.quantity,
      srcpath: process.env.PUBLIC_URL + (item.srcpath || "/images/default.jpg"),
      inventory: 5,
      qty: 0,
      type: "fruits",
    }));

    res.json(formatted);
  });
});

// ------------------------------------------------------
// 🥦 GET VEGETABLES
// ------------------------------------------------------
app.get("/vegetables", (req, res) => {
  db.all("SELECT * FROM vegetables", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const formatted = rows.map((item) => ({
      id: item.id,
      name: item.name,
      amount: item.quantity,
      srcpath: process.env.PUBLIC_URL + (item.srcpath || "/images/default.jpg"),
      inventory: 5,
      qty: 0,
      type: "veg",
    }));

    res.json(formatted);
  });
});

// ------------------------------------------------------
// ➕ ADD FRUIT
// ------------------------------------------------------
app.post("/fruits", (req, res) => {
  const { name, quantity, srcpath } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  db.run(
    "INSERT INTO fruits (name, quantity, srcpath, type) VALUES (?, ?, ?, 'fruits')",
    [name, quantity || 0, srcpath || "/images/default.jpg"],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        id: this.lastID,
        name,
        amount: quantity || 0,
        srcpath: process.env.PUBLIC_URL + (srcpath || "/images/default.jpg"),
        inventory: 5,
        qty: 0,
        type: "fruits",
      });
    }
  );
});

// ------------------------------------------------------
// ➕ ADD VEGETABLE
// ------------------------------------------------------
app.post("/vegetables", (req, res) => {
  const { name, quantity, srcpath } = req.body;
  if (!name) return res.status(400).json({ error: "Name is required" });

  db.run(
    "INSERT INTO vegetables (name, quantity, srcpath, type) VALUES (?, ?, ?, 'veg')",
    [name, quantity || 0, srcpath || "/images/default.jpg"],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({
        id: this.lastID,
        name,
        amount: quantity || 0,
        srcpath: process.env.PUBLIC_URL + (srcpath || "/images/default.jpg"),
        inventory: 5,
        qty: 0,
        type: "veg",
      });
    }
  );
});


// ====================================================================
// 🚀 RAZORPAY PAYMENT API SECTION
// ====================================================================

// ------------------------------------------------------
// 🧾 CREATE ORDER (Frontend will call this first)
// ------------------------------------------------------
app.post("/create-order", async (req, res) => {
  try {
    const { amount } = req.body;

    const orderOptions = {
      amount: amount * 100,         // convert ₹ to paise
      currency: "INR",
      receipt: "rcpt_" + Date.now(),
    };

    const order = await razorpay.orders.create(orderOptions);

    // Save to SQLite
    db.run(
      `INSERT INTO orders (razorpay_order_id, amount, currency, receipt, status)
       VALUES (?, ?, ?, ?, 'created')`,
      [order.id, order.amount, order.currency, order.receipt],
      function (err) {
        if (err) {
          console.error("❌ Error inserting order:", err);
          return res.status(500).json({ error: "Database error" });
        }

        res.json(order); // Send order back to frontend
      }
    );
  } catch (error) {
    console.error("❌ Razorpay Error:", error);
    res.status(500).json({ error: "Failed to create order" });
  }
});

// ------------------------------------------------------
// ✔ VERIFY PAYMENT
// ------------------------------------------------------
app.post("/verify-payment", (req, res) => {
  const {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    email,
    contact,
    method,
    amount,
  } = req.body;

  const generatedSignature = crypto
    .createHmac("sha256", razorpay.key_secret)
    .update(razorpay_order_id + "|" + razorpay_payment_id)
    .digest("hex");

  const isValid = generatedSignature === razorpay_signature;

  if (!isValid) {
    return res.status(400).json({ success: false, message: "Invalid signature" });
  }

  // Insert into payments table
  db.run(
    `INSERT INTO payments (
        order_id, razorpay_payment_id, razorpay_order_id, razorpay_signature, 
        status, method, amount, email, contact
     ) VALUES (
        (SELECT id FROM orders WHERE razorpay_order_id = ? LIMIT 1),
        ?, ?, ?, 'verified', ?, ?, ?, ?
     )`,
    [
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
      method,
      amount,
      email,
      contact,
    ],
    function (err) {
      if (err) {
        console.error("❌ Error inserting payment:", err);
        return res.status(500).json({ error: "Database error" });
      }

      // Update order status
      db.run(
        "UPDATE orders SET status = 'paid' WHERE razorpay_order_id = ?",
        [razorpay_order_id]
      );

      res.json({ success: true, message: "Payment verified successfully" });
    }
  );
});

// ====================================================================


// ------------------------------------------------------
// 🚀 Start Server
// ------------------------------------------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});