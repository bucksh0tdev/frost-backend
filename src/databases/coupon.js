const mongoose = require("mongoose");

const CouponSchema = new mongoose.Schema({
    code: { type: String, required: true },
    price: { type: Number, required: true }
});

module.exports = mongoose.model("coupon", CouponSchema);