import React from 'react';
import { Truck, Clock, Package } from 'lucide-react';

const ShippingPage = () => {
    return (
        <div className="min-h-screen pt-24 pb-20">
            {/* Hero Section */}
            <section className="relative py-20 px-4 text-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary-gold/5 to-transparent opacity-50"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-7xl md:text-9xl font-bebas text-primary-gold tracking-tighter mb-4">SHIPPING POLICY</h1>
                    <div className="h-1.5 w-48 bg-accent-saffron mx-auto mb-12 rounded-full"></div>
                    
                    <p className="text-lg md:text-xl text-primary-gold/90 font-inter font-medium tracking-wide mb-8">
                        Your Order, Delivered
                    </p>
                    <div className="space-y-6 text-xl text-text-light/70 font-inter leading-relaxed max-w-3xl mx-auto">
                        <p>
                            At <span className="text-text-light font-bold">Vāsas</span>, we ensure a smooth and efficient delivery process for your unique custom-printed apparel.
                        </p>
                    </div>
                </div>
            </section>

            {/* Content Section */}
            <section className="max-w-4xl mx-auto px-4 py-20">
                <div className="space-y-12 text-lg text-text-light/70 font-inter leading-relaxed">
                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Clock size={32} />
                            Order Processing (2-4 Business Days)
                        </h2>
                        <p>
                            Every item at Vāsas is custom printed on-demand after you place your order. Our fulfillment partner, <span className="text-text-light font-bold">Qikink</span>, processes and prints your order with meticulous care. This usually takes <span className="text-text-light font-bold">2-4 business days</span>.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Truck size={32} />
                            Shipping Time (3-6 Business Days)
                        </h2>
                        <p>
                            Once your item is printed and ready, it is then shipped out. Shipping typically takes <span className="text-text-light font-bold">3-6 business days</span>, depending on your location within India.
                        </p>
                    </div>

                    <div>
                        <h2 className="text-4xl font-bebas text-primary-gold tracking-wide uppercase mb-6 flex items-center gap-3">
                            <Package size={32} />
                            Total Estimated Delivery (5-10 Business Days)
                        </h2>
                        <p>
                            Combining processing and shipping times, you can expect your Vāsas order to be delivered within an estimated total of <span className="text-text-light font-bold">5-10 business days</span> from the date of purchase.
                        </p>
                        <p className="mt-4">
                            Please note that during peak seasons or promotional periods, processing and shipping times may be subject to slight delays. We appreciate your patience and understanding.
                        </p>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default ShippingPage;
