import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import OpeningAnimation from './components/OpeningAnimation';
import ScrollToTop from './components/ScrollToTop'; // Import the new component
import { MessageCircle, Flame } from 'lucide-react';

// Real Components
import HomePage from './pages/HomePage';
import ProductPage from './pages/ProductPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderConfirmationPage from './pages/OrderConfirmationPage';
import OrderTrackingPage from './pages/OrderTrackingPage';
import AboutPage from './pages/AboutPage';
import PrivacyPage from './pages/PrivacyPage';
import TermsPage from './pages/TermsPage';
import ShippingPage from './pages/ShippingPage';
import ReturnsPage from './pages/ReturnsPage';
import LoginPage from './pages/LoginPage';
import ProfilePage from './pages/ProfilePage';
import AdminPage from './pages/AdminPage';

// Protected Route Component
const ProtectedRoute = ({ children, adminOnly = false }) => {
    const { user, loading } = useAuth();

    if (loading) return <div className="p-20 text-center text-primary-gold">Loading...</div>;
    
    if (!user) {
        return <Navigate to="/login" />;
    }

    if (adminOnly && user.role !== 'admin') {
        return <Navigate to="/" />;
    }

    return children;
};

function App() {
  const [isAnimated, setIsAnimated] = useState(false);

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <ScrollToTop /> {/* Use the new component */}
          <div className="min-h-screen bg-background text-text-light font-inter">
            {!isAnimated && <OpeningAnimation onComplete={() => setIsAnimated(true)} />}
            <Navbar />
            <main>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/product/:id" element={<ProductPage />} />
                <Route path="/cart" element={<CartPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/privacy-policy" element={<PrivacyPage />} />
                <Route path="/terms-conditions" element={<TermsPage />} />
                <Route path="/shipping-policy" element={<ShippingPage />} />
                <Route path="/returns-refunds" element={<ReturnsPage />} />
                <Route path="/login" element={<LoginPage />} />
                
                {/* Protected Routes */}
                <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
                <Route path="/order-confirmation/:orderId" element={<ProtectedRoute><OrderConfirmationPage /></ProtectedRoute>} />
                <Route path="/track/:orderId" element={<ProtectedRoute><OrderTrackingPage /></ProtectedRoute>} />
                <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
                
                {/* Admin Route */}
                <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminPage /></ProtectedRoute>} />
              </Routes>
            </main>

            {/* Footer */}
            <footer className="bg-background border-t border-[#222] py-12 px-4 mt-20">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center text-center md:text-left gap-8">
                    <div className="flex flex-col items-center md:items-start">
                        <Flame className="text-primary-gold mb-2" size={32} fill="currentColor" />
                        <span className="text-3xl font-bebas text-text-light tracking-wide uppercase">Vāsas</span>
                        <p className="text-text-light/50 font-inter text-sm mt-2 max-w-xs">Where Style Meets Soul: Fusing timeless wisdom with modern street culture.</p>
                    </div>
                    <div className="flex flex-col gap-4">
                        <h4 className="text-xl font-bebas text-primary-gold tracking-wide uppercase">Quick Links</h4>
                        <ul className="space-y-2 text-text-light/70 text-lg font-inter">
                            <li><Link to="/about" className="hover:text-primary-gold transition-colors">About Us</Link></li>
                            <li><Link to="/shipping-policy" className="hover:text-primary-gold transition-colors">Shipping Policy</Link></li>
                            <li><Link to="/returns-refunds" className="hover:text-primary-gold transition-colors">Returns & Refunds</Link></li>
                            <li><Link to="/privacy-policy" className="hover:text-primary-gold transition-colors">Privacy Policy</Link></li>
                            <li><Link to="/terms-conditions" className="hover:text-primary-gold transition-colors">Terms & Conditions</Link></li>
                        </ul>
                    </div>
                    <div className="flex flex-col gap-4">
                        <h4 className="text-xl font-bebas text-primary-gold tracking-wide uppercase">Contact</h4>
                        <ul className="space-y-2 text-text-light/70 text-lg font-inter">
                            <li>Email: <a href="mailto:support@vasas.com" className="hover:text-primary-gold transition-colors">support@vasas.com</a></li>
                            <li>WhatsApp: <a href="https://wa.me/919999999999" target="_blank" rel="noopener noreferrer" className="hover:text-primary-gold transition-colors">+91 9999999999</a></li>
                        </ul>
                    </div>
                </div>
                <div className="text-center text-text-light/40 text-sm mt-12 pt-8 border-t border-[#222]/50">
                    &copy; {new Date().getFullYear()} Vāsas. All rights reserved.
                </div>
            </footer>

            {/* Floating WhatsApp Button */}
            <a 
              href="https://wa.me/919999999999" 
              target="_blank" 
              rel="noopener noreferrer"
              className="fixed bottom-8 right-8 w-16 h-16 bg-[#25D366] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-95 transition-all z-[100] group"
              title="Chat on WhatsApp"
            >
              <MessageCircle size={32} fill="currentColor" />
              <span className="absolute right-full mr-4 bg-white text-[#111] px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                Need Help? Chat with us
              </span>
            </a>
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
