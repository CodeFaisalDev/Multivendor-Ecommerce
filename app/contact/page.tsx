'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';
import { Mail, Phone, MapPin, Send, Check } from 'lucide-react';

export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState('');
  const [sent, setSent] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim() && email.trim() && msg.trim()) {
      setSent(true);
      setName('');
      setEmail('');
      setMsg('');
      setTimeout(() => setSent(false), 5000);
    }
  };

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
            Connect
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white tracking-tight mt-3">Contact Customer Care</h1>
          <p className="text-xs sm:text-sm text-gray-400 dark:text-gray-400 font-bold max-w-2xl mt-1.5 leading-relaxed leading-5">
            We are here to help. Reach out to our tech specialists for ordering assistance, specs queries, or business partnership programs.
          </p>
        </div>

        {/* Contact Block Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left">
          
          {/* Direct Details (Col-span 5) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-[#e5e8e1]/60 dark:border-zinc-800/60 shadow-sm space-y-6 transition-colors">
              <h3 className="text-lg font-black text-gray-950 dark:text-white border-b dark:border-zinc-800 pb-3 uppercase tracking-wide">Direct Touchpoints</h3>
              
              <div className="flex items-start space-x-3.5">
                <div className="bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 p-2.5 rounded-xl border dark:border-zinc-800 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-gray-950 dark:text-white">Email Support</h4>
                  <p className="text-xs text-gray-400 dark:text-zinc-400 font-semibold mt-0.5 font-sans">care@nitec-gadgets.com</p>
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold">Response within 12 hours.</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="bg-emerald-50 dark:bg-emerald-955/20 text-emerald-600 dark:text-emerald-400 p-2.5 rounded-xl border dark:border-zinc-800 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-gray-950 dark:text-white">WhatsApp & Direct Calls</h4>
                  <p className="text-xs text-gray-900 dark:text-white font-bold mt-0.5 font-sans">+880 1304-236026</p>
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold">Monday - Friday: 9 AM - 6 PM GMT+6</p>
                </div>
              </div>

              <div className="flex items-start space-x-3.5">
                <div className="bg-orange-50 dark:bg-orange-955/20 text-orange-600 dark:text-orange-400 p-2.5 rounded-xl border dark:border-zinc-800 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-gray-950 dark:text-white">Fulfillment Hub</h4>
                  <p className="text-xs text-gray-400 dark:text-zinc-400 font-semibold mt-0.5 font-sans">Mirpur, Sector 10, Dhaka 1216, Bangladesh</p>
                  <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-bold">Corporate headquarters & shipping warehouse.</p>
                </div>
              </div>
            </div>

            {/* Simulated map graphic */}
            <div className="bg-white dark:bg-zinc-900 rounded-3xl p-4 border border-[#e5e8e1]/60 dark:border-zinc-800/60 shadow-sm h-48 relative overflow-hidden flex items-center justify-center transition-colors">
              {/* Grid map placeholder */}
              <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] dark:bg-[radial-gradient(#27272a_1px,transparent_1px)] [background-size:16px_16px] opacity-60"></div>
              <div className="z-10 bg-gray-950 dark:bg-zinc-950 text-[#bffd30] rounded-2xl px-5 py-3 shadow-lg border border-gray-800 dark:border-zinc-800 flex items-center space-x-2 text-xs font-bold animate-pulse">
                <MapPin className="w-4 h-4" />
                <span>Nitec HQ: Dhaka, Bangladesh</span>
              </div>
            </div>
          </div>

          {/* Form inputs (Col-span 7) */}
          <div className="lg:col-span-7 bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-8 border border-[#e5e8e1]/60 dark:border-zinc-800/60 shadow-sm transition-colors">
            <h3 className="text-lg font-black text-gray-950 dark:text-white border-b dark:border-zinc-800 pb-3 uppercase tracking-wide">Write Us a Message</h3>
            
            <form onSubmit={handleContactSubmit} className="space-y-4 pt-4">
              {sent && (
                <div className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 text-xs font-bold px-4 py-2.5 rounded-xl border border-green-100 dark:border-green-900/50 flex items-center space-x-1.5">
                  <Check className="w-4 h-4" />
                  <span>Your message has been sent successfully! Our team will contact you shortly.</span>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-widest">Full Name</label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-gray-400 dark:focus:border-zinc-700 transition"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-widest">Email Address</label>
                  <input
                    type="email"
                    placeholder="e.g. john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-gray-400 dark:focus:border-zinc-700 transition"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                 <label className="text-[10px] font-bold text-gray-500 dark:text-zinc-400 uppercase tracking-widest">Message comments</label>
                <textarea
                  placeholder="How can we assist you with our catalog gadgets?"
                  value={msg}
                  onChange={(e) => setMsg(e.target.value)}
                   className="w-full min-h-[120px] bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-gray-400 dark:focus:border-zinc-700 transition resize-y"
                  required
                />
              </div>

              <button 
                type="submit" 
                className="bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-black rounded-xl px-6 py-3 font-bold text-xs flex items-center space-x-2 cursor-pointer transition shadow"
              >
                <span>Send Message</span>
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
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
            <a href="/terms" className="hover:text-gray-900 dark:hover:text-white transition">Terms</a>
          </div>
          <p>© 2026 Nitec. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
