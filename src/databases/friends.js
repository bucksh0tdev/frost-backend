const mongoose = require("mongoose");

const friendsSchema = new mongoose.Schema({
  user: { type: String, required: true },
  invited: { type: String, required: true },
  date: { type: Number, required: true }
});

module.exports = mongoose.model("friends", friendsSchema);