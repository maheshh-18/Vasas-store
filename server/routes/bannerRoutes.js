const express = require("express");
const router = express.Router();
const Banner = require("../models/Banner");
const upload = require("../middleware/upload");

const adminAuth = (req, res, next) => {
  if (req.headers["x-admin-key"] === process.env.ADMIN_SECRET_KEY) next();
  else res.status(401).json({ message: "Unauthorized" });
};

router.get("/", async (req, res) => {
  try {
    const banners = await Banner.find({ active: true }).sort({ slot: 1 });
    res.json(banners);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post("/upload", adminAuth, upload.single("bannerImage"), async (req, res) => {
  try {
    const { slot } = req.body;
    if (!req.file?.location) return res.status(400).json({ message: "Image required" });
    const banner = await Banner.findOneAndUpdate(
      { slot: Number(slot) },
      { imageUrl: req.file.location, active: true, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json(banner);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/:slot', adminAuth, async (req, res) => {
  try {
    await Banner.findOneAndDelete({ slot: Number(req.params.slot) });
    res.json({ message: 'Banner deleted' });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

module.exports = router;
