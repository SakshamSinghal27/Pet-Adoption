const mongoose = require("mongoose");

const petSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    species: { type: String, required: true, enum: ["Dog", "Cat", "Bird", "Rabbit", "Other"] },
    breed: { type: String, default: "Unknown" },
    age: { type: Number, required: true, min: 0 },
    gender: { type: String, enum: ["Male", "Female"], required: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    status: { type: String, enum: ["Available", "Pending", "Adopted"], default: "Available" },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Pet", petSchema);
