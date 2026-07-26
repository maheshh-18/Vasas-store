import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import {
    ShoppingCart,
    ChevronDown,
    Star,
    MessageCircle,
} from 'lucide-react';
import { useCart } from '../context/CartContext';

/** lucide-react@1.x has no `Instagram` export — brand glyph for links */
function InstagramIcon({ size = 24, className = '' }) {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden
        >
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
    );
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const MARQUEE_STRIP = 'FREE SHIPPING ON ALL ORDERS • NEW DROPS EVERY WEEK • VĀSAS — WHERE STYLE MEETS SOUL • ';

const TESTIMONIALS = [
    {
        quote: 'Amazing quality! The fabric feels premium.',
        author: 'Arjun K.',
    },
    {
        quote: 'Love the designs. So unique!',
        author: 'Priya S.',
    },
    {
        quote: 'Fast delivery and great packaging.',
        author: 'Rohit M.',
    },
];

const SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

function ProductDropCard({ product, selectedSize, onPickSize, onAdd }) {
    const navigate = useNavigate();

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={() => navigate(`/product/${product._id}`)}
            onKeyDown={(e) => {
                if (e.key === 'Enter') navigate(`/product/${product._id}`);
            }}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-card-bg transition-all duration-300 hover:scale-[1.02] hover:border-primary-gold hover:shadow-[0_0_28px_rgba(201,168,76,0.22)]"
        >
            <div className="relative aspect-square overflow-hidden bg-[#0a0a0a]">
                <img
                    src={product.frontMockupUrl}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
            </div>
            <div className="flex flex-col gap-3 p-4 md:p-5">
                <div className="flex flex-col gap-1">
                  <h3 className="font-bebas text-lg md:text-xl uppercase leading-none tracking-wide text-text-light line-clamp-2">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-2 flex-wrap mt-1">
                    {product.discountedPrice ? (
                      <>
                        <span className="font-inter font-bold text-primary-gold text-base">₹{product.discountedPrice.toLocaleString('en-IN')}</span>
                        <span className="text-xs text-text-light/40 line-through">₹{product.originalPrice.toLocaleString('en-IN')}</span>
                        <span className="text-[10px] font-bold bg-green-500 text-white px-2 py-0.5 rounded-full">
                          {Math.round((1 - product.discountedPrice / product.originalPrice) * 100)}% OFF
                        </span>
                      </>
                    ) : (
                      <span className="font-inter font-bold text-primary-gold text-base">₹{product.price.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5" onClick={(e) => e.stopPropagation()}>
                    {SIZES.map((size) => {
                        const ok = product.sizes?.includes(size);
                        const active = selectedSize === size;
                        return (
                            <button
                                key={size}
                                type="button"
                                disabled={!ok}
                                onClick={() => ok && onPickSize(size)}
                                className={`rounded-md border px-2 py-1 font-inter text-[10px] font-bold transition-all ${
                                    !ok
                                        ? 'cursor-not-allowed border-white/5 text-white/15'
                                        : active
                                          ? 'border-primary-gold bg-primary-gold/15 text-primary-gold'
                                          : 'border-white/10 text-text-light/60 hover:border-primary-gold/40 hover:text-primary-gold'
                                }`}
                            >
                                {size}
                            </button>
                        );
                    })}
                </div>
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onAdd();
                    }}
                    className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-primary-gold py-3 font-inter text-xs font-bold uppercase tracking-widest text-background transition-all hover:bg-primary-gold/90"
                >
                    <ShoppingCart size={18} strokeWidth={2} />
                    Add to Cart
                </button>
            </div>
        </article>
    );
}

