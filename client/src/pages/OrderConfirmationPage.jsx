import React, { useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { CheckCircle, Truck, ShoppingCart, MessageCircle, ChevronRight } from 'lucide-react';
import confetti from 'canvas-confetti';

const OrderConfirmationPage = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        // Celebrate success!
        const duration = 3 * 1000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

        const randomInRange = (min, max) => Math.random() * (max - min) + min;

        const interval = setInterval(() => {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
            confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
        }, 250);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 flex flex-col items-center justify-center">
            <div className="max-w-2xl w-full bg-card-bg rounded-3xl border border-[#222] p-12 text-center flex flex-col items-center gap-8 shadow-2xl shadow-primary-gold/5">
                {/* Success Icon */}
                <div className="w-24 h-24 bg-primary-gold/10 rounded-full flex items-center justify-center text-primary-gold animate-bounce">
                    <CheckCircle size={60} />
                </div>

                <div className="flex flex-col gap-2">
                    <h1 className="text-6xl font-bebas text-text-light tracking-tight uppercase">Order Placed Successfully!</h1>
                    <p className="text-text-light/60 font-inter">Thank you for choosing Vāsas—where style meets soul. Your order is being prepared for fulfillment.</p>
                </div>

                {/* Order ID Box */}
                <div className="bg-[#0a0a0a] border border-[#222] px-6 py-3 rounded-xl">
                    <span className="text-[10px] text-text-light/40 uppercase font-bold tracking-widest block mb-1">Order ID</span>
                    <span className="text-primary-gold font-mono font-bold tracking-wider">{orderId}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
                    <div className="bg-[#111] border border-[#222] p-4 rounded-2xl flex items-center gap-4">
                        <Truck className="text-primary-gold" size={24} />
                        <div className="text-left">
                            <p className="text-[10px] text-text-light/40 uppercase font-bold">Estimated Delivery</p>
                            <p className="text-sm text-text-light font-bold">5-7 Business Days</p>
                        </div>
                    </div>
                    <div className="bg-[#111] border border-[#222] p-4 rounded-2xl flex items-center gap-4">
                        <MessageCircle className="text-accent-saffron" size={24} />
                        <div className="text-left">
                            <p className="text-[10px] text-text-light/40 uppercase font-bold">Need Help?</p>
                            <a href="https://wa.me/919999999999" target="_blank" className="text-sm text-text-light font-bold hover:text-primary-gold transition-colors underline decoration-primary-gold/30">WhatsApp Support</a>
                        </div>
                    </div>
                </div>

                <div className="flex flex-col gap-4 w-full mt-4">
                    <button 
                        onClick={() => navigate(`/track/${orderId}`)}
                        className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-4 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest transition-all"
                    >
                        <Truck size={20} />
                        Track Your Order
                    </button>
                    <Link 
                        to="/" 
                        className="w-full border-2 border-[#222] hover:border-primary-gold text-text-light font-bold py-4 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest transition-all"
                    >
                        <ShoppingCart size={20} />
                        Continue Shopping
                        <ChevronRight size={18} />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default OrderConfirmationPage;
