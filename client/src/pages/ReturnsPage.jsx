import React from 'react';
import { RefreshCcw, Camera, Mail } from 'lucide-react';

const ReturnsPage = () => {
    return (
        <div className="min-h-screen pt-24 pb-20">
            {/* Hero Section */}
            <section className="relative py-20 px-4 text-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary-gold/5 to-transparent opacity-50"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-7xl md:text-9xl font-bebas text-primary-gold tracking-tighter mb-4">RETURNS & REFUNDS</h1>
                    <div className="h-1.5 w-48 bg-accent-saffron mx-auto mb-12 rounded-full"></div>
                    
                    <p className="text-lg md:text-xl text-primary-gold/90 font-inter font-medium tracking-wide mb-8">
                        Our Policy on Exchanges
                    </p>
                    <div className="space-y-6 text-xl text-text-light/70 font-inter leading-relaxed max-w-3xl mx-auto">
                        <p>
                            At <span className="text-text-light font-bold">Vāsas</span>, every item is custom-printed especially for you. Due to the personalized nature of our products, our return policy is specific.
                        </p>
                    </div>
                </div>
            </section>

            {/* Content Section */}
            <section className="max-w-4xl mx-auto px-4 py-20">
                <div className="space-y-12 text-lg text-text-light/70 font-inter leading-relaxed">
                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <RefreshCcw size={32} />
                            Conditions for Returns
                        </h2>
                        <p className="mb-4">
                            We only accept returns or provide replacements under the following circumstances:
                        </p>
                        <ul className="list-disc list-inside space-y-2 pl-4">
                            <li><span className="text-text-light font-bold">Defective Item Received:</span> If the item you received has a manufacturing defect or printing error.</li>
                            <li><span className="text-text-light font-bold">Wrong Item Received:</span> If you received a different product, size, or design than what you ordered.</li>
                        </ul>
                        <p className="mt-4">
                            <span className="text-text-light font-bold">Please note: We DO NOT accept returns or offer replacements for issues related to size or fit.</span> We highly recommend reviewing our size charts carefully before placing an order.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Camera size={32} />
                            How to Initiate a Return
                        </h2>
                        <p className="mb-4">
                            If your item qualifies for a return/replacement based on the conditions above, please follow these steps:
                        </p>
                        <ul className="list-decimal list-inside space-y-2 pl-4">
                            <li>You must report the issue within <span className="text-text-light font-bold">3 days of delivery</span>.</li>
                            <li>Provide clear photo or video evidence of the defect or incorrect item.</li>
                            <li>Contact our customer support team via email or WhatsApp (details below).</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <RefreshCcw size={32} />
                            Refunds and Replacements
                        </h2>
                        <p className="mb-4">
                            After reviewing your claim and evidence, we will process either a refund or a replacement.
                        </p>
                        <ul className="list-disc list-inside space-y-2 pl-4">
                            <li>Refunds typically take <span className="text-text-light font-bold">7 business days</span> to reflect in your account.</li>
                            <li>Replacements will be processed and shipped out as a new order, with estimated delivery times similar to new purchases.</li>
                        </ul>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Mail size={32} />
                            Contact Us
                        </h2>
                        <p className="mb-4">For any return or replacement inquiries, please reach out to us:</p>
                        <p className="text-text-light font-bold">Email: support@vasas.com</p>
                        <p className="text-text-light font-bold">WhatsApp: +91 9999999999</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ReturnsPage;
