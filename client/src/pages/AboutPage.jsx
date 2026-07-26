import React from 'react';
import { Flame, ShieldCheck, Heart, Truck, MessageCircle } from 'lucide-react';

const AboutPage = () => {
    const values = [
        {
            title: "Premium Quality",
            description: "We use 100% premium bio-washed cotton and high-density prints for ultimate durability and comfort.",
            icon: ShieldCheck
        },
        {
            title: "Indian Roots",
            description: "Every design is inspired by rich cultural storytelling, reimagined for the modern warrior.",
            icon: Heart
        },
        {
            title: "Fast Delivery",
            description: "Automated fulfillment via our print partner ensures your order is prepared and shipped with maximum efficiency.",
            icon: Truck
        }
    ];

    return (
        <div className="min-h-screen pt-24 pb-20">
            {/* Hero Section */}
            <section className="relative py-20 px-4 text-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-primary-gold/5 to-transparent opacity-50"></div>
                <div className="relative z-10 max-w-4xl mx-auto">
                    <h1 className="text-7xl md:text-9xl font-bebas text-primary-gold tracking-tighter mb-4">OUR STORY</h1>
                    <div className="h-1.5 w-48 bg-accent-saffron mx-auto mb-12 rounded-full"></div>
                    
                    <p className="text-lg md:text-xl text-primary-gold/90 font-inter font-medium tracking-wide mb-8">
                        Where Style Meets Soul
                    </p>
                    <div className="space-y-6 text-xl text-text-light/70 font-inter leading-relaxed max-w-3xl mx-auto">
                        <p>
                            <span className="text-text-light font-bold">Vāsas</span> was born from a simple idea: 
                            <span className="text-text-light font-bold"> where style meets soul</span>—fusing the timeless
                            wisdom and symbolism with the raw energy of modern street culture.
                        </p>
                        <p>
                            In every rep and every set, there is a battle. We believe that what you wear 
                            should reflect the warrior within. Our designs are more than just apparel; 
                            they are icons of strength, discipline, and intention.
                        </p>
                    </div>
                </div>
            </section>

            {/* Values Grid */}
            <section className="max-w-7xl mx-auto px-4 py-20">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {values.map((value, idx) => {
                        const Icon = value.icon;
                        return (
                            <div key={idx} className="bg-card-bg p-10 rounded-3xl border border-[#222] hover:border-primary-gold/30 transition-all group flex flex-col items-center text-center shadow-xl">
                                <div className="w-16 h-16 bg-[#111] rounded-2xl flex items-center justify-center text-primary-gold mb-6 group-hover:scale-110 transition-transform border border-primary-gold/10">
                                    <Icon size={32} />
                                </div>
                                <h3 className="text-3xl font-bebas text-text-light tracking-wide uppercase mb-4">{value.title}</h3>
                                <p className="text-text-light/50 font-inter leading-relaxed">{value.description}</p>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* CTA Section */}
            <section className="max-w-4xl mx-auto px-4 text-center mt-20">
                <div className="bg-gradient-to-r from-card-bg to-[#0a0a0a] p-12 rounded-[40px] border border-[#222] shadow-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-gold/5 blur-[100px] -z-0"></div>
                    <div className="relative z-10 flex flex-col items-center gap-8">
                        <Flame className="text-primary-gold animate-pulse" size={48} fill="currentColor" />
                        <h2 className="text-5xl font-bebas text-text-light tracking-tight uppercase">Join the Brotherhood</h2>
                        <p className="text-text-light/60 font-inter max-w-xl">Have questions about our designs or want to suggest a new mythological character? We're always listening.</p>
                        <a 
                            href="https://wa.me/919999999999" 
                            target="_blank"
                            className="bg-primary-gold text-background font-bold px-12 py-5 rounded-full uppercase tracking-widest text-lg flex items-center gap-3 hover:scale-105 transition-all shadow-xl shadow-primary-gold/10"
                        >
                            <MessageCircle size={24} fill="currentColor" />
                            Chat on WhatsApp
                        </a>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default AboutPage;
