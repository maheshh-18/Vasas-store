const express = require("express");
const router = express.Router();
const rateLimit = require("express-rate-limit");
const Razorpay = require("razorpay");
const crypto = require("crypto");
const axios = require("axios");
const { protect } = require("../middleware/authMiddleware");
const Order = require("../models/Order");
const Product = require("../models/Product");
const { getQikinkHeaders } = require("../utils/qikinkConfig");
require("dotenv").config();

// Moderate limiter for order creation to prevent abuse
const orderLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // Max 10 requests per 15 minutes per IP
    message: "Too many order creation attempts from this IP, please try again after 15 minutes",
    headers: true,
});

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// @route   POST /api/order/create-razorpay-order
// @desc    Create a Razorpay order
router.post("/create-razorpay-order", protect, orderLimiter, async (req, res) => {
    try {
        const { amount } = req.body;
        const options = {
            amount: amount * 100, // Amount in paise
            currency: "INR",
            receipt: `receipt_${Date.now()}`,
        };

        const order = await razorpay.orders.create(options);
        res.status(200).json(order);
    } catch (error) {
        console.error("Razorpay Order Error:", error);
        res.status(500).json({ message: "Error creating Razorpay order", error: error.message });
    }
});

// @route   POST /api/order/verify-and-fulfill
// @desc    Verify payment signature and fulfill order via Qikink
router.post("/verify-and-fulfill", protect, orderLimiter, async (req, res) => {
    try {
        const { razorpayPaymentId, razorpayOrderId, razorpaySignature, products, shippingAddress } = req.body;

        // Verify Signature
        const body = razorpayOrderId + "|" + razorpayPaymentId;
        const expectedSignature = crypto
            .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
            .update(body.toString())
            .digest("hex");

        if (expectedSignature !== razorpaySignature) {
            return res.status(400).json({ message: "Invalid payment signature" });
        }

        // Prepare order products and calculate total
        const orderProducts = [];
        let totalAmount = 0;
        const lineItems = [];

        for (const item of products) {
            const product = await Product.findById(item.productId);
            if (!product) continue;
            const effectivePrice = product.discountedPrice > 0 ? product.discountedPrice : product.price;

            orderProducts.push({
                product: product._id,
                size: item.size,
                quantity: item.quantity,
                price: effectivePrice
            });

           totalAmount += effectivePrice * item.quantity;

            const colorway = Array.isArray(product.colorways) ? product.colorways[item.selectedColorIndex || 0] : null;
            const selectedVariantId =
                item.qikinkSku ||
                colorway?.variantIds?.[item.size] ||
                product.variantIds[item.size];
            if (!selectedVariantId) {
                console.error(`Variant ID not found for product ${product._id} and size ${item.size}`);
                return res.status(400).json({ message: `Variant ID not found for product ${product.name} in size ${item.size}` });
            }

            const frontMockupUrl = colorway?.s3Mockups?.frontUrl || product.frontMockupUrl;
            const backMockupUrl = colorway?.s3Mockups?.backUrl || product.backMockupUrl || frontMockupUrl;

            const designsForThisProduct = [];

            // 1. Add front design if frontPlacement is not 'none' and frontDesignUrl exists
            if (product.frontPlacement !== "none" && product.frontDesignUrl) {
                designsForThisProduct.push({
                    design_code: `ORD_${item.productId.slice(-6)}_fr`,
                    width_inches: "10",
                    height_inches: "12",
                    placement_sku:
                        product.frontPlacement === "embroidery_chest_left"
                            ? "lp"
                            : product.frontPlacement === "front_chest"
                            ? "front_chest"
                            : "fr",
                    design_link: product.frontDesignUrl,
                    mockup_link: frontMockupUrl
                });
            }

            // 2. Add back design if backPlacement is not 'none' and backDesignUrl exists
            if (product.backPlacement !== "none" && product.backDesignUrl) {
                designsForThisProduct.push({
                    design_code: `ORD_${item.productId.slice(-6)}_bk`,
                    width_inches: "10",
                    height_inches: "12",
                    placement_sku: "bk",
                    design_link: product.backDesignUrl,
                    mockup_link: backMockupUrl
                });
            }

            // 3. Push the line item with the constructed designs array (which could be empty)

            // Validate that at least one design is present if print_type_id is 1
            if (designsForThisProduct.length === 0 && product.frontPlacement === "none" && product.backPlacement === "none") {
                // If both placements are 'none', it's a no-print product and Qikink can handle it as a plain product.
                // However, if print_type_id is 1, a design is expected.
                // For now, we will assume if both are 'none', it's intentional for no prints and we won't throw an error here,
                // but if print_type_id was truly required for a print, we'd adjust.
                // Qikink API generally accepts products without designs if `print_type_id` is 0 or if it's a plain product.
                // Here, `print_type_id: 1` implies a printed item. If no designs are found and it's explicitly a printed item,
                // this indicates an issue.
                // Given the current structure, if designsForThisProduct is empty due to "none" placements,
                // but `print_type_id` is 1, this is problematic.
                // Refactored to catch cases where a product is marked as printed (print_type_id: 1) but has no designs.
                // If a product has no designs and both placements are "none", it effectively means no printing is required.
                // Qikink might reject a `print_type_id: 1` item with an empty `designs` array.
                // Let's explicitly check if designs are truly missing when they should be present.
                // For simplicity, if designsForThisProduct is empty, we'll throw an error if print_type_id is 1.
                // If we want to support non-printed items, `print_type_id` should be conditional (0 for non-printed).
                // Assuming `print_type_id: 1` means a print is always expected.
                return res.status(400).json({ message: `Product ${product.name} (ID: ${product._id}) has no print placement selected and cannot be ordered with print_type_id: 1.` });
            }
            
            lineItems.push({
                search_from_my_products: 0,
                quantity: item.quantity,
                print_type_id: 1, 
                price: effectivePrice.toString(),
                sku: selectedVariantId,
                designs: designsForThisProduct
            });
        }

        // Create Order in MongoDB
        const newOrder = new Order({
            user: req.user._id,
            products: orderProducts,
            shippingAddress,
            paymentId: razorpayPaymentId,
            razorpayOrderId,
            totalAmount,
            status: "confirmed"
        });

        const savedOrder = await newOrder.save();

        // Fulfill via Qikink API (order creation)
        try {
            const headers = await getQikinkHeaders();

            const qikinkResponse = await axios.post(
                "https://sandbox.qikink.com/api/order/create",
                {
                    order_number: savedOrder._id.toString(),
                    qikink_shipping: "1",
                    gateway: "Prepaid",
                    total_order_value: savedOrder.totalAmount.toString(),
                    line_items: lineItems,
                    shipping_address: {
                        first_name: shippingAddress.fullName,
                        last_name: "",
                        address1: shippingAddress.address,
                        phone: shippingAddress.phone,
                        email: shippingAddress.email,
                        city: shippingAddress.city,
                        zip: shippingAddress.pincode,
                        province: shippingAddress.state,
                        country_code: "IN"
                    }
                },
                {
                    headers,
                }
            );

            savedOrder.qikinkOrderId = qikinkResponse.data?.order_id;
            await savedOrder.save();

            res.status(201).json({ success: true, order: savedOrder });
        } catch (qikinkError) {
            console.error("Qikink Fulfillment Error:", qikinkError.response?.data || qikinkError.message);
            // Even if Qikink fails, we return the local order as confirmed because payment was successful
            res.status(201).json({
                success: true,
                order: savedOrder,
                message: "Payment verified but Qikink fulfillment failed. Admin will process manually."
            });
        }

    } catch (error) {
        console.error("Verification/Fulfillment Error:", error);
        res.status(500).json({ message: "Error verifying payment", error: error.message });
    }
});

// @route   GET /api/order/my-orders
// @desc    Get current user's orders
router.get("/my-orders", protect, async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id })
            .populate("products.product")
            .sort({ createdAt: -1 });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: "Error fetching orders", error: error.message });
    }
});

// @route   GET /api/order/track/:orderId
// @desc    Track order status from Qikink
router.get("/track/:orderId", protect, async (req, res) => {
    try {
        const order = await Order.findById(req.params.orderId).populate("products.product");
        if (!order) {
            return res.status(404).json({ message: "Order not found" });
        }

        if (order.qikinkOrderId) {
            const headers = await getQikinkHeaders();
            const qikinkResponse = await axios.get(
                `https://sandbox.qikink.com/api/order?id=${order.qikinkOrderId}`,
                {
                    headers,
                }
            );

            const data = qikinkResponse.data || {};

            return res.json({
                order,
                status: data.status || data.order?.status || order.status,
                tracking_link: data.shipping?.tracking_link || null,
            });
        }

        res.json({ order, message: "Qikink order ID not available for tracking" });
    } catch (error) {
        console.error("Tracking Error (Qikink):", error);
        res.status(500).json({ message: "Error tracking order", error: error.message });
    }
});

module.exports = router;
