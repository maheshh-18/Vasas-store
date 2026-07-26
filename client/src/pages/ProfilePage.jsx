import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { User, Package, Calendar, MapPin, ChevronRight, ShoppingBag } from 'lucide-react';

const ProfilePage = () => {
    const { user, token, logout } = useAuth();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/order/my-orders', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setOrders(res.data);
            } catch (err) {
                console.error('Failed to fetch orders', err);
            } finally {
                setLoading(false);
            }
        };
        if (token) fetchOrders();
    }, [token]);

    const getStatusColor = (status) => {
        switch (status) {
            case 'delivered': return 'text-green-500 bg-green-500/10 border-green-500/20';
            case 'shipped': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
            case 'printed': return 'text-purple-500 bg-purple-500/10 border-purple-500/20';
            case 'confirmed': return 'text-primary-gold bg-primary-gold/10 border-primary-gold/20';
            default: return 'text-text-light/40 bg-white/5 border-white/10';
        }
    };

    return (
        <div className="min-h-screen pt-24 pb-12 px-4 max-w-5xl mx-auto">
            {/* Header / User Info */}
            <div className="bg-card-bg p-8 rounded-3xl border border-[#222] mb-12 flex flex-col md:flex-row items-center gap-8 shadow-xl">
                <div className="w-24 h-24 bg-[#111] rounded-full flex items-center justify-center border-4 border-primary-gold/20 relative overflow-hidden">
                    {user?.avatar ? (
                        <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                    ) : (
                        <User size={40} className="text-primary-gold" />
                    )}
                </div>
                <div className="flex-grow text-center md:text-left">
                    <h1 className="text-4xl font-bebas text-text-light tracking-wide uppercase mb-1">{user?.name}</h1>
                    <p className="text-text-light/40 font-inter mb-4">{user?.email}</p>
                    <div className="flex flex-wrap justify-center md:justify-start gap-4">
                        <span className="bg-primary-gold/10 border border-primary-gold/20 text-primary-gold text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest">
                            {user?.role === 'admin' ? 'ADMIN ACCESS' : 'PREMIUM CUSTOMER'}
                        </span>
                        <button onClick={logout} className="text-[10px] font-bold text-accent-saffron uppercase tracking-widest hover:underline decoration-accent-saffron/30">Sign Out</button>
                    </div>
                </div>
                {user?.role === 'admin' && (
                    <Link to="/admin" className="bg-primary-gold text-background font-bold px-6 py-3 rounded-xl uppercase tracking-widest text-sm shadow-lg shadow-primary-gold/20 hover:scale-105 transition-transform">
                        Admin Panel
                    </Link>
                )}
            </div>

            {/* Orders Section */}
            <div>
                <div className="flex items-center gap-3 mb-8">
                    <Package className="text-primary-gold" size={28} />
                    <h2 className="text-3xl font-bebas text-text-light tracking-wide uppercase">My Orders</h2>
                </div>

                {loading ? (
                    <div className="flex flex-col gap-4">
                        {[1, 2].map(i => <div key={i} className="h-40 bg-card-bg rounded-2xl animate-pulse border border-[#222]"></div>)}
                    </div>
                ) : orders.length > 0 ? (
                    <div className="flex flex-col gap-6">
                        {orders.map((order) => (
                            <div key={order._id} className="bg-card-bg p-6 rounded-2xl border border-[#1a1a1a] hover:border-primary-gold/30 transition-colors shadow-lg">
                                <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                                    <div className="flex flex-col gap-1">
                                        <span className="text-[10px] text-text-light/20 font-bold uppercase tracking-widest">Order ID</span>
                                        <span className="text-xs font-mono text-text-light/60">{order._id}</span>
                                    </div>
                                    <div className="flex flex-col gap-1 text-right">
                                        <span className="text-[10px] text-text-light/20 font-bold uppercase tracking-widest">Date</span>
                                        <span className="text-xs text-text-light/60 font-medium">{new Date(order.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <div className={`px-4 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-widest ${getStatusColor(order.status)}`}>
                                        {order.status}
                                    </div>
                                </div>

                                <div className="flex flex-col md:flex-row justify-between items-end gap-6 pt-6 border-t border-[#1a1a1a]">
                                    <div className="flex -space-x-3 overflow-hidden">
                                        {order.products.slice(0, 4).map((p, idx) => (
                                            <div key={idx} className="w-12 h-12 rounded-lg border-2 border-card-bg bg-[#111] overflow-hidden">
                                                <img src={p.product?.frontMockupUrl} alt="product" className="w-full h-full object-cover" />
                                            </div>
                                        ))}
                                        {order.products.length > 4 && (
                                            <div className="w-12 h-12 rounded-lg border-2 border-card-bg bg-[#111] flex items-center justify-center text-[10px] font-bold text-primary-gold">
                                                +{order.products.length - 4}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto">
                                        <div className="text-right">
                                            <span className="text-[10px] text-text-light/20 font-bold uppercase tracking-widest block mb-1">Total Amount</span>
                                            <span className="text-xl font-bold text-primary-gold">₹{order.totalAmount.toLocaleString('en-IN')}</span>
                                        </div>
                                        <button 
                                            onClick={() => navigate(`/track/${order._id}`)}
                                            className="w-full md:w-auto bg-[#0a0a0a] border border-[#222] hover:border-primary-gold text-text-light font-bold px-6 py-3 rounded-xl uppercase tracking-widest text-xs transition-all flex items-center justify-center gap-2"
                                        >
                                            Track Order
                                            <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 bg-card-bg rounded-3xl border border-dashed border-[#222]">
                        <ShoppingBag size={48} className="text-text-light/10 mx-auto mb-4" />
                        <p className="text-xl font-bebas text-text-light/30 tracking-widest uppercase">No orders found yet</p>
                        <Link to="/" className="text-primary-gold text-sm font-bold uppercase tracking-widest mt-4 inline-block hover:underline">Start Shopping</Link>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ProfilePage;
