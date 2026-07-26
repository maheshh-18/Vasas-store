import React, { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ShoppingCart, User, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ANNOUNCEMENT = 'Free Shipping on All Orders | New Drops Every Week | Vāsas — Where Style Meets Soul';

const Navbar = () => {
    const { user, logout } = useAuth();
    const { totalItems } = useCart();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const shop = searchParams.get('shop');
    const onHome = location.pathname === '/';
    const brandGold = '#E6C176';

    const shopActive = (g) => onHome && (g === 'all' ? !shop || shop === 'all' : shop === g);

    return (
        <header className="sticky top-0 z-[200] w-full">
            {/* Announcement marquee */}
            <div
                className="relative overflow-hidden border-b border-black/20 py-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white md:text-xs"
                style={{ backgroundColor: '#E8572A' }}
            >
                <div className="vasas-announcement-track whitespace-nowrap">
                    <span className="inline-block px-8">{ANNOUNCEMENT}</span>
                    <span className="inline-block px-8" aria-hidden="true">
                        {ANNOUNCEMENT}
                    </span>
                </div>
            </div>

            {/* Glass navbar */}
            <nav
                className="relative border-b border-[rgba(201,168,76,0.2)] px-4 py-3 backdrop-blur-[20px]"
                style={{ backgroundColor: 'rgba(10,10,10,0.7)' }}
            >
                <div className="mx-auto flex max-w-7xl items-center justify-between">
                    <Link
                        to="/"
                        className="group flex items-center gap-3"
                        onClick={() => setIsMenuOpen(false)}
                        aria-label="VĀSAS home"
                    >
                        <div className="bg-[#c9a84c] rounded-xl w-10 h-10 flex items-center justify-center">
                            <span className="font-bebas text-3xl font-bold text-black leading-none">V</span>
                        </div>
                        <div className="flex flex-col">
                            <span className="font-bebas text-xl text-text-light">VĀSAS</span>
                            <span className="text-[8px] tracking-widest text-text-light/50">WHERE STYLE MEETS SOUL</span>
                        </div>
                    </Link>

                    <div className="hidden items-center gap-10 md:flex">
                        <Link
                            to="/"
                            className={`text-xs font-semibold uppercase tracking-[0.25em] transition-colors ${
                                location.pathname === '/' ? 'text-primary-gold' : 'text-text-light/80 hover:text-primary-gold'
                            }`}
                        >
                            Home
                        </Link>
                        <Link
                            to="/about"
                            className={`text-xs font-semibold uppercase tracking-[0.25em] transition-colors ${
                                location.pathname === '/about'
                                    ? 'text-primary-gold'
                                    : 'text-text-light/80 hover:text-primary-gold'
                            }`}
                        >
                            About
                        </Link>
                    </div>

                    <div className="hidden items-center gap-5 md:flex">
                        <div className="flex rounded-full border border-primary-gold/30 bg-black/30 p-0.5">
                            <Link
                                to="/?shop=men"
                                className={`rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-all ${
                                    shopActive('men') ? 'bg-primary-gold text-background' : 'text-text-light/70 hover:text-primary-gold'
                                }`}
                            >
                                Men
                            </Link>
                            <Link
                                to="/?shop=women"
                                className={`rounded-full px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest transition-all ${
                                    shopActive('women') ? 'bg-primary-gold text-background' : 'text-text-light/70 hover:text-primary-gold'
                                }`}
                            >
                                Women
                            </Link>
                        </div>

                        <Link
                            to="/cart"
                            className="relative text-text-light transition-colors hover:text-primary-gold"
                            aria-label="Cart"
                        >
                            <ShoppingCart size={24} strokeWidth={1.75} />
                            {totalItems > 0 && (
                                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full border border-primary-gold/40 bg-accent-saffron px-1 text-[10px] font-bold text-white">
                                    {totalItems}
                                </span>
                            )}
                        </Link>

                        {user ? (
                            <div className="flex items-center gap-3">
                                <Link
                                    to="/profile"
                                    className="text-text-light transition-colors hover:text-primary-gold"
                                    aria-label="Profile"
                                >
                                    <User size={24} strokeWidth={1.75} />
                                </Link>
                                <button
                                    type="button"
                                    onClick={logout}
                                    className="text-[10px] font-bold uppercase tracking-widest text-accent-saffron hover:text-accent-saffron/80"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <Link
                                to="/login"
                                className="text-text-light transition-colors hover:text-primary-gold"
                                aria-label="Login"
                            >
                                <User size={24} strokeWidth={1.75} />
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center gap-4 md:hidden">
                        <Link to="/cart" className="relative text-text-light" aria-label="Cart">
                            <ShoppingCart size={24} />
                            {totalItems > 0 && (
                                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent-saffron px-1 text-[9px] font-bold text-white">
                                    {totalItems}
                                </span>
                            )}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-text-light"
                            aria-label="Menu"
                        >
                            {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
                        </button>
                    </div>
                </div>

                {isMenuOpen && (
                    <div
                        className="absolute left-0 top-full z-[150] w-full border-b border-[rgba(201,168,76,0.2)] px-4 py-6 backdrop-blur-[20px] md:hidden"
                        style={{ backgroundColor: 'rgba(10,10,10,0.92)' }}
                    >
                        <div className="mx-auto flex max-w-7xl flex-col gap-5">
                            <Link
                                to="/"
                                className="font-bebas text-2xl tracking-widest text-text-light"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                Home
                            </Link>
                            <Link
                                to="/about"
                                className="font-bebas text-2xl tracking-widest text-text-light"
                                onClick={() => setIsMenuOpen(false)}
                            >
                                About
                            </Link>
                            <div className="flex gap-2">
                                <Link
                                    to="/?shop=men"
                                    className="flex-1 rounded-xl border border-primary-gold/40 py-3 text-center font-bebas text-lg text-primary-gold"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Men
                                </Link>
                                <Link
                                    to="/?shop=women"
                                    className="flex-1 rounded-xl border border-primary-gold/40 py-3 text-center font-bebas text-lg text-primary-gold"
                                    onClick={() => setIsMenuOpen(false)}
                                >
                                    Women
                                </Link>
                            </div>
                            <div className="flex items-center justify-between border-t border-white/10 pt-4">
                                {user ? (
                                    <>
                                        <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="text-text-light">
                                            Profile
                                        </Link>
                                        <button
                                            type="button"
                                            className="text-accent-saffron"
                                            onClick={() => {
                                                logout();
                                                setIsMenuOpen(false);
                                            }}
                                        >
                                            Logout
                                        </button>
                                    </>
                                ) : (
                                    <Link to="/login" onClick={() => setIsMenuOpen(false)} className="font-bold text-primary-gold">
                                        Login
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </nav>
        </header>
    );
};

export default Navbar;
