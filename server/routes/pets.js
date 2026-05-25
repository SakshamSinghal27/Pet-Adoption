const express = require("express");
const Pet = require("../models/Pet");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// GET /api/pets — list with search + filters
router.get("/", async (req, res) => {
  try {
    const { search, species, gender, status, minAge, maxAge } = req.query;
    const query = {};

    if (search) query.name = { $regex: search, $options: "i" };
    if (species) query.species = species;
    if (gender) query.gender = gender;
    if (status) query.status = status;
    else query.status = { $ne: "Adopted" }; // hide adopted by default
    if (minAge || maxAge) {
      query.age = {};
      if (minAge) query.age.$gte = Number(minAge);
      if (maxAge) query.age.$lte = Number(maxAge);
    }

    const pets = await Pet.find(query).sort({ createdAt: -1 });
    res.json(pets);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/pets/:id
router.get("/:id", async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id).populate("addedBy", "name email");
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    res.json(pet);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/pets — admin only
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const pet = await Pet.create({ ...req.body, addedBy: req.user._id });
    res.status(201).json(pet);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/pets/:id — admin only
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const pet = await Pet.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    res.json(pet);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/pets/:id — admin only
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const pet = await Pet.findByIdAndDelete(req.params.id);
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    res.json({ message: "Pet removed" });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
