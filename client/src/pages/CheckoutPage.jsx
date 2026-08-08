import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CreditCard, Lock, ShieldCheck, ChevronRight } from 'lucide-react';

const CheckoutPage = () => {
    const { cartItems, totalAmount, clearCart } = useCart();
    const { user, token } = useAuth();
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        fullName: user?.name || '',
        email: user?.email || '',
        phone: '',
        address: '',
        city: '',
        state: '',
        pincode: ''
    });

    useEffect(() => {
        if (cartItems.length === 0) {
            navigate('/cart');
        }
    }, [cartItems, navigate]);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const loadRazorpayScript = () => {
        return new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.body.appendChild(script);
        });
    };

    const handlePayment = async (e) => {
        e.preventDefault();

        // Basic validation
        if (!formData.phone || !formData.address || !formData.pincode) {
            return alert('Please fill all shipping details');
        }
        let paymentFailed = false;
        const scriptLoaded = await loadRazorpayScript();
        if (!scriptLoaded) {
            return alert('Razorpay SDK failed to load. Are you online?');
        }

        try {
            // 1. Create Razorpay Order on server
            const orderRes = await axios.post('http://localhost:5000/api/order/create-razorpay-order', {
                amount: totalAmount
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            const { id: razorpayOrderId, amount, currency } = orderRes.data;

            // 2. Open Razorpay Checkout Popup
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_SmPp4QIQx26KLw', // Fallback for dev
                amount,
                currency,
                name: "Vāsas",
                description: "Purchase of Premium Apparel",
                order_id: razorpayOrderId,
                handler: async (response) => {
                    try {
                        const verifyRes = await axios.post('http://localhost:5000/api/order/verify-and-fulfill', {
                            razorpayPaymentId: response.razorpay_payment_id,
                            razorpayOrderId: response.razorpay_order_id,
                            razorpaySignature: response.razorpay_signature,
                            products: cartItems,
                            shippingAddress: formData
                        }, {
                            headers: { Authorization: `Bearer ${token}` }
                        });

                        if (verifyRes.data.success) {
                            clearCart();
                            navigate(`/order-confirmation/${verifyRes.data.order._id}`);
                        }
                    } catch (error) {
                        console.error('Verification failed', error);
                        alert('Order fulfillment failed. Please contact support.');
                    }
                },
                prefill: {
                    name: formData.fullName,
                    email: formData.email,
                    contact: formData.phone
                },
                theme: { color: "#C9A84C" },
                modal: {
    ondismiss: () => {
         if (!paymentFailed) {
        alert('Payment was cancelled. Your cart is still saved — you can try again anytime.');
     }
   }
}
            };

            const rzp = new window.Razorpay(options);

            rzp.on('payment.failed', (response) => {
                paymentFailed = true;
    console.error('Payment failed:', response.error);
    alert(`Payment failed: ${response.error.description || 'Please try again or use a different payment method.'}`);
});
            rzp.open();

        } catch (error) {
            console.error('Order creation failed', error);
            alert('Could not initiate payment. Please try again.');
        }
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 max-w-7xl mx-auto">
            <h1 className="text-5xl font-bebas text-text-light mb-12 tracking-tight uppercase">Checkout</h1>

            <form onSubmit={handlePayment} className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                {/* Left: Shipping Form */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="bg-card-bg p-8 rounded-3xl border border-[#222]">
                        <h2 className="text-2xl font-bebas text-text-light mb-8 flex items-center gap-2 uppercase tracking-wide">
                            <CreditCard className="text-primary-gold" />
                            Shipping Information
                        </h2>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Full Name</label>
                                <input required name="fullName" value={formData.fullName} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Email</label>
                                <input required type="email" name="email" value={formData.email} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Phone Number</label>
                                <input required type="tel" name="phone" value={formData.phone} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Pincode</label>
                                <input required name="pincode" value={formData.pincode} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="md:col-span-2 flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">Full Address</label>
                                <textarea required name="address" rows="3" value={formData.address} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all resize-none"></textarea>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">City</label>
                                <input required name="city" value={formData.city} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                            <div className="flex flex-col gap-2">
                                <label className="text-[10px] uppercase font-bold text-text-light/40 tracking-widest ml-1">State</label>
                                <input required name="state" value={formData.state} onChange={handleInputChange} className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 text-text-light focus:border-primary-gold outline-none transition-all" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right: Order Summary */}
                <div className="flex flex-col gap-4 sticky top-32">
                    <div className="bg-card-bg p-8 rounded-3xl border border-[#222]">
                        <h2 className="text-2xl font-bebas text-text-light mb-6 uppercase tracking-wider">Order Items</h2>
                        <div className="flex flex-col gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                            {cartItems.map(item => (
                                <div key={`${item.productId}-${item.size}-${item.selectedColorIndex ?? 0}`} className="flex gap-4 items-center">
                                    <div className="w-12 h-12 bg-[#111] rounded-lg overflow-hidden border border-[#222] flex-shrink-0">
                                        <img src={item.frontMockupUrl || item.displayImageUrl} alt={item.name} className="w-full h-full object-cover" />
                                    </div>
                                    <div className="flex-grow min-w-0">
                                        <p className="text-xs font-bold text-text-light uppercase truncate">{item.name}</p>
                                        <p className="text-[10px] text-text-light/40 uppercase font-bold">Qty: {item.quantity} | Size: {item.size} | Color: {item.selectedColorName || 'Default'}</p>
                                    </div>
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-bold text-primary-gold">₹{item.price}</span>
                                        {item.product?.originalPrice && item.product?.discountedPrice && (
                                            <span className="text-xs text-text-light/40 line-through">₹{item.product.originalPrice}</span>
                                        )}
                                        {item.product?.discountedPrice && item.product?.originalPrice && (
                                            <span className="text-[10px] font-bold bg-green-500 text-white px-2 py-0.5 rounded-full">
                                                {Math.round((1 - item.product.discountedPrice / item.product.originalPrice) * 100)}% OFF
                                            </span>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="h-px bg-[#1a1a1a] my-6"></div>
                        
                        <div className="flex justify-between items-center text-xl font-bold">
                            <span className="text-text-light/60 text-sm uppercase font-bebas tracking-widest">Total Amount</span>
                            <span className="text-primary-gold font-inter">₹{totalAmount.toLocaleString('en-IN')}</span>
                        </div>

                        <button 
                            type="submit"
                            className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-4 rounded-xl mt-8 flex items-center justify-center gap-2 uppercase tracking-widest transition-all shadow-lg shadow-primary-gold/10"
                        >
                            Pay Now ₹{totalAmount.toLocaleString('en-IN')}
                            <ChevronRight size={20} />
                        </button>

                        <div className="mt-6 flex flex-col gap-3">
                            <div className="flex items-center gap-2 text-[10px] text-text-light/40 uppercase font-bold tracking-widest">
                                <Lock size={12} className="text-primary-gold" />
                                <span>SSL Encrypted Checkout</span>
                            </div>
                            <div className="flex items-center gap-2 text-[10px] text-text-light/40 uppercase font-bold tracking-widest">
                                <ShieldCheck size={12} className="text-primary-gold" />
                                <span>100% Secure Payments</span>
                            </div>
                        </div>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default CheckoutPage;
