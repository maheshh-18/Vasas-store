import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
    const [cartItems, setCartItems] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cartItems));
    }, [cartItems]);

    const [comboConfig, setComboConfig] = useState(null);
   
    useEffect(() => {
        fetch('http://localhost:5000/api/combo')
            .then(r => r.json())
            .then(data => setComboConfig(data))
            .catch(() => {});
    }, []);

    const comboResult = useMemo(() => {
        if (!comboConfig || !comboConfig.active) return { applied: false, saving: 0 };
        const eligibleItems = cartItems.filter(item => item.product?.comboEligible === true);
        const eligibleQty = eligibleItems.reduce((sum, item) => sum + item.quantity, 0);
        if (eligibleQty < comboConfig.requiredQty) return { applied: false, saving: 0 };
        const eligibleSubtotal = eligibleItems.reduce((sum, item) => {
            const price = item.product?.discountedPrice || item.product?.price || 0;
            return sum + price * item.quantity;
        }, 0);
        if (comboConfig.discountType === 'fixed') {
            return { applied: true, saving: Math.max(0, eligibleSubtotal - comboConfig.fixedPrice) };
        }
        if (comboConfig.discountType === 'percentage') {
            return { applied: true, saving: Math.round(eligibleSubtotal * (comboConfig.percentage / 100)) };
        }
        return { applied: false, saving: 0 };
    }, [cartItems, comboConfig]);

    const addToCart = (product, size, quantity = 1, options = {}) => {
        const colorKey = String(options.selectedColorIndex ?? 0);
        setCartItems(prev => {
            const existingItem = prev.find(
                (item) => item.productId === product._id && item.size === size && String(item.selectedColorIndex ?? 0) === colorKey
            );
            if (existingItem) {
                return prev.map(item => 
                    (item.productId === product._id &&
                        item.size === size &&
                        String(item.selectedColorIndex ?? 0) === colorKey)
                    ? { ...item, quantity: item.quantity + quantity, product } 
                    : item
                );
            }
            return [...prev, { 
                productId: product._id, 
                name: product.name, 
                price: options.price || product.price, 
                frontMockupUrl: options.displayImageUrl || product.frontMockupUrl,
                selectedColorIndex: Number(colorKey),
                selectedColorName: options.selectedColorName || product.color || 'Default',
                qikinkSku: options.qikinkSku || '',
                size, 
                quantity,
                product
            }];
        });
    };

    const removeFromCart = (productId, size, selectedColorIndex = 0) => {
        setCartItems(prev =>
            prev.filter(
                (item) =>
                    !(
                        item.productId === productId &&
                        item.size === size &&
                        String(item.selectedColorIndex ?? 0) === String(selectedColorIndex)
                    )
            )
        );
    };

    const updateQuantity = (productId, size, selectedColorIndex, quantity) => {
        if (quantity < 1) return;
        setCartItems(prev => prev.map(item => 
            (item.productId === productId &&
                item.size === size &&
                String(item.selectedColorIndex ?? 0) === String(selectedColorIndex))
            ? { ...item, quantity } 
            : item
        ));
    };

    const clearCart = () => {
        setCartItems([]);
    };

    // Cleanup: Remove cart items whose products no longer exist in the database
    useEffect(() => {
      if (cartItems.length === 0) return;
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      fetch(`${API_URL}/api/products`)
        .then(r => r.json())
        .then(activeProducts => {
          if (!Array.isArray(activeProducts)) return;
          const activeIds = new Set(activeProducts.map(p => p._id));
          const validItems = cartItems.filter(item => activeIds.has(item.productId));
          if (validItems.length !== cartItems.length) {
            setCartItems(validItems);
            localStorage.setItem('cart', JSON.stringify(validItems));
          }
        })
        .catch(() => {});
    }, [cartItems.length]);

    const totalAmount = cartItems.reduce((acc, item) => acc + ((item.price || item.product?.discountedPrice || item.product?.price || 0) * item.quantity), 0);
    const totalItems = cartItems.reduce((acc, item) => acc + item.quantity, 0);

    return (
        <CartContext.Provider value={{ 
            cartItems, 
            addToCart, 
            removeFromCart, 
            updateQuantity, 
            clearCart, 
            totalAmount, 
            totalItems,
            comboResult
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => useContext(CartContext);
