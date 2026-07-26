const express = require('express');
const router = express.Router();
const ComboDiscount = require('../models/ComboDiscount');

const adminAuth = (req, res, next) => {
  if (req.headers['x-admin-key'] === process.env.ADMIN_SECRET_KEY) next();
  else res.status(401).json({ message: 'Unauthorized' });
};

// GET current combo config (public)
router.get('/', async (req, res) => {
  try {
    let combo = await ComboDiscount.findOne();
    if (!combo) combo = await ComboDiscount.create({});
    res.json(combo);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// POST update combo config (admin only)
router.post('/update', adminAuth, async (req, res) => {
  try {
    const { active, requiredQty, discountType, fixedPrice, percentage } = req.body;
    let combo = await ComboDiscount.findOne();
    if (!combo) combo = new ComboDiscount();
    combo.active = active;
    combo.requiredQty = requiredQty;
    combo.discountType = discountType;
    combo.fixedPrice = fixedPrice;
    combo.percentage = percentage;
    combo.updatedAt = new Date();
    await combo.save();
    res.json(combo);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;
