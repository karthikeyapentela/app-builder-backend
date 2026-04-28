const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(cors());
app.use(express.json());

const FILE = "data.json";

// Read database
const readData = () => {
  if (!fs.existsSync(FILE)) return { users: [] };
  return JSON.parse(fs.readFileSync(FILE));
};

// Write database
const writeData = (data) => {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
};

// ================= AUTH =================

// Register
app.post("/register", (req, res) => {
  const db = readData();
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Missing fields" });
  }

  db.users.push({ email, password });
  writeData(db);

  res.json({ message: "User registered" });
});

// Login
app.post("/login", (req, res) => {
  const db = readData();
  const { email, password } = req.body;

  const user = db.users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: "Invalid credentials" });
  }

  res.json({ message: "Login successful", user });
});

// ================= CRUD =================

// CREATE (with validation)
app.post("/:entity", (req, res) => {
  const entity = req.params.entity;
  const db = readData();

  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "Empty data" });
  }

  if (!db[entity]) db[entity] = [];

  db[entity].push(req.body);
  writeData(db);

  res.json({ message: "Saved successfully" });
});

// READ
app.get("/:entity", (req, res) => {
  const entity = req.params.entity;
  const db = readData();

  res.json(db[entity] || []);
});

// Root route
app.get("/", (req, res) => {
  res.send("Backend running 🚀");
});


// ✅ IMPORTANT FIX (for deployment)
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});