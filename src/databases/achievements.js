const mongoose = require("mongoose");

const achievementsSchema = new mongoose.Schema({
  user: { type: String, required: true },
  type: { type: String, required: true },
  date: { type: Number, required: true }
});

module.exports = mongoose.model("achievements", achievementsSchema);