const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");

const db = require("./db"); // your db.js

const app = express();
const PORT = 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// ------------------- GET FRUITS -------------------
app.get("/fruits", (req, res) => {
  db.all("SELECT * FROM fruits", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const formatted = rows.map(item => ({
      id: item.id,
      name: item.name,
      amount: item.quantity, // rename quantity → amount
      srcpath: process.env.PUBLIC_URL + (item.srcpath || "/images/default.jpg"),
      inventory: 5,
      qty: 0,
      type: "fruits"
    }));

    res.json(formatted);
  });
});

// ------------------- GET VEGETABLES -------------------
app.get("/vegetables", (req, res) => {
  db.all("SELECT * FROM vegetables", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    const formatted = rows.map(item => ({
      id: item.id,
      name: item.name,
      amount: item.quantity,
      srcpath: process.env.PUBLIC_URL + (item.srcpath || "/images/default.jpg"),
      inventory: 5,
      qty: 0,
      type: "veg"
    }));

    res.json(formatted);
  });
});

// ------------------- POST ADD FRUIT -------------------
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
        type: "fruits"
      });
    }
  );
});

// ------------------- POST ADD VEGETABLE -------------------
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
        type: "veg"
      });
    }
  );
});

// ------------------- Start Server -------------------
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});