const mongoose = require("mongoose");

const DailySchema = new mongoose.Schema({
  user: { type: String, required: true },
  code: { type: String, required: false },
  type: { type: String, required: true },
  date: { type: Number, required: true }
});

module.exports = mongoose.model("already", DailySchema);