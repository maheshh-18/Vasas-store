import React from 'react';
import { Gavel, Copyright, Handshake, ShieldCheck } from 'lucide-react';

const TermsPage = () => {
    return (
        <div className="min-h-screen pt-24 pb-20">
            {/* Hero Section */}
            <section className="relative py-20 px-4 text-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary-gold/5 to-transparent opacity-50"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-7xl md:text-9xl font-bebas text-primary-gold tracking-tighter mb-4">TERMS & CONDITIONS</h1>
                    <div className="h-1.5 w-48 bg-accent-saffron mx-auto mb-12 rounded-full"></div>
                    
                    <p className="text-lg md:text-xl text-primary-gold/90 font-inter font-medium tracking-wide mb-8">
                        Guidelines for Your Vāsas Experience
                    </p>
                    <div className="space-y-6 text-xl text-text-light/70 font-inter leading-relaxed max-w-3xl mx-auto">
                        <p>
                            Welcome to <span className="text-text-light font-bold">Vāsas</span>. By accessing and using our website, you agree to comply with and be bound by these Terms & Conditions.
                        </p>
                    </div>
                </div>
            </section>

            {/* Content Section */}
            <section className="max-w-4xl mx-auto px-4 py-20">
                <div className="space-y-12 text-lg text-text-light/70 font-inter leading-relaxed">
                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Handshake size={32} />
                            Acceptance of Terms
                        </h2>
                        <p>By using the Vāsas website, you signify your acceptance of this policy. If you do not agree to this policy, please do not use our website. Your continued use of the site following the posting of changes to this policy will be deemed your acceptance of those changes.</p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Gavel size={32} />
                            Order Acceptance and Pricing
                        </h2>
                        <p>All orders placed through the website are subject to Vāsas' acceptance. We reserve the right to refuse or cancel any order for any reason. While we strive for accuracy in pricing, errors may occur. If we discover an error in the price of any goods you have ordered, we will inform you as soon as possible and give you the option of reconfirming your order at the correct price or canceling it.</p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Copyright size={32} />
                            Intellectual Property
                        </h2>
                        <p>All content on this website, including designs, text, graphics, logos, images, and software, is the property of Vāsas and protected by intellectual property laws. You may not reproduce, distribute, display, or create derivative works of any content without our express written permission.</p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <ShieldCheck size={32} />
                            Limitation of Liability
                        </h2>
                        <p>Vāsas shall not be liable for any direct, indirect, incidental, special, or consequential damages resulting from the use or inability to use our products or services, or for the cost of procurement of substitute goods and services or resulting from any goods or services purchased or obtained or messages received or transactions entered into through the website or resulting from unauthorized access to or alteration of your transmissions or data, including but not limited to, damages for loss of profits, use, data or other intangibles, even if Vāsas has been advised of the possibility of such damages.</p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Gavel size={32} />
                            Governing Law
                        </h2>
                        <p>These Terms & Conditions shall be governed by and construed in accordance with the laws of India. Any disputes arising out of or relating to these Terms & Conditions or your use of the website shall be subject to the exclusive jurisdiction of the courts located in India.</p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default TermsPage;
