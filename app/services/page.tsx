'use client';

import React from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';
import { ShieldCheck, Truck, MessageSquare, RotateCcw, Wrench, RefreshCw } from 'lucide-react';

export default function ServicesPage() {
  const servicesList = [
    {
      icon: <ShieldCheck className="w-8 h-8 text-blue-600" />,
      title: '24-Month Brand Warranty',
      desc: 'All premium gadgets seeded on Nitec automatically qualify for our comprehensive 2-year warranty covering physical parts and motherboard faults.'
    },
    {
      icon: <Truck className="w-8 h-8 text-[#bffd30]" />,
      title: 'Global Express Delivery',
      desc: 'We partner with leading air freight handlers to ship devices worldwide in double-walled, custom shockproof packaging within 2 to 5 business days.'
    },
    {
      icon: <MessageSquare className="w-8 h-8 text-emerald-600" />,
      title: 'Direct WhatsApp Support',
      desc: 'Instant access to human assistance. Check stock status, query specifications, or place custom orders directly through our WhatsApp hotline (+8801304236026).'
    },
    {
      icon: <RotateCcw className="w-8 h-8 text-orange-500" />,
      title: '30-Day Returns & Exchanges',
      desc: 'Hassle-free 30-day return policy for unopened items. Returns are processed automatically back to the original funding account within 5 business days.'
    },
    {
      icon: <Wrench className="w-8 h-8 text-purple-500" />,
      title: 'Professional Tech Setup',
      desc: 'Get online support from our engineers for installing custom firmware, configuring smart home rings, or optimizing mechanical keyboard layouts.'
    },
    {
      icon: <RefreshCw className="w-8 h-8 text-cyan-500" />,
      title: 'Premium Trade-In Program',
      desc: 'Upgrade effortlessly. Submit your current generation device specs to qualify for immediate discount trade-in values towards newer models.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      {/* Navigation Header */}
      <Header />

      {/* Cart Drawer */}
      <CartSheet />

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-4 sm:px-6 py-10 space-y-12">
        {/* Banner Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-[24px] p-8 sm:p-10 border border-[#e5e8e1]/60 dark:border-zinc-800/60 shadow-sm text-left transition-colors">
          <span className="text-xs text-blue-600 dark:text-blue-400 font-bold uppercase tracking-widest bg-blue-50 dark:bg-blue-950/20 px-3 py-1 rounded-full">
            Our Commitments
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight mt-3">Nitec Premium Services</h1>
          <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-400 font-bold max-w-2xl mt-1.5 leading-relaxed leading-5">
            We don't just sell electronics; we build comprehensive hardware ecosystems backed by express logistics, expert engineers, and absolute customer care.
          </p>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {servicesList.map((service, idx) => (
            <div key={idx} className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-[#e5e8e1]/60 dark:border-zinc-800/60 shadow-sm flex flex-col justify-between text-left h-60 transition-colors">
              <div className="bg-gray-50 dark:bg-zinc-950 border dark:border-zinc-800 rounded-2xl w-14 h-14 flex items-center justify-center shadow-inner">
                {service.icon}
              </div>
              <div className="space-y-1">
                <h3 className="font-black text-base text-gray-950 dark:text-white">{service.title}</h3>
                <p className="text-xs text-gray-400 dark:text-zinc-400 font-semibold leading-relaxed">{service.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Simple Footer */}
      <footer className="border-t border-[#e5e8e1]/60 dark:border-zinc-800/60 bg-white dark:bg-zinc-900 py-12 px-6 mt-16 text-center text-xs text-gray-400 dark:text-zinc-500 transition-colors">
        <div className="max-w-[1440px] mx-auto w-full flex flex-col sm:flex-row justify-between items-center gap-4 font-bold">
          <span className="font-bold text-gray-900 dark:text-white text-sm tracking-tight flex items-center">
            <span className="bg-gray-900 dark:bg-white text-white dark:text-black w-6 h-6 rounded flex items-center justify-center font-extrabold mr-1.5">N</span>
            nitec.
          </span>
          <div className="flex space-x-6 text-gray-500 dark:text-zinc-400">
            <a href="/" className="hover:text-gray-900 dark:hover:text-white transition">Home</a>
            <a href="/shop" className="hover:text-gray-900 dark:hover:text-white transition">Shop</a>
            <a href="/about" className="hover:text-gray-900 dark:hover:text-white transition">About</a>
            <a href="/terms" className="hover:text-gray-900 dark:hover:text-white transition">Terms</a>
            <a href="/contact" className="hover:text-gray-900 dark:hover:text-white transition">Contact</a>
          </div>
          <p>© 2026 Nitec. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
