import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Minus, Plus, ShoppingBag, ChevronRight, ChevronLeft, Lock } from 'lucide-react';

const CartPage = () => {
    const { cartItems, removeFromCart, updateQuantity, totalAmount, totalItems, comboResult } = useCart();
    const navigate = useNavigate();

    const subtotal = totalAmount;
    const finalTotal = (subtotal || 0) - (comboResult?.saving || 0);

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center px-4">
                <div className="bg-card-bg p-12 rounded-3xl border border-[#222] flex flex-col items-center gap-6 max-w-md w-full text-center">
                    <div className="w-20 h-20 bg-[#1a1a1a] rounded-full flex items-center justify-center text-primary-gold">
                        <ShoppingBag size={40} />
                    </div>
                    <h2 className="text-4xl font-bebas text-text-light uppercase tracking-wide">Your cart is empty</h2>
                    <p className="text-text-light/60 font-inter">Your cart is empty. Discover pieces where style meets soul.</p>
                    <Link to="/" className="w-full bg-primary-gold text-background font-bold py-4 rounded-xl flex items-center justify-center gap-2 uppercase tracking-widest transition-transform hover:scale-105">
                        <ChevronLeft size={20} />
                        Continue Shopping
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 max-w-7xl mx-auto">
            <h1 className="text-5xl font-bebas text-text-light mb-12 tracking-tight uppercase">Your Shopping Cart ({totalItems})</h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                {/* Left: Cart Items */}
                <div className="lg:col-span-2 flex flex-col gap-4">
                    {cartItems.map((item) => (
                        <div key={`${item.productId}-${item.size}-${item.selectedColorIndex ?? 0}`} className="bg-card-bg p-4 rounded-2xl border border-[#1a1a1a] flex gap-6 items-center">
                            <div className="w-24 h-24 bg-[#111] rounded-xl overflow-hidden flex-shrink-0 border border-[#222]">
                                <img src={item.frontMockupUrl || item.displayImageUrl} alt={item.name} className="w-full h-full object-cover" />
                            </div>
                            
                            <div className="flex-grow flex flex-col gap-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-xl font-bebas text-text-light tracking-wide uppercase">{item.name}</h3>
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
                                <p className="text-xs text-text-light/40 font-bold uppercase tracking-widest">Size: {item.size} · Color: {item.selectedColorName || 'Default'}</p>
                                
                                <div className="flex justify-between items-center mt-3">
                                    <div className="flex items-center gap-4 bg-[#0a0a0a] border border-[#222] rounded-lg p-1">
                                        <button 
                                            onClick={() => updateQuantity(item.productId, item.size, item.selectedColorIndex ?? 0, item.quantity - 1)}
                                            className="p-1 hover:text-primary-gold transition-colors text-text-light/60"
                                        >
                                            <Minus size={16} />
                                        </button>
                                        <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                                        <button 
                                            onClick={() => updateQuantity(item.productId, item.size, item.selectedColorIndex ?? 0, item.quantity + 1)}
                                            className="p-1 hover:text-primary-gold transition-colors text-text-light/60"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>
                                    <button 
                                        onClick={() => removeFromCart(item.productId, item.size, item.selectedColorIndex ?? 0)}
                                        className="text-accent-saffron/60 hover:text-accent-saffron p-2 transition-colors"
                                    >
                                        <Trash2 size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Right: Order Summary */}
                <div className="bg-card-bg p-8 rounded-3xl border border-[#222] sticky top-32">
                    <h2 className="text-2xl font-bebas text-text-light mb-6 uppercase tracking-wider">Order Summary</h2>
                    
                    <div className="flex flex-col gap-4 text-sm font-inter">
                        <div className="flex justify-between text-text-light/60">
                            <span>Subtotal</span>
                            <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                        <div className="flex justify-between text-text-light/60">
                            <span>Shipping</span>
                            <span className="text-primary-gold font-bold uppercase text-[10px] tracking-widest px-2 py-0.5 border border-primary-gold/30 rounded bg-primary-gold/5">Free</span>
                        </div>
                        <div className="h-px bg-[#1a1a1a] my-2"></div>
                        {comboResult?.applied && (
                            <div className="flex items-center justify-between rounded-xl border border-primary-gold/30 bg-primary-gold/10 px-4 py-3 mb-3">
                                <span className="font-inter text-sm font-bold text-primary-gold">
                                    🎉 Combo deal applied!
                                </span>
                                <span className="font-inter text-sm font-bold text-primary-gold">
                                    -₹{comboResult.saving.toLocaleString('en-IN')}
                                </span>
                            </div>
                        )}
                        <div className="flex justify-between text-xl font-bold text-text-light">
                            <span>Total</span>
                            <span className="text-primary-gold">₹{finalTotal.toLocaleString('en-IN')}</span>
                        </div>
                    </div>

                    <button 
                        onClick={() => navigate('/checkout')}
                        className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-4 rounded-xl mt-8 flex items-center justify-center gap-2 uppercase tracking-widest transition-all"
                    >
                        Proceed to Checkout
                        <ChevronRight size={20} />
                    </button>

                    <div className="mt-6 flex flex-col gap-3">
                        <div className="flex items-center justify-center gap-2 text-[10px] text-text-light/40 uppercase font-bold tracking-widest">
                            <Lock size={12} className="text-primary-gold" />
                            <span>Safe & Secure Payments</span>
                        </div>
                        <div className="text-[10px] text-text-light/30 text-center uppercase tracking-widest">
                            <span>Powered by Razorpay</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CartPage;
