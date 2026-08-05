import React from 'react';
import { ShieldCheck, Lock, Mail } from 'lucide-react';

const PrivacyPage = () => {
    return (
        <div className="min-h-screen pt-24 pb-20">
            {/* Hero Section */}
            <section className="relative py-20 px-4 text-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary-gold/5 to-transparent opacity-50"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-7xl md:text-9xl font-bebas text-primary-gold tracking-tighter mb-4">PRIVACY POLICY</h1>
                    <div className="h-1.5 w-48 bg-accent-saffron mx-auto mb-12 rounded-full"></div>
                    
                    <p className="text-lg md:text-xl text-primary-gold/90 font-inter font-medium tracking-wide mb-8">
                        Your Trust, Our Priority
                    </p>
                    <div className="space-y-6 text-xl text-text-light/70 font-inter leading-relaxed max-w-3xl mx-auto">
                        <p>
                            At <span className="text-text-light font-bold">Vāsas</span>, we are committed to protecting your privacy. This policy outlines how we collect, use, and safeguard your personal information.
                        </p>
                    </div>
                </div>
            </section>

            {/* Content Section */}
            <section className="max-w-4xl mx-auto px-4 py-20">
                <div className="space-y-12 text-lg text-text-light/70 font-inter leading-relaxed">
                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Lock size={32} />
                            Information We Collect
                        </h2>
                        <p className="mb-4">We collect personal information that you voluntarily provide to us when you register on the site, place an order, or contact us. This information may include:</p>
                        <ul className="list-disc list-inside space-y-2 pl-4">
                            <li>Your Name</li>
                            <li>Email Address</li>
                            <li>Phone Number</li>
                            <li>Shipping Address</li>
                            <li>Order History</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <ShieldCheck size={32} />
                            How We Use Your Information
                        </h2>
                        <p className="mb-4">We use the information we collect for the following purposes:</p>
                        <ul className="list-disc list-inside space-y-2 pl-4">
                            <li>To process and fulfill your orders, including sharing necessary details with our print-on-demand partner, Qikink, and payment gateway, Razorpay.</li>
                            <li>To communicate with you about your orders, products, services, and promotional offers.</li>
                            <li>To improve our website and customer service.</li>
                            <li>To comply with legal obligations.</li>
                        </ul>
                        <p className="mt-4"><span className="text-text-light font-bold">We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties.</span></p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Mail size={32} />
                            Contact Us
                        </h2>
                        <p className="mb-4">If you have any questions about this Privacy Policy or wish to request the deletion of your personal data, please contact us:</p>
                        <p className="text-text-light font-bold">Email: support@vasas.com</p>
                        <p className="text-text-light font-bold">WhatsApp: +91 9999999999</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default PrivacyPage;
