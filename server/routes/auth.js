const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { protect } = require("../middleware/auth");

const router = express.Router();
const genToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET || "secret123", { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  const { name, email, password, phone, address } = req.body;
  try {
    if (await User.findOne({ email })) return res.status(400).json({ message: "Email already in use" });
    const user = await User.create({ name, email, password, phone, address });
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role, token: genToken(user._id) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password))) return res.status(401).json({ message: "Invalid credentials" });
    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, token: genToken(user._id) });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

router.get("/me", protect, (req, res) => res.json(req.user));

module.exports = router;
