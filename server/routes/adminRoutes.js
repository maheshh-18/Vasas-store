const express = require("express");
const router = express.Router();
const Product = require("../models/Product");
const upload = require("../middleware/upload");
require("dotenv").config();

// Admin Protection Middleware
const adminAuth = (req, res, next) => {
    const adminKey = req.headers["x-admin-key"];
    if (adminKey && adminKey === process.env.ADMIN_SECRET_KEY) {
        next();
    } else {
        res.status(401).json({ message: "Unauthorized: Admin access required" });
    }
};

// POST /api/admin/add-product
router.post("/add-product", adminAuth, upload.any(), async (req, res) => {
    try {
        if (Array.isArray(req.body.frontPlacement)) req.body.frontPlacement = req.body.frontPlacement[0];
        if (Array.isArray(req.body.backPlacement)) req.body.backPlacement = req.body.backPlacement[0];

        const { name, description, gender, sizes: sizesRaw, frontPlacement, backPlacement, colorways: colorwaysRaw } = req.body;
        const { originalPrice, discountedPrice, price: submittedPrice } = req.body; // 'price' is acknowledged but not used for product.price
        const comboEligible = req.body.comboEligible === 'true';

        if (!name || price === undefined || price === "") {
            console.warn("[add-product] Missing required text fields", { name: !!name, price });
            return res.status(400).json({ message: "name and price are required" });
        }
        const files = req.files || [];
        const fileMap = new Map(files.map((file) => [file.fieldname, file]));

        let sizesList;
        try {
            sizesList = typeof sizesRaw === "string" ? JSON.parse(sizesRaw) : sizesRaw;
            if (!Array.isArray(sizesList) || sizesList.length === 0) {
                sizesList = ["S", "M", "L", "XL", "XXL"];
            }
        } catch (parseErr) {
            console.warn("[add-product] Invalid sizes JSON, using defaults", parseErr.message);
            sizesList = ["S", "M", "L", "XL", "XXL"];
        }

        let parsedColorways = [];
        try {
            parsedColorways = typeof colorwaysRaw === "string" ? JSON.parse(colorwaysRaw) : colorwaysRaw;
        } catch (parseErr) {
            return res.status(400).json({ message: `Invalid colorways payload: ${parseErr.message}` });
        }
        if (!Array.isArray(parsedColorways) || parsedColorways.length === 0) {
            return res.status(400).json({ message: "At least one colorway is required" });
        }

        const colorways = parsedColorways.map((cw, index) => {
            const frontFile = fileMap.get(`colorway_${index}_frontMockup`);
            if (!frontFile?.location) {
                throw new Error(`Front mockup is required for colorway #${index + 1}`);
            }
            return {
                name: cw.name || `Colorway ${index + 1}`,
                s3Mockups: {
                    frontUrl: frontFile.location,
                    backUrl: fileMap.get(`colorway_${index}_backMockup`)?.location,
                    pocketUrl: fileMap.get(`colorway_${index}_pocketMockup`)?.location,
                    sideUrl: fileMap.get(`colorway_${index}_sideMockup`)?.location,
                    videoUrl:
                        fileMap.get(`colorway_video_${index}`)?.location ||
                        fileMap.get(`colorway_${index}_videoMockup`)?.location,
                },
                variantIds: {
                    S: cw.variantIds?.S || "",
                    M: cw.variantIds?.M || "",
                    L: cw.variantIds?.L || "",
                    XL: cw.variantIds?.XL || "",
                    XXL: cw.variantIds?.XXL || "",
                },
            };
        });

        const frontDesignUrl = fileMap.get("frontDesign")?.location;
        const backDesignUrl = fileMap.get("backDesign")?.location;
        if (!frontDesignUrl) {
            return res.status(400).json({ message: "Front design file is required" });
        }

        const primaryColorway = colorways[0];
        const fallbackVariantIds = primaryColorway.variantIds || {};

        let frontPrintPosition;
        let backPrintPosition;
        try {
            if (req.body.frontPrintPosition) {
                frontPrintPosition = JSON.parse(req.body.frontPrintPosition);
            }
        } catch (parseErr) {
            console.warn("[add-product] Invalid frontPrintPosition JSON", parseErr.message);
        }
        try {
            if (req.body.backPrintPosition) {
                backPrintPosition = JSON.parse(req.body.backPrintPosition);
            }
        } catch (parseErr) {
            console.warn("[add-product] Invalid backPrintPosition JSON", parseErr.message);
        }

        const newProduct = new Product({
            name,
            description,
            price: discountedPrice ? Number(discountedPrice) : undefined, // Ensure price is always derived from discountedPrice
            originalPrice: originalPrice ? Number(originalPrice) : undefined,
            discountedPrice: discountedPrice ? Number(discountedPrice) : undefined,
            comboEligible: comboEligible,
            sizes: sizesList,
            gender,
            frontMockupUrl: primaryColorway.s3Mockups.frontUrl,
            backMockupUrl: primaryColorway.s3Mockups.backUrl || undefined,
            frontDesignUrl,
            backDesignUrl: backDesignUrl || undefined,
            frontPlacement: frontPlacement || "front",
            backPlacement: backPlacement || "back",
            frontPrintPosition: frontPrintPosition || undefined,
            backPrintPosition: backPrintPosition || undefined,
            color: primaryColorway.name || "Default",
            variantIds: {
                S: fallbackVariantIds.S || "",
                M: fallbackVariantIds.M || "",
                L: fallbackVariantIds.L || "",
                XL: fallbackVariantIds.XL || "",
                XXL: fallbackVariantIds.XXL || "",
            },
            colorways,
        });

        const savedProduct = await newProduct.save();
        console.log("[add-product] Created product", savedProduct._id, savedProduct.name);
        res.status(201).json(savedProduct);
    } catch (error) {
        console.error("[add-product] Error adding product:", error);
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: "Validation failed", error: error.message });
        }
        res.status(500).json({ message: "Error adding product", error: error.message });
    }
});

