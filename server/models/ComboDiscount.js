const mongoose = require('mongoose');

const comboDiscountSchema = new mongoose.Schema({
  active: { type: Boolean, default: true },
  requiredQty: { type: Number, default: 3 },
  discountType: { type: String, enum: ['fixed', 'percentage'], default: 'fixed' },
  fixedPrice: { type: Number },      // e.g. 999 means 3 items for ₹999
  percentage: { type: Number },      // e.g. 20 means 20% off
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('ComboDiscount', comboDiscountSchema);
