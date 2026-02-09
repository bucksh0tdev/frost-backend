const mongoose = require("mongoose");

const UsersSchema = new mongoose.Schema({
  id: { type: String, required: true },
  username: { type: String, required: true },
  type: { type: Number, required: true, default: 1 },
  clicker: { type: Number, required: true, default: 1 },
  autoClicker: { type: Number, required: true, default: 0 },
  price: { type: Number, required: true, default: 0 },
  sort: { type: Number, required: true },
  ip: { type: String, required: true },
  date: { type: Number, required: true },
  lastlogin: { type: Number, required: true }
});

module.exports = mongoose.model("users", UsersSchema);