// GET /api/admin/products
router.get("/products", adminAuth, async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: "Error fetching products", error: error.message });
    }
});

// DELETE /api/admin/products/:id
router.delete("/products/:id", adminAuth, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "Error deleting product", error: error.message });
    }
});

// PUT /api/admin/products/:id
router.put('/products/:id', adminAuth, upload.any(), async (req, res) => {
  try {
    if (Array.isArray(req.body.frontPlacement)) req.body.frontPlacement = req.body.frontPlacement[0];
    if (Array.isArray(req.body.backPlacement)) req.body.backPlacement = req.body.backPlacement[0];

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });

    const files = req.files || [];
    const fileMap = new Map(files.map((file) => [file.fieldname, file]));

    const { name, description, originalPrice, discountedPrice, gender, fit, frontPlacement, backPlacement, price: submittedPrice } = req.body; // 'price' is excluded from direct assignment to product.price

    if (name) product.name = name;
    if (description) product.description = description;
    // Ensure product.price always equals discountedPrice if provided
    if (discountedPrice !== undefined) product.price = Number(discountedPrice);
    if (originalPrice) product.originalPrice = Number(originalPrice);
    if (discountedPrice) product.discountedPrice = Number(discountedPrice); // Update discountedPrice field itself
    if (gender) product.gender = gender;
    if (fit) product.fit = fit.toLowerCase();
    if (frontPlacement) product.frontPlacement = frontPlacement;
    if (backPlacement) product.backPlacement = backPlacement;
    
    // Update sizes
    if (req.body.sizes) {
        try {
            const sizesList = typeof req.body.sizes === "string" ? JSON.parse(req.body.sizes) : req.body.sizes;
            if (Array.isArray(sizesList)) {
                product.sizes = sizesList;
            }
        } catch (parseErr) {
            console.warn("[update-product] Invalid sizes JSON, not updating sizes", parseErr.message);
        }
    }


    if (req.body.colorways) {
      let parsedColorways = typeof req.body.colorways === 'string' ? JSON.parse(req.body.colorways) : req.body.colorways;
      const updatedColorways = parsedColorways.map((cw, index) => {
        const existing = product.colorways[index] || {};
        const frontFile = fileMap.get(`colorway_${index}_frontMockup`);
        const backFile = fileMap.get(`colorway_${index}_backMockup`);
        const pocketFile = fileMap.get(`colorway_${index}_pocketMockup`);
        const sideFile = fileMap.get(`colorway_${index}_sideMockup`);
        const videoFile = fileMap.get(`colorway_video_${index}`);
        return {
          name: cw.name || existing.name,
          s3Mockups: {
            frontUrl: frontFile?.location || existing.s3Mockups?.frontUrl,
            backUrl: backFile?.location || existing.s3Mockups?.backUrl,
            pocketUrl: pocketFile?.location || existing.s3Mockups?.pocketUrl,
            sideUrl: sideFile?.location || existing.s3Mockups?.sideUrl,
            videoUrl: videoFile?.location || existing.s3Mockups?.videoUrl,
          },
          variantIds: cw.variantIds || existing.variantIds,
        };
      });
      product.colorways = updatedColorways;
      if (updatedColorways[0]) {
        product.frontMockupUrl = updatedColorways[0].s3Mockups.frontUrl;
        product.color = updatedColorways[0].name;
      }
    }

    const frontDesign = fileMap.get('frontDesign');
    const backDesign = fileMap.get('backDesign');
    if (frontDesign?.location) product.frontDesignUrl = frontDesign.location;
    if (backDesign?.location) product.backDesignUrl = backDesign.location;

    // Update print positions if provided
    let frontPrintPosition;
    let backPrintPosition;
    try {
        if (req.body.frontPrintPosition) {
            frontPrintPosition = JSON.parse(req.body.frontPrintPosition);
            product.frontPrintPosition = frontPrintPosition;
        }
    } catch (parseErr) {
        console.warn("[update-product] Invalid frontPrintPosition JSON, not updating", parseErr.message);
    }
    try {
        if (req.body.backPrintPosition) {
            backPrintPosition = JSON.parse(req.body.backPrintPosition);
            product.backPrintPosition = backPrintPosition;
        }
    } catch (parseErr) {
        console.warn("[update-product] Invalid backPrintPosition JSON, not updating", parseErr.message);
    }
    
    // Update comboEligible
    if (req.body.comboEligible !== undefined) {
      product.comboEligible = req.body.comboEligible === 'true';
    }


    const saved = await product.save();
    console.log("[update-product] Updated product", saved._id, saved.name);
    res.json(saved);
  } catch (error) {
    console.error('[update-product] Error:', error);
    res.status(500).json({ message: 'Error updating product', error: error.message });
  }
});

