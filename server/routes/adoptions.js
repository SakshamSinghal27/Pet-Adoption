const express = require("express");
const Adoption = require("../models/Adoption");
const Pet = require("../models/Pet");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// POST /api/adoptions — submit request
router.post("/", protect, async (req, res) => {
  const { petId, message } = req.body;
  try {
    const pet = await Pet.findById(petId);
    if (!pet) return res.status(404).json({ message: "Pet not found" });
    if (pet.status !== "Available") return res.status(400).json({ message: "Pet is not available for adoption" });

    const existing = await Adoption.findOne({ pet: petId, adopter: req.user._id, status: "Pending" });
    if (existing) return res.status(400).json({ message: "You already have a pending request for this pet" });

    const adoption = await Adoption.create({ pet: petId, adopter: req.user._id, message });
    await Pet.findByIdAndUpdate(petId, { status: "Pending" });

    res.status(201).json(adoption);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/adoptions/mine — user's own requests
router.get("/mine", protect, async (req, res) => {
  try {
    const requests = await Adoption.find({ adopter: req.user._id })
      .populate("pet", "name species breed image status").sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/adoptions — admin: all requests
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.query;
    const query = status ? { status } : {};
    const requests = await Adoption.find(query)
      .populate("pet", "name species breed image")
      .populate("adopter", "name email phone")
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PUT /api/adoptions/:id — admin: approve or reject
router.put("/:id", protect, adminOnly, async (req, res) => {
  const { status, reviewNote } = req.body;
  try {
    const adoption = await Adoption.findById(req.params.id);
    if (!adoption) return res.status(404).json({ message: "Request not found" });

    adoption.status = status;
    adoption.reviewNote = reviewNote || "";
    adoption.reviewedBy = req.user._id;
    await adoption.save();

    // Update pet status accordingly
    if (status === "Approved") {
      await Pet.findByIdAndUpdate(adoption.pet, { status: "Adopted" });
      // Reject all other pending requests for same pet
      await Adoption.updateMany(
        { pet: adoption.pet, _id: { $ne: adoption._id }, status: "Pending" },
        { status: "Rejected", reviewNote: "Another adopter was approved." }
      );
    } else if (status === "Rejected") {
      const otherPending = await Adoption.findOne({ pet: adoption.pet, status: "Pending" });
      if (!otherPending) await Pet.findByIdAndUpdate(adoption.pet, { status: "Available" });
    }

    res.json(adoption);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
