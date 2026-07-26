const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    },
    products: [{
        product: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Product'
        },
        size: String,
        quantity: Number,
        price: Number
    }],
    shippingAddress: {
        fullName: String,
        email: String,
        phone: String,
        address: String,
        city: String,
        state: String,
        pincode: String
    },
    paymentId: {
        type: String
    },
    razorpayOrderId: {
        type: String
    },
    qikinkOrderId: {
        type: String
    },
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'printed', 'shipped', 'delivered'],
        default: 'pending'
    },
    totalAmount: {
        type: Number
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Order', orderSchema);