router.put("/products/:id", adminAuth, upload.any(), async (req, res) => {
  try {
    if (Array.isArray(req.body.frontPlacement)) req.body.frontPlacement = req.body.frontPlacement[0];
    if (Array.isArray(req.body.backPlacement)) req.body.backPlacement = req.body.backPlacement[0];

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const files = req.files || [];
    const fileMap = new Map(files.map((f) => [f.fieldname, f]));

    const { name, description, originalPrice, discountedPrice, gender, fit, frontPlacement, backPlacement, price: submittedPrice } = req.body; // 'price' is excluded from direct assignment to product.price

    if (name) product.name = name;
    if (description) product.description = description;
    // Ensure product.price always equals discountedPrice if provided
    if (discountedPrice !== undefined) product.price = Number(discountedPrice);
    if (originalPrice) product.originalPrice = Number(originalPrice);
    if (discountedPrice) product.discountedPrice = Number(discountedPrice); // Update discountedPrice field itself
    if (gender) product.gender = gender;
    if (fit) product.fit = fit;
    if (frontPlacement) product.frontPlacement = frontPlacement;
    if (backPlacement) product.backPlacement = backPlacement;

    if (req.body.colorways) {
      let parsed = typeof req.body.colorways === "string" ? JSON.parse(req.body.colorways) : req.body.colorways;
      product.colorways = parsed.map((cw, i) => {
        const ex = product.colorways[i] || {};
        return {
          name: cw.name || ex.name,
          s3Mockups: {
            frontUrl: fileMap.get(`colorway_${i}_frontMockup`)?.location || ex.s3Mockups?.frontUrl,
            backUrl: fileMap.get(`colorway_${i}_backMockup`)?.location || ex.s3Mockups?.backUrl,
            pocketUrl: fileMap.get(`colorway_${i}_pocketMockup`)?.location || ex.s3Mockups?.pocketUrl,
            sideUrl: fileMap.get(`colorway_${i}_sideMockup`)?.location || ex.s3Mockups?.sideUrl,
            videoUrl: fileMap.get(`colorway_video_${i}`)?.location || ex.s3Mockups?.videoUrl,
          },
          variantIds: cw.variantIds || ex.variantIds,
        };
      });
      if (product.colorways[0]) {
        product.frontMockupUrl = product.colorways[0].s3Mockups.frontUrl;
        product.color = product.colorways[0].name;
      }
    }

    const saved = await product.save();
    res.json(saved);
  } catch (error) {
    console.error("[update-product] Error:", error);
    res.status(500).json({ message: "Error updating product", error: error.message });
  }
});

module.exports = router;
