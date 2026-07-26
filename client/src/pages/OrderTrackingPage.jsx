import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Truck, Package, Printer, CheckCircle, MapPin, MessageCircle, ChevronLeft } from 'lucide-react';

const OrderTrackingPage = () => {
    const { orderId } = useParams();
    const { token } = useAuth();
    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTracking = async () => {
            try {
                const res = await axios.get(`http://localhost:5000/api/order/track/${orderId}`, {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrderData(res.data);
            } catch (err) {
                console.error('Failed to fetch tracking', err);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchTracking();
    }, [orderId, token]);

    if (loading) return <div className="min-h-screen flex items-center justify-center text-primary-gold">Loading...</div>;
    if (!orderData) return <div className="min-h-screen flex items-center justify-center text-text-light">Order not found</div>;

    const { order, printfulStatus } = orderData;
    
    // Status Logic
    const steps = [
        { id: 'pending', label: 'Order Placed', icon: Package },
        { id: 'confirmed', label: 'Confirmed', icon: CheckCircle },
        { id: 'printed', label: 'In Production', icon: Printer },
        { id: 'shipped', label: 'Dispatched', icon: Truck },
    ];

    const getCurrentStep = () => {
        const statusMap = {
            'pending': 0,
            'confirmed': 1,
            'printed': 2,
            'shipped': 3,
            'delivered': 3
        };
        return statusMap[order.status] || 0;
    };

    const currentStepIndex = getCurrentStep();

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 max-w-4xl mx-auto">
            <Link to="/profile" className="mb-8 text-text-light/40 hover:text-primary-gold flex items-center gap-1 transition-colors uppercase text-sm font-bold">
                <ChevronLeft size={18} /> Back to Profile
            </Link>

            <div className="bg-card-bg rounded-3xl border border-[#222] overflow-hidden shadow-2xl">
                {/* Header */}
                <div className="bg-[#111] p-8 border-b border-[#222] flex flex-wrap justify-between items-center gap-6">
                    <div>
                        <h1 className="text-4xl font-bebas text-text-light tracking-wide uppercase mb-1">Track Order</h1>
                        <p className="text-xs font-mono text-text-light/40">ID: {order._id}</p>
                    </div>
                    <div className="text-right">
                        <span className="text-[10px] text-text-light/20 font-bold uppercase tracking-widest block mb-1">Current Status</span>
                        <span className="text-xl font-bold text-primary-gold uppercase tracking-widest">{order.status}</span>
                    </div>
                </div>

                {/* Timeline */}
                <div className="p-12 border-b border-[#222]">
                    <div className="relative flex justify-between items-start">
                        {/* Connecting Line */}
                        <div className="absolute top-7 left-0 w-full h-1 bg-[#1a1a1a] z-0"></div>
                        <div 
                            className="absolute top-7 left-0 h-1 bg-primary-gold transition-all duration-1000 ease-out z-0" 
                            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                        ></div>

                        {steps.map((step, idx) => {
                            const Icon = step.icon;
                            const isCompleted = idx <= currentStepIndex;
                            const isCurrent = idx === currentStepIndex;

                            return (
                                <div key={step.id} className="relative z-10 flex flex-col items-center gap-4">
                                    <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 transition-all duration-500 ${
                                        isCompleted 
                                        ? 'bg-primary-gold border-background text-background shadow-lg shadow-primary-gold/20' 
                                        : 'bg-background border-[#1a1a1a] text-[#222]'
                                    }`}>
                                        <Icon size={24} />
                                    </div>
                                    <span className={`text-[10px] font-bold uppercase tracking-widest text-center max-w-[80px] ${
                                        isCompleted ? 'text-primary-gold' : 'text-text-light/20'
                                    }`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2">
                    <div className="p-8 border-b md:border-b-0 md:border-r border-[#222]">
                        <div className="flex items-center gap-2 mb-6">
                            <MapPin className="text-primary-gold" size={20} />
                            <h3 className="text-xl font-bebas text-text-light tracking-wide uppercase">Shipping To</h3>
                        </div>
                        <div className="space-y-1 text-sm text-text-light/60 font-inter">
                            <p className="font-bold text-text-light">{order.shippingAddress.fullName}</p>
                            <p>{order.shippingAddress.address}</p>
                            <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.pincode}</p>
                            <p className="pt-2">{order.shippingAddress.phone}</p>
                        </div>
                    </div>

                    <div className="p-8 bg-[#0a0a0a]/50">
                        <div className="flex items-center gap-2 mb-6">
                            <Package className="text-primary-gold" size={20} />
                            <h3 className="text-xl font-bebas text-text-light tracking-wide uppercase">Order Summary</h3>
                        </div>
                        <div className="space-y-4 max-h-[200px] overflow-y-auto pr-2 custom-scrollbar">
                            {order.products.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-center text-sm">
                                    <div className="flex gap-3 items-center">
                                        <div className="w-10 h-10 rounded bg-[#111] overflow-hidden border border-[#222]">
                                            <img src={item.product?.frontMockupUrl} alt="" className="w-full h-full object-cover" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-text-light text-xs uppercase truncate max-w-[150px]">{item.product?.name}</p>
                                            <p className="text-[10px] text-text-light/30 uppercase font-bold">Qty: {item.quantity} | Size: {item.size}</p>
                                        </div>
                                    </div>
                                    <span className="font-bold text-primary-gold">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                                </div>
                            ))}
                        </div>
                        <div className="h-px bg-[#1a1a1a] my-4"></div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-text-light/30 uppercase tracking-widest">Grand Total</span>
                            <span className="text-xl font-bold text-primary-gold">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                        </div>
                    </div>
                </div>

                {/* Footer Action */}
                <div className="bg-[#111] p-6 flex justify-center">
                    <a 
                        href="https://wa.me/919999999999" 
                        target="_blank"
                        className="flex items-center gap-2 text-xs font-bold text-accent-saffron uppercase tracking-widest hover:underline decoration-accent-saffron/30"
                    >
                        <MessageCircle size={16} />
                        Need Assistance? Chat with us
                    </a>
                </div>
            </div>
        </div>
    );
};

export default OrderTrackingPage;