const HomePage = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [genderFilter, setGenderFilter] = useState('all');
    const [sizeByProduct, setSizeByProduct] = useState({});
    const [searchParams, setSearchParams] = useSearchParams();
    const [banners, setBanners] = useState([]);
    const [bannerIndex, setBannerIndex] = useState(0);
    const { addToCart } = useCart();

    useEffect(() => {
        fetch(`${API_URL}/api/banners`)
            .then(r => r.json())
            .then(data => setBanners(Array.isArray(data) ? data : []))
            .catch(() => {});
    }, []);

    useEffect(() => {
        if (banners.length <= 1) return;
        const timer = setInterval(() => {
            setBannerIndex(prev => (prev + 1) % banners.length);
        }, 5000);
        return () => clearInterval(timer);
    }, [banners]);

    useEffect(() => {
        const shop = searchParams.get('shop');
        if (shop === 'men' || shop === 'women') setGenderFilter(shop);
        else setGenderFilter('all');
    }, [searchParams]);

    const setFilter = useCallback(
        (v) => {
            setGenderFilter(v);
            if (v === 'all') setSearchParams({});
            else setSearchParams({ shop: v });
        },
        [setSearchParams]
    );

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/products`);
                setProducts(res.data);
            } catch (error) {
                console.error('Error fetching products:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    const filteredProducts =
        genderFilter === 'all'
            ? products
            : products.filter((p) => p.gender === genderFilter || p.gender === 'unisex');

    const pickSize = (id, size) => setSizeByProduct((prev) => ({ ...prev, [id]: size }));

    const sizeFor = (p) => {
        const picked = sizeByProduct[p._id];
        if (picked && p.sizes?.includes(picked)) return picked;
        return p.sizes?.[0] || 'M';
    };

    const handleAdd = (p) => {
        const s = sizeFor(p);
        addToCart(p, s, 1, { price: p.discountedPrice || p.price });
    };

    const scrollToDrops = () => {
        document.getElementById('drops')?.scrollIntoView({ behavior: 'smooth' });
    };

    const particles = Array.from({ length: 18 }, (_, i) => ({
        id: i,
        left: `${(i * 53) % 100}%`,
        top: `${(i * 37) % 85}%`,
        width: 4 + (i % 4) * 3,
        height: 4 + (i % 4) * 3,
        delay: `${(i % 8) * 0.9}s`,
        duration: `${10 + (i % 5)}s`,
    }));

    return (
        <div className="min-h-screen bg-background font-inter text-text-light">
            {/* Hero */}
            <section className="relative flex min-h-[calc(100dvh-5.75rem)] flex-col items-center justify-center overflow-hidden px-4 pt-4 pb-16">
                <div className="vasas-hero-gradient pointer-events-none absolute inset-0" />
                {particles.map((p) => (
                    <div
                        key={p.id}
                        className="vasas-particle pointer-events-none"
                        style={{
                            left: p.left,
                            top: p.top,
                            width: p.width,
                            height: p.height,
                            animationDelay: p.delay,
                            animationDuration: p.duration,
                        }}
                    />
                ))}
                <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,#0A0A0A_78%)]" />

                <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center text-center">
                    <p className="mb-4 font-inter text-[10px] font-semibold uppercase tracking-[0.5em] text-primary-gold/80 md:text-xs">
                        Premium streetwear
                    </p>
                    <h1 className="vasas-shimmer-text font-bebas text-[clamp(4.5rem,18vw,12rem)] leading-none tracking-[0.08em]">
                        VĀSAS
                    </h1>
                    <p className="mt-6 max-w-xl font-inter text-lg font-light text-text-light/90 md:text-2xl">
                        Where Style Meets Soul
                    </p>
                    <div className="mt-10 flex flex-col items-stretch gap-4 sm:flex-row sm:justify-center">
                        <button
                            type="button"
                            onClick={() => {
                                setFilter('men');
                                scrollToDrops();
                            }}
                            className="rounded-full bg-primary-gold px-12 py-4 font-inter text-sm font-bold uppercase tracking-[0.2em] text-background transition-transform hover:scale-[1.02] active:scale-[0.98]"
                        >
                            Shop Men
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setFilter('women');
                                scrollToDrops();
                            }}
                            className="rounded-full border-2 border-primary-gold bg-transparent px-12 py-4 font-inter text-sm font-bold uppercase tracking-[0.2em] text-primary-gold transition-all hover:bg-primary-gold hover:text-background"
                        >
                            Shop Women
                        </button>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={scrollToDrops}
                    className="vasas-arrow-bounce absolute bottom-8 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1 text-primary-gold/70 transition-colors hover:text-primary-gold"
                    aria-label="Scroll to collection"
                >
                    <span className="font-inter text-[9px] font-bold uppercase tracking-[0.35em]">Scroll</span>
                    <ChevronDown size={28} strokeWidth={1.5} />
                </button>
            </section>

            {/* Marquee strip */}
            <section
                className="relative overflow-hidden border-y border-primary-gold/20 py-3"
                style={{ backgroundColor: '#0A0A0A' }}
            >
                <div className="vasas-marquee-track font-bebas text-lg tracking-[0.25em] text-primary-gold md:text-xl">
                    <span className="inline-block px-6">{MARQUEE_STRIP}</span>
                    <span className="inline-block px-6" aria-hidden="true">
                        {MARQUEE_STRIP}
                    </span>
                </div>
            </section>

            {banners.length > 0 && (
                <section className="w-full overflow-hidden relative">
                    <img
                        src={banners[bannerIndex]?.imageUrl}
                        alt={`Offer banner ${bannerIndex + 1}`}
                        className="w-full object-cover transition-opacity duration-700"
                        style={{ maxHeight: '420px', width: '100%', objectPosition: 'center' }}
                    />
                    {banners.length > 1 && (
                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                            {banners.map((_, i) => (
                                <button
                                    key={i}
                                    onClick={() => setBannerIndex(i)}
                                    className={`h-1.5 rounded-full transition-all duration-300 ${
                                        i === bannerIndex ? 'bg-primary-gold w-8' : 'bg-white/40 w-2'
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* Featured collection */}
            <section id="drops" className="scroll-mt-4 px-4 py-20 md:py-28">
                <div className="mx-auto max-w-7xl">
                    <div className="mb-12 flex flex-col items-center gap-8 md:mb-16">
                        <h2 className="font-bebas text-5xl tracking-[0.12em] text-text-light md:text-7xl">LATEST DROPS</h2>
                        <div className="flex flex-wrap justify-center gap-2 rounded-full border border-white/10 bg-card-bg/80 p-1 backdrop-blur-sm">
                            {[
                                { key: 'all', label: 'All' },
                                { key: 'men', label: 'Men' },
                                { key: 'women', label: 'Women' },
                            ].map(({ key, label }) => (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setFilter(key)}
                                    className={`rounded-full px-8 py-2.5 font-bebas text-lg tracking-widest transition-all md:px-10 md:text-xl ${
                                        genderFilter === key
                                            ? 'bg-primary-gold text-background'
                                            : 'text-text-light/50 hover:text-primary-gold'
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
                            {[1, 2, 3, 4, 5, 6].map((i) => (
                                <div
                                    key={i}
                                    className="animate-pulse overflow-hidden rounded-2xl border border-white/5 bg-card-bg"
                                >
                                    <div className="aspect-square bg-white/5" />
                                    <div className="space-y-3 p-5">
                                        <div className="h-6 w-2/3 rounded bg-white/5" />
                                        <div className="h-4 w-1/3 rounded bg-white/5" />
                                        <div className="h-10 w-full rounded bg-white/5" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : filteredProducts.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
                            {filteredProducts.map((product) => (
                                <ProductDropCard
                                    key={product._id}
                                    product={product}
                                    selectedSize={sizeFor(product)}
                                    onPickSize={(s) => pickSize(product._id, s)}
                                    onAdd={() => handleAdd(product)}
                                />
                            ))}
                        </div>
                    ) : (
                        <p className="py-24 text-center font-bebas text-3xl tracking-widest text-text-light/25">
                            No products in this drop yet
                        </p>
                    )}
                </div>
            </section>

            {/* Instagram */}
            <section id="instagram" className="border-t border-white/5 bg-[#080808] px-4 py-20 md:py-24">
                <div className="mx-auto max-w-7xl text-center">
                    <h2 className="font-bebas text-4xl tracking-[0.2em] text-primary-gold md:text-5xl">@wearvasas.official</h2>
                    <p className="mt-2 font-inter text-sm text-text-light/40">Tag us in your fits</p>
                    <div className="mx-auto mt-12 grid max-w-5xl grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                        {[0, 1, 2, 3, 4, 5].map((i) => (
                            <a
                                key={i}
                                href="https://instagram.com/wearvasas.official"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-gradient-to-br from-card-bg to-[#0a0a0a]"
                            >
                                <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30" />
                                <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/60">
                                    <InstagramIcon
                                        className="text-primary-gold opacity-0 transition-all group-hover:scale-110 group-hover:opacity-100"
                                        size={40}
                                    />
                                </div>
                            </a>
                        ))}
                    </div>
                    <a
                        href="https://instagram.com/wearvasas.official"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-10 inline-flex items-center gap-2 rounded-full border border-primary-gold bg-transparent px-10 py-4 font-inter text-xs font-bold uppercase tracking-[0.25em] text-primary-gold transition-all hover:bg-primary-gold hover:text-background"
                    >
                        <InstagramIcon size={18} />
                        Follow on Instagram
                    </a>
                </div>
            </section>

            {/* Testimonials */}
            <section className="px-4 py-20 md:py-28">
                <div className="mx-auto max-w-7xl">
                    <h2 className="mb-12 text-center font-bebas text-5xl tracking-[0.2em] text-text-light md:mb-16 md:text-6xl">
                        WHAT THEY SAY
                    </h2>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
                        {TESTIMONIALS.map((t) => (
                            <div
                                key={t.author}
                                className="flex flex-col rounded-2xl border border-white/10 bg-card-bg p-8 shadow-lg"
                            >
                                <div className="mb-4 flex gap-0.5 text-primary-gold">
                                    {[1, 2, 3, 4, 5].map((s) => (
                                        <Star key={s} size={18} fill="currentColor" strokeWidth={0} />
                                    ))}
                                </div>
                                <p className="flex-1 font-inter text-sm leading-relaxed text-text-light/85 md:text-base">
                                    &ldquo;{t.quote}&rdquo;
                                </p>
                                <p className="mt-6 font-bebas text-xl tracking-widest text-primary-gold">— {t.author}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>


            {/* Footer */}
<footer className="border-t border-primary-gold/20 bg-[#060606]">
  <div className="border-b border-white/5 py-3 overflow-hidden">
    <div className="vasas-marquee-track font-bebas text-sm tracking-[0.3em] text-primary-gold/40">
      <span className="inline-block px-6">FREE SHIPPING ON ALL ORDERS • PREMIUM QUALITY • WHERE STYLE MEETS SOUL • VĀSAS • 7 DAY RETURNS • COD AVAILABLE • </span>
      <span className="inline-block px-6" aria-hidden="true">FREE SHIPPING ON ALL ORDERS • PREMIUM QUALITY • WHERE STYLE MEETS SOUL • VĀSAS • 7 DAY RETURNS • COD AVAILABLE • </span>
    </div>
  </div>
  <div className="mx-auto max-w-7xl px-4 py-16 md:py-20">
    <div className="grid grid-cols-1 md:grid-cols-4 gap-12 md:gap-8">
      <div className="md:col-span-2 flex flex-col gap-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-gold rounded-xl flex items-center justify-center">
            <span className="font-bebas text-xl text-background font-bold">V</span>
          </div>
          <div>
            <span className="font-bebas text-2xl tracking-[0.2em] text-primary-gold">VĀSAS</span>
            <p className="text-[9px] uppercase tracking-[0.3em] text-text-light/40 font-inter">Where Style Meets Soul</p>
          </div>
        </div>
        <p className="font-inter text-sm leading-relaxed text-text-light/50 max-w-xs">
          Premium Indian streetwear rooted in mythology, culture, and modern identity. Every piece tells a story.
        </p>
        <div className="flex gap-3 mt-2">
          <a href="https://instagram.com/wearvasas.official" target="_blank" rel="noopener noreferrer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-text-light/50 transition-all hover:border-primary-gold hover:text-primary-gold">
            <InstagramIcon size={18} />
          </a>
          <a href="https://wa.me/919999999999" target="_blank" rel="noopener noreferrer"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-text-light/50 transition-all hover:border-primary-gold hover:text-primary-gold">
            <MessageCircle size={18} />
          </a>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <span className="font-bebas text-lg tracking-widest text-text-light uppercase">Shop</span>
        <div className="flex flex-col gap-3">
          <button onClick={() => setFilter('men')} className="font-inter text-sm text-text-light/50 transition-colors hover:text-primary-gold text-left">Men</button>
          <button onClick={() => setFilter('women')} className="font-inter text-sm text-text-light/50 transition-colors hover:text-primary-gold text-left">Women</button>
          <button onClick={() => setFilter('all')} className="font-inter text-sm text-text-light/50 transition-colors hover:text-primary-gold text-left">All Products</button>
        </div>
      </div>
      <div className="flex flex-col gap-4">
        <span className="font-bebas text-lg tracking-widest text-text-light uppercase">Help</span>
        <div className="flex flex-col gap-3">
          <Link to="/about" className="font-inter text-sm text-text-light/50 transition-colors hover:text-primary-gold">About Us</Link>
          <Link to="/profile" className="font-inter text-sm text-text-light/50 transition-colors hover:text-primary-gold">Track Order</Link>
          <a href="https://wa.me/919999999999" target="_blank" rel="noopener noreferrer" className="font-inter text-sm text-text-light/50 transition-colors hover:text-primary-gold">Contact Us</a>
        </div>
      </div>
    </div>
    <div className="mt-16 pt-8 border-t border-white/5 grid grid-cols-2 md:grid-cols-4 gap-6">
      {[
        { icon: '🚚', title: 'Free Shipping', desc: 'On all orders pan India' },
        { icon: '↩️', title: '7 Day Returns', desc: 'Easy hassle-free returns' },
        { icon: '🔒', title: 'Secure Payments', desc: 'Powered by Razorpay' },
        { icon: '👕', title: 'Premium Quality', desc: '100% cotton fabric' },
      ].map((badge) => (
        <div key={badge.title} className="flex items-start gap-3">
          <span className="text-2xl">{badge.icon}</span>
          <div>
            <p className="font-inter text-xs font-bold text-text-light uppercase tracking-wider">{badge.title}</p>
            <p className="font-inter text-[10px] text-text-light/40 mt-0.5">{badge.desc}</p>
          </div>
        </div>
      ))}
    </div>
  </div>
  <div className="border-t border-white/5 py-5">
    <div className="mx-auto max-w-7xl px-4 flex flex-col md:flex-row items-center justify-between gap-3">
      <p className="font-inter text-[11px] text-text-light/30">© 2026 Vāsas™. All rights reserved.</p>
      <div className="flex gap-6">
        <span className="font-inter text-[11px] text-text-light/30">Privacy Policy</span>
        <span className="font-inter text-[11px] text-text-light/30">Terms of Service</span>
        <span className="font-inter text-[11px] text-text-light/30">Shipping Policy</span>
      </div>
    </div>
  </div>
</footer>
        </div>
    );
};

export default HomePage;
