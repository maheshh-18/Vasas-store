const mongoose = require("mongoose");

const colorwaySchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        s3Mockups: {
            frontUrl: { type: String, required: true },
            backUrl: { type: String },
            pocketUrl: { type: String },
            sideUrl: { type: String },
            videoUrl: { type: String },
        },
        variantIds: {
            S: { type: String, default: "" },
            M: { type: String, default: "" },
            L: { type: String, default: "" },
            XL: { type: String, default: "" },
            XXL: { type: String, default: "" },
        },
    },
    { _id: false }
);

const productSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    description: {
        type: String
    },
    price: {
        type: Number,
        required: true
    },
    originalPrice: { type: Number },
    discountedPrice: { type: Number },
    frontMockupUrl: {
        type: String,
        required: true
    },
    backMockupUrl: {
        type: String,
        required: false
    },
    // FACTORY ONLY — never send mockup URLs to Printful API
    frontDesignUrl: {
        type: String,
        required: true
    },
    backDesignUrl: {
        type: String,
        required: false
    },
    frontPlacement: {
        type: String,
        enum: ["none", "front", "front_large", "embroidery_chest_left", "front_chest"],
        default: "front",
        required: true
    },
    backPlacement: {
        type: String,
        enum: ["none", "back", "back_large"],
        default: "back",
        required: false
    },
    frontPrintPosition: {
        area_width: { type: Number, default: 1800 },
        area_height: { type: Number, default: 2400 },
        width: { type: Number },
        height: { type: Number },
        top: { type: Number },
        left: { type: Number }
    },
    backPrintPosition: {
        area_width: { type: Number, default: 1800 },
        area_height: { type: Number, default: 2400 },
        width: { type: Number },
        height: { type: Number },
        top: { type: Number },
        left: { type: Number }
    },
    variantIds: {
        S: { type: String, default: "" },
        M: { type: String, default: "" },
        L: { type: String, default: "" },
        XL: { type: String, default: "" },
        XXL: { type: String, default: "" }
    },
    sizes: {
        type: [String],
        default: ["S", "M", "L", "XL", "XXL"]
    },
    gender: {
        type: String,
        enum: ["men", "women", "unisex"]
    },
    color: {
        type: String,
        default: "Black"
    },
    fit: {
        type: String,
        enum: ["regular", "oversized"],
        default: "oversized"
    },
    colorways: {
        type: [colorwaySchema],
        default: []
    },
    inStock: {
        type: Boolean,
        default: true
    },
    comboEligible: { type: Boolean, default: false },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Product", productSchema);
