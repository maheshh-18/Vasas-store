import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { ShoppingCart } from 'lucide-react';

const ProductCard = ({ product }) => {
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const videoRef = useRef(null);
    const hoverTimeoutRef = useRef(null);

    const frontImg = product.colorways?.[0]?.s3Mockups?.frontUrl || product.frontMockupUrl;
    const backImg =
        product.colorways?.[0]?.s3Mockups?.backUrl ||
        product.backMockupUrl ||
        frontImg;
    const hoverVideo =
        product.colorways?.[0]?.s3Mockups?.videoUrl ||
        product.mockupVideoUrl;

    useEffect(() => {
        return () => {
            if (hoverTimeoutRef.current) {
                clearTimeout(hoverTimeoutRef.current);
            }
        };
    }, []);

    const handleAddToCart = (e) => {
        e.stopPropagation();
        // Default to first size if available
        const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : 'L';
        addToCart(product, defaultSize, 1, { price: product.discountedPrice || product.price });
    };

    const handleMouseEnter = () => {
        if (!hoverVideo || !videoRef.current) return;

        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }

        hoverTimeoutRef.current = setTimeout(() => {
            const video = videoRef.current;
            if (!video) return;
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(() => {});
            }
        }, 300);
    };

    const handleMouseLeave = () => {
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
            hoverTimeoutRef.current = null;
        }
        if (videoRef.current) {
            videoRef.current.pause();
            videoRef.current.currentTime = 0;
        }
    };

    return (
        <div 
            onClick={() => navigate(`/product/${product._id}`)}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            className="group bg-card-bg rounded-xl overflow-hidden cursor-pointer transform transition-all duration-300 hover:scale-[1.02] hover:shadow-xl border border-[#222]"
        >
            {/* Image Container */}
            <div className="relative aspect-square overflow-hidden bg-[#1a1a1a]">
                <img
                    src={backImg}
                    alt={`${product.name} back mockup`}
                    className="absolute inset-0 w-full h-full object-cover"
                />
                <img 
                    src={frontImg}
                    alt={product.name}
                    className="absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ease-in-out group-hover:opacity-0"
                />
                {hoverVideo && (
                    <video
                        ref={videoRef}
                        src={hoverVideo}
                        muted
                        loop
                        playsInline
                        preload="auto"
                        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-700 ease-in-out"
                    />
                )}
                
                <div className="absolute top-3 right-3">
                    <span className="bg-background/80 backdrop-blur-sm text-text-light text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider border border-primary-gold/30">
                        {product.gender}
                    </span>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bebas text-text-light tracking-wide leading-none uppercase truncate">
                        {product.name}
                    </h3>
                    <p className="text-primary-gold font-inter font-bold text-lg">
                        ₹{product.price.toLocaleString('en-IN')}
                    </p>
                </div>

                {/* Size Chips */}
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
                    {["S", "M", "L", "XL", "XXL"].map(size => (
                        <span 
                            key={size}
                            className={`text-[10px] font-bold px-2 py-0.5 rounded border ${
                                product.sizes.includes(size) 
                                ? 'border-primary-gold/50 text-primary-gold' 
                                : 'border-[#333] text-[#444]'
                            }`}
                        >
                            {size}
                        </span>
                    ))}
                </div>

                {/* Add to Cart Button */}
                <button 
                    onClick={handleAddToCart}
                    className="mt-2 w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 transition-colors uppercase text-sm"
                >
                    <ShoppingCart size={18} />
                    Add to Cart
                </button>
            </div>
        </div>
    );
};

export default ProductCard;
