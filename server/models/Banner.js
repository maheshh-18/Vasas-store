const mongoose = require("mongoose");
const bannerSchema = new mongoose.Schema({
  slot: { type: Number, required: true, unique: true },
  imageUrl: { type: String, required: true },
  active: { type: Boolean, default: true },
  updatedAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model("Banner", bannerSchema);