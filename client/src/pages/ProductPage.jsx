import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useCart } from '../context/CartContext';
import { ShoppingCart, Zap, ChevronLeft, ChevronDown, Play } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ProductPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { addToCart } = useCart();
    const [product, setProduct] = useState(null);
    const [selectedColorIndex, setSelectedColorIndex] = useState(0);
    const [selectedSize, setSelectedSize] = useState('M');
    const [activeThumbnailIndex, setActiveThumbnailIndex] = useState(0); // New state for active thumbnail
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isDetailsOpen, setIsDetailsOpen] = useState(true); // State for Product Details accordion
    const [allProducts, setAllProducts] = useState([]); // State for "You May Also Like"
    const [lightboxOpen, setLightboxOpen] = useState(false); // State for lightbox
    const [sizeChartOpen, setSizeChartOpen] = useState(false); // State for size chart modal

    useEffect(() => {
        const fetchProductAndAllProducts = async () => {
            try {
                // Fetch current product
                const productRes = await axios.get(`${API_URL}/api/products/${id}`);
                setProduct(productRes.data);
                setSelectedColorIndex(0);
                setSelectedSize(productRes.data.sizes?.includes('M') ? 'M' : (productRes.data.sizes?.[0] || 'M'));
                setActiveThumbnailIndex(0); // Reset active thumbnail on product/color change
                window.scrollTo({ top: 0, behavior: 'instant' });

                // Fetch all products for "You May Also Like"
                const allProductsRes = await axios.get(`${API_URL}/api/products`);
                setAllProducts(allProductsRes.data.filter(p => p._id !== id)); // Filter out current product
            } catch (err) {
                setError('Product not found or error fetching products');
            } finally {
                setLoading(false);
            }
        };
        fetchProductAndAllProducts();
    }, [id]);

    // Reset active thumbnail index when selectedColorIndex changes
    useEffect(() => {
        setActiveThumbnailIndex(0);
    }, [selectedColorIndex]);

    const activeColorway = product?.colorways?.[selectedColorIndex];

    // Build thumbnails array
    const thumbnails = [];
    if (activeColorway?.s3Mockups?.frontUrl) thumbnails.push({ url: activeColorway.s3Mockups.frontUrl, label: 'Front', type: 'image' });
    if (activeColorway?.s3Mockups?.backUrl) thumbnails.push({ url: activeColorway.s3Mockups.backUrl, label: 'Back', type: 'image' });
    if (activeColorway?.s3Mockups?.pocketUrl) thumbnails.push({ url: activeColorway.s3Mockups.pocketUrl, label: 'Pocket', type: 'image' });
    if (activeColorway?.s3Mockups?.sideUrl) thumbnails.push({ url: activeColorway.s3Mockups.sideUrl, label: 'Side', type: 'image' });
    if (activeColorway?.s3Mockups?.videoUrl) thumbnails.push({ url: activeColorway.s3Mockups.videoUrl, label: 'Video', type: 'video' });
    
    // Fallback if no colorway specific mockups, use product level mockups for display
    if (thumbnails.length === 0) {
        if (product?.frontMockupUrl) thumbnails.push({ url: product.frontMockupUrl, label: 'Front', type: 'image' });
        if (product?.backMockupUrl) thumbnails.push({ url: product.backMockupUrl, label: 'Back', type: 'image' });
    }
    
    const currentActiveThumbnail = thumbnails[activeThumbnailIndex];
    const displayImageUrl = currentActiveThumbnail?.url;
    const isVideoThumbnail = currentActiveThumbnail?.type === 'video';


    const handleAddToCart = () => {
        if (!selectedSize) return alert('Please select a size');
        const colorway = product.colorways?.[selectedColorIndex];
        const qikinkSku =
            colorway?.variantIds?.[selectedSize] ||
            product.variantIds?.[selectedSize];
        if (!qikinkSku) return alert('SKU unavailable for selected size and color');

        addToCart(product, selectedSize, 1, {
            selectedColorIndex,
            selectedColorName: colorway?.name || product.color || 'Default',
            displayImageUrl: displayImageUrl, // Use the dynamically determined displayImageUrl
            qikinkSku,
            price: product.discountedPrice || product.price
        });
    };

    const handleBuyNow = () => {
        if (!selectedSize) return alert('Please select a size');
        const colorway = product.colorways?.[selectedColorIndex];
        const qikinkSku =
            colorway?.variantIds?.[selectedSize] ||
            product.variantIds?.[selectedSize];
        if (!qikinkSku) return alert('SKU unavailable for selected size and color');

        addToCart(product, selectedSize, 1, {
            selectedColorIndex,
            selectedColorName: colorway?.name || product.color || 'Default',
            displayImageUrl: displayImageUrl, // Use the dynamically determined displayImageUrl
            qikinkSku,
            price: product.discountedPrice || product.price
        });
        navigate('/checkout');
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center text-primary-gold bg-background">Loading...</div>;
    if (error) return <div className="min-h-screen flex flex-col items-center justify-center text-text-light bg-background">
        <h2 className="text-4xl font-bebas mb-4">{error}</h2>
        <button onClick={() => navigate('/')} className="text-primary-gold flex items-center gap-2"><ChevronLeft /> Back to Home</button>
    </div>;

    const discountPercentage = product.discountedPrice
        ? Math.round(((product.price - product.discountedPrice) / product.price) * 100)
        : 0;

    return (
        <div className="min-h-screen bg-background text-text-light font-inter pt-24 pb-12 px-4 max-w-7xl mx-auto">
            <button onClick={() => navigate(-1)} className="mb-8 text-text-light/60 hover:text-primary-gold flex items-center gap-1 transition-colors uppercase text-sm font-bold">
                <ChevronLeft size={18} /> Back
            </button>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
                {/* Image section - always first on mobile */}
                <div className="lg:sticky lg:top-28 flex flex-col-reverse lg:flex-row gap-4">
                    {/* Thumbnails */}
                    {thumbnails.length > 0 && (
                        <div className="flex lg:flex-col flex-row gap-3 overflow-x-auto lg:overflow-y-auto pb-2 lg:pb-0 scrollbar-hide">
                            {thumbnails.map((thumb, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    onClick={() => setActiveThumbnailIndex(index)}
                                    className={`relative flex-shrink-0 w-[72px] h-[72px] rounded-xl overflow-hidden border-2 transition-all ${
                                        activeThumbnailIndex === index
                                            ? 'border-primary-gold scale-105'
                                            : 'border-[#222] hover:border-primary-gold/50'
                                    }`}
                                >
                                    {thumb.type === 'video' ? (
                                        <>
                                            <video
                                                src={thumb.url}
                                                className="w-full h-full object-cover"
                                                muted
                                                tabIndex="-1"
                                                aria-hidden="true"
                                            />
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                                                <Play size={24} className="text-white" fill="currentColor" />
                                            </div>
                                        </>
                                    ) : (
                                        <img
                                            src={thumb.url}
                                            alt={`${product.name} ${thumb.label}`}
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                </button>
                            ))}
                        </div>
                    )}

                    {/* Main Image/Video Display */}
                    <div
                        className="flex-1 bg-card-bg rounded-2xl overflow-hidden border border-[#222] cursor-zoom-in"
                        onClick={() => setLightboxOpen(true)}
                    >
                        {isVideoThumbnail ? (
                            <video
                                key={displayImageUrl} // Key ensures remount on source change
                                src={displayImageUrl}
                                className="w-full h-full object-cover aspect-square"
                                controls
                                autoPlay
                                muted
                                loop
                            />
                        ) : (
                            <img
                                src={displayImageUrl}
                                alt={product.name}
                                className="w-full h-full object-cover aspect-square"
                            />
                        )}
                    </div>
                </div>

                {/* Info section - always second */}
                <div className="flex flex-col gap-5">
                    {/* Gender and Category Tags */}
                    <div className="flex gap-2">
                        <span className="bg-white/10 text-text-light text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-white/20">{product.gender}</span>
                        {/* Add category or other tags if available in product data */}
                    </div>

                    <h1 className="font-bebas text-3xl md:text-4xl lg:text-5xl text-text-light tracking-tight leading-tight uppercase">{product.name}</h1>
                    
                    {/* Price Section */}
                    <div className="flex items-baseline gap-3">
                        {product.discountedPrice ? (
                            <>
                                <p className="text-3xl font-bold text-primary-gold">₹{product.discountedPrice.toLocaleString('en-IN')}</p>
                                <p className="text-lg text-text-light/50 line-through">₹{product.price.toLocaleString('en-IN')}</p>
                                {discountPercentage > 0 && (
                                    <span className="text-xs font-bold bg-green-500 text-white px-3 py-1 rounded-full">{discountPercentage}% OFF</span>
                                )}
                            </>
                        ) : (
                            <p className="text-3xl font-bold text-primary-gold">₹{product.price.toLocaleString('en-IN')}</p>
                        )}
                    </div>
                    
                    <p className="text-text-light/70 leading-relaxed font-inter">{product.description}</p>

                    {/* Color Selector */}
                    {Array.isArray(product.colorways) && product.colorways.length > 0 && (
                        <div>
                            <h3 className="text-sm font-bold text-text-light/50 mb-3 uppercase tracking-widest">
                                Color: <span className="text-text-light">{activeColorway?.name}</span>
                            </h3>
                            <div className="flex flex-wrap gap-3">
                                {product.colorways.map((colorway, index) => (
                                    <button
                                        key={`${colorway.name}-${index}`}
                                        type="button"
                                        onClick={() => setSelectedColorIndex(index)}
                                        className={`h-10 w-10 rounded-full border-2 transition-all ${
                                            selectedColorIndex === index
                                                ? 'border-primary-gold scale-110'
                                                : 'border-[#333] hover:border-primary-gold/50'
                                        }`}
                                        title={colorway.name}
                                        aria-label={`Select ${colorway.name}`}
                                        style={{ backgroundColor: colorway.hexCode || (colorway.name?.toLowerCase().includes('white') ? '#ececec' : '#2a2a2a') }}
                                    />
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Size Selector */}
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="text-sm font-bold text-text-light/50 uppercase tracking-widest">Select Size</h3>
                            <button
                              onClick={() => setSizeChartOpen(true)}
                              className="text-xs text-primary-gold underline underline-offset-2 hover:text-primary-gold/80 transition-colors"
                            >
                              Size Guide
                            </button>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            {["S", "M", "L", "XL", "XXL"].map(size => (
                                <button
                                    key={size}
                                    disabled={!product.sizes.includes(size) || !(activeColorway?.variantIds?.[size] || product.variantIds?.[size])}
                                    onClick={() => setSelectedSize(size)}
                                    className={`w-14 h-14 rounded-xl flex items-center justify-center font-bold text-lg border transition-all ${
                                        selectedSize === size 
                                        ? 'bg-primary-gold border-primary-gold text-background shadow-lg shadow-primary-gold/20' 
                                        : product.sizes.includes(size) && (activeColorway?.variantIds?.[size] || product.variantIds?.[size])
                                            ? 'border-[#333] text-text-light hover:border-primary-gold/50'
                                            : 'border-[#1a1a1a] text-[#222] cursor-not-allowed'
                                    }`}
                                >
                                    {size}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-4 mt-4">
                        <button 
                            onClick={handleAddToCart}
                            className="w-full bg-primary-gold hover:bg-primary-gold/90 text-background font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest text-lg"
                        >
                            <ShoppingCart size={20} />
                            Add to Cart
                        </button>
                        <button 
                            onClick={handleBuyNow}
                            className="w-full bg-accent-saffron hover:bg-accent-saffron/90 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-3 transition-all uppercase tracking-widest shadow-lg shadow-accent-saffron/20 text-lg"
                        >
                            <Zap size={20} fill="currentColor" />
                            Buy Now
                        </button>
                    </div>

                    {/* Key Highlights */}
                    <div className="bg-[#0a0a0a] border border-[#222] rounded-xl p-4 mt-6">
                        <h3 className="text-sm font-bold text-text-light/50 mb-4 uppercase tracking-widest">Key Highlights</h3>
                        <div className="grid grid-cols-2 gap-y-4 gap-x-2">
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-text-light/40 uppercase font-bold">Fit</span>
                                <span className="text-xs text-text-light font-medium">{product.fit || 'Oversized'}</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-text-light/40 uppercase font-bold">Material</span>
                                <span className="text-xs text-text-light font-medium">100% Premium Cotton</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-text-light/40 uppercase font-bold">Shipping</span>
                                <span className="text-xs text-text-light font-medium">Free Pan-India</span>
                            </div>
                            <div className="flex flex-col gap-1">
                                <span className="text-[10px] text-text-light/40 uppercase font-bold">Returns</span>
                                <span className="text-xs text-text-light font-medium">7 Day Easy Returns</span>
                            </div>
                        </div>
                    </div>

                    {/* Product Details Accordion */}
                    <div className="bg-[#0a0a0a] border border-[#222] rounded-xl mt-6">
                        <button
                            className="w-full flex justify-between items-center p-4"
                            onClick={() => setIsDetailsOpen(!isDetailsOpen)}
                        >
                            <h3 className="text-sm font-bold text-text-light/50 uppercase tracking-widest">Product Details</h3>
                            <ChevronDown size={18} className={`transition-transform ${isDetailsOpen ? 'rotate-180' : ''}`} />
                        </button>
                        {isDetailsOpen && (
                            <div className="px-4 pb-4 pt-2 border-t border-[#222] text-sm text-text-light/80 leading-relaxed">
                                <p>Fabric: Premium 100% combed cotton, 180 GSM, bio-washed and pre-shrunk.</p>
                                <p className="mt-2">Fit: Comfort fit, ensuring a relaxed and stylish drape.</p>
                                <p className="mt-2">Print: High-quality, durable screen print.</p>
                                <p className="mt-2">Care: Machine wash cold, inside-out. Do not bleach. Tumble dry low. Do not iron on print.</p>
                                {/* You can expand this with more detailed product info from product.details if available */}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* You May Also Like Section */}
            {allProducts.length > 0 && (
                <div className="mt-16 pt-8 border-t border-[#1a1a1a]">
                    <h2 className="text-3xl font-bebas text-text-light mb-8 uppercase tracking-tight">You May Also Like</h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {allProducts.slice(0, 4).map((relatedProduct) => (
                            <div
                                key={relatedProduct._id}
                                className="bg-card-bg border border-[#222] rounded-2xl overflow-hidden cursor-pointer hover:border-primary-gold/50 transition-colors"
                                onClick={() => {
                                    navigate(`/product/${relatedProduct._id}`);
                                    window.scrollTo({ top: 0, behavior: 'smooth' });
                                }}
                            >
                                <img
                                    src={relatedProduct.frontMockupUrl || relatedProduct.imageUrl}
                                    alt={relatedProduct.name}
                                    className="w-full h-48 object-cover object-center"
                                />
                                <div className="p-4 flex flex-col gap-2">
                                    <h3 className="text-base font-bold text-text-light line-clamp-2">{relatedProduct.name}</h3>
                                    <div className="flex items-baseline gap-2">
                                        {relatedProduct.discountedPrice ? (
                                            <>
                                                <p className="text-lg font-bold text-primary-gold">₹{relatedProduct.discountedPrice.toLocaleString('en-IN')}</p>
                                                <p className="text-sm text-text-light/50 line-through">₹{relatedProduct.price.toLocaleString('en-IN')}</p>
                                            </>
                                        ) : (
                                            <p className="text-lg font-bold text-primary-gold">₹{relatedProduct.price.toLocaleString('en-IN')}</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {sizeChartOpen && (
              <div
                className="fixed inset-0 z-50 backdrop-blur-md bg-black/70 flex items-center justify-center p-4"
                onClick={() => setSizeChartOpen(false)}
              >
                <div
                  className="bg-card-bg border border-[#222] rounded-2xl p-8 max-w-lg w-full"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="font-bebas text-2xl tracking-widest text-text-light uppercase">Size Guide</h3>
                    <button
                      onClick={() => setSizeChartOpen(false)}
                      className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all"
                    >
                      ×
                    </button>
                  </div>
                  <table className="w-full text-sm font-inter">
                    <thead>
                      <tr className="border-b border-[#222]">
                        <th className="text-left py-3 text-text-light/50 uppercase text-[10px] tracking-widest">Size</th>
                        <th className="text-center py-3 text-text-light/50 uppercase text-[10px] tracking-widest">Chest (in)</th>
                        <th className="text-center py-3 text-text-light/50 uppercase text-[10px] tracking-widest">Length (in)</th>
                        <th className="text-center py-3 text-text-light/50 uppercase text-[10px] tracking-widest">Shoulder (in)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { size: 'S', chest: '38-40', length: '27', shoulder: '17' },
                        { size: 'M', chest: '40-42', length: '28', shoulder: '18' },
                        { size: 'L', chest: '42-44', length: '29', shoulder: '19' },
                        { size: 'XL', chest: '44-46', length: '30', shoulder: '20' },
                        { size: 'XXL', chest: '46-48', length: '31', shoulder: '21' },
                      ].map((row, i) => (
                        <tr key={row.size} className={`border-b border-[#111] ${i % 2 === 0 ? 'bg-white/5' : ''}`}>
                          <td className="py-3 font-bold text-primary-gold">{row.size}</td>
                          <td className="py-3 text-center text-text-light/80">{row.chest}</td>
                          <td className="py-3 text-center text-text-light/80">{row.length}</td>
                          <td className="py-3 text-center text-text-light/80">{row.shoulder}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="text-[10px] text-text-light/30 mt-4 text-center uppercase tracking-widest">
                    Measurements are in inches. Oversized fit — size up for a relaxed look.
                  </p>
                </div>
              </div>
            )}

            {lightboxOpen && (
              <div
                className="fixed inset-0 z-50 backdrop-blur-md bg-black/70 flex items-center justify-center p-4"
                onClick={() => setLightboxOpen(false)}
              >
                <button
                  onClick={() => setLightboxOpen(false)}
                  className="absolute top-6 right-6 w-10 h-10 rounded-full bg-white/20 hover:bg-white/40 text-white flex items-center justify-center text-xl font-bold transition-all"
                >
                  ×
                </button>
                {thumbnails[activeThumbnailIndex]?.type === 'video' ? (
                  <video
                    src={thumbnails[activeThumbnailIndex]?.url}
                    className="max-h-[70vh] max-w-[70vw] rounded-2xl shadow-2xl"
                    controls autoPlay
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <img
                    src={thumbnails[activeThumbnailIndex]?.url}
                    alt="Product zoom"
                    className="max-h-[70vh] max-w-[70vw] rounded-2xl object-contain shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  />
                )}
              </div>
            )}
        </div>
    );
};

export default ProductPage;
