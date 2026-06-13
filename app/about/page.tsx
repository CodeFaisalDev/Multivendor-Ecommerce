'use client';

import React from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';
import { Sparkles, Compass, ShieldCheck } from 'lucide-react';

export default function AboutPage() {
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
            Our Story
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight mt-3">About Nitec Brand</h1>
          <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-400 font-bold max-w-2xl mt-1.5 leading-relaxed leading-5">
            We exist at the intersection of extreme high-fidelity engineering, premium structural minimalist design, and clean user experience.
          </p>
        </div>

        {/* Corporate details Bento */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 text-left">
          <div className="md:col-span-8 bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800/60 rounded-3xl p-8 space-y-6 text-xs sm:text-sm text-gray-500 dark:text-zinc-400 font-semibold leading-relaxed transition-colors">
            <h2 className="text-xl font-black text-gray-900 dark:text-white">Redefining Tech Hardware Distribution</h2>
            <p>Founded in 2026, Nitec was established to resolve a massive pain point in consumer electronics: the proliferation of sub-par, over-marketed devices built from cheap plastic parts.</p>
            <p>We work directly with industrial designers and premium micro-factories to curate and distribute gadget products engineered from grade-5 titanium, aerospace aluminum, and sound-absorbing foam cushioning. Every device cataloged in our shop has undergone intense specifications audits, sound testing, and drop-proof calculations.</p>
            <p>Our global fulfillment centers process and dispatch orders via express logistics, providing seamless tracking maps so you know exactly when your next generation gear is arriving.</p>
          </div>

          <div className="md:col-span-4 flex flex-col space-y-6">
            <div className="bg-[#1f2937] dark:bg-zinc-900 border dark:border-zinc-800 text-white rounded-3xl p-6 flex flex-col justify-between h-48 transition-colors">
              <Compass className="w-8 h-8 text-[#bffd30]" />
              <div>
                <h3 className="font-extrabold text-sm text-white">Our Mission</h3>
                <p className="text-[11px] text-gray-300 dark:text-zinc-400 mt-1">To curate and supply the highest-performing consumer hardware platforms on the planet.</p>
              </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800/60 rounded-3xl p-6 flex flex-col justify-between h-48 transition-colors">
              <Sparkles className="w-8 h-8 text-blue-600 dark:text-blue-400 animate-pulse" />
              <div>
                <h3 className="font-extrabold text-sm text-gray-950 dark:text-white">Aesthetic Values</h3>
                <p className="text-[11px] text-gray-400 dark:text-zinc-400 font-semibold mt-1">Minimalist bento-grid visual systems and gorgeous color selections.</p>
              </div>
            </div>
          </div>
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
            <a href="/services" className="hover:text-gray-900 dark:hover:text-white transition">Services</a>
            <a href="/terms" className="hover:text-gray-900 dark:hover:text-white transition">Terms</a>
            <a href="/contact" className="hover:text-gray-900 dark:hover:text-white transition">Contact</a>
          </div>
          <p>© 2026 Nitec. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
