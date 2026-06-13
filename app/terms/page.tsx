'use client';

import React from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';

export default function TermsPage() {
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
            Legal Directory
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight mt-3">Terms of Service & Privacy Policy</h1>
          <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-400 font-bold max-w-2xl mt-1.5 leading-relaxed leading-5">
            Effective Date: June 13, 2026. Please read these terms carefully before utilizing our premium e-commerce services or ordering hardware devices.
          </p>
        </div>

        {/* Legal Text Block */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-8 border border-[#e5e8e1]/60 dark:border-zinc-800/60 shadow-sm text-left space-y-8 max-w-4xl text-xs sm:text-sm text-gray-500 dark:text-zinc-400 font-semibold leading-relaxed transition-colors">
          
          <div className="space-y-3">
            <h2 className="text-lg font-black text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2">1. Terms of Use Agreement</h2>
            <p>By browsing, accessing, or placing simulated sandbox orders on the Nitec storefront, you represent that you agree to be bound by these legal guidelines and agree to operate within sandbox checkout rules.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-black text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2">2. Warranty Coverage</h2>
            <p>Nitec provides a 24-Month official brand warranty covering electronic faults. This warranty does not cover issues arising from personal negligence, unauthorized hardware modifications, water submersion beyond IP rating thresholds, or physical drops.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-black text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2">3. Sandbox Checkout & Orders</h2>
            <p>All checkouts conducted on this platform are for demonstration and testing purposes. Payment simulations do not process actual credit routing parameters, and order invoices represent mock templates. Actual physical hardware delivery is contingent on custom retail routing outside the sandbox environment.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-black text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2">4. Privacy Policy & Data Collection</h2>
            <p>We respect your privacy. All user profile records (email, shipping addresses) are stored securely inside our serverless Neon database framework. We do not sell user data to advertising entities. Sandbox cookies are utilized to manage logged-in sessions and persist the local storage shopping cart.</p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-black text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2">5. Updates to Terms</h2>
            <p>We reserve the right to modify these terms. Continued usage of our website catalog indicates acceptance of updated legal conditions.</p>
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
            <a href="/about" className="hover:text-gray-900 dark:hover:text-white transition">About</a>
            <a href="/contact" className="hover:text-gray-900 dark:hover:text-white transition">Contact</a>
          </div>
          <p>© 2026 Nitec. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
