'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';
import { useApp } from '@/app/context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Tag, 
  Info,
  ChevronRight,
  ShieldCheck,
  RotateCcw
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function CartPage() {
  const { cart, removeFromCart, updateQuantity, clearCart } = useApp();
  const router = useRouter();

  // Coupon promo code logic
  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponMessage, setCouponMessage] = useState('');
  const [couponError, setCouponError] = useState('');

  const subtotal = cart.reduce((acc, item) => acc + (parseFloat(item.price) * item.quantity), 0);
  const discountAmount = subtotal * (discountPercent / 100);
  const shipping = subtotal > 150 ? 0 : subtotal === 0 ? 0 : 15;
  const tax = (subtotal - discountAmount) * 0.08; // 8% sales tax
  const totalAmount = subtotal - discountAmount + shipping + tax;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    setCouponMessage('');

    const code = couponCode.trim().toUpperCase();
    if (code === 'GADGET10') {
      setDiscountPercent(10);
      setCouponMessage('Promo code GADGET10 applied successfully! 10% off.');
    } else if (code === 'SUPERHERO') {
      setDiscountPercent(20);
      setCouponMessage('Promo code SUPERHERO applied successfully! 20% off.');
    } else if (code === '') {
      setCouponError('Please enter a coupon code.');
    } else {
      setCouponError('Invalid coupon code. Try GADGET10 or SUPERHERO.');
    }
  };

  const handleCheckoutRedirect = () => {
    // Save coupon details in session storage for checkout use
    sessionStorage.setItem('checkout_discount_pct', discountPercent.toString());
    sessionStorage.setItem('checkout_coupon_code', couponCode.trim().toUpperCase());
    router.push('/checkout');
  };

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      <Header />
      <CartSheet />

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8">
        
        {/* Page title */}
        <div className="space-y-1 mb-8 text-left">
          <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">
            Shopping Cart
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Your Selected Gear
          </h1>
        </div>

        {cart.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-16 text-center max-w-xl mx-auto space-y-5 transition-colors"
          >
            <div className="w-16 h-16 bg-gray-50 dark:bg-zinc-950 rounded-full flex items-center justify-center mx-auto text-gray-400">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="font-extrabold text-lg text-gray-900 dark:text-white">Your Cart is Empty</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold max-w-xs mx-auto leading-relaxed">
                You haven't added any products to your shopping cart yet. Check out our latest collections.
              </p>
            </div>
            <div className="pt-2">
              <Link 
                href="/shop" 
                className="inline-flex items-center space-x-2 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-black font-bold text-xs px-6 py-3.5 rounded-full transition shadow cursor-pointer"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Cart List */}
            <div className="lg:col-span-8 space-y-4">
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm transition-colors duration-300">
                <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                  <span className="font-extrabold text-sm uppercase tracking-wider">
                    Cart Items ({cart.reduce((s, i) => s + i.quantity, 0)})
                  </span>
                  <button 
                    onClick={clearCart} 
                    className="text-[10px] font-black uppercase tracking-wider text-red-600 hover:underline flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Clear All
                  </button>
                </div>

                <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                  <AnimatePresence initial={false}>
                    {cart.map((item) => (
                      <motion.div 
                        key={`${item.id}-${item.color}`}
                        initial={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0, overflow: 'hidden' }}
                        transition={{ duration: 0.3 }}
                        className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-left"
                      >
                        <div className="flex items-center space-x-4">
                          {/* Image Box */}
                          <div className="w-20 h-20 bg-gray-50 dark:bg-zinc-950/20 rounded-xl overflow-hidden relative shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>

                          {/* Details */}
                          <div className="space-y-1">
                            <Link href={`/products/${item.id}`}>
                              <h3 className="font-extrabold text-sm text-gray-900 dark:text-white hover:text-blue-600 transition line-clamp-1">
                                {item.name}
                              </h3>
                            </Link>
                            <div className="flex items-center space-x-2 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                              <span>Color:</span>
                              <span 
                                className="w-2.5 h-2.5 rounded-full border border-gray-200" 
                                style={{ backgroundColor: item.color }} 
                              />
                            </div>
                            <div className="font-black text-xs text-gray-900 dark:text-white sm:hidden">
                              ${item.price} each
                            </div>
                          </div>
                        </div>

                        {/* Adjust qty & price */}
                        <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-6">
                          {/* Stepper controls */}
                          <div className="flex items-center space-x-1.5 bg-gray-50 dark:bg-zinc-950 p-1.5 rounded-xl border border-gray-200 dark:border-zinc-800 shadow-inner">
                            <button
                              onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                              className="p-1 hover:bg-white dark:hover:bg-zinc-900 rounded-lg text-gray-500 dark:text-gray-400 transition cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-black text-gray-900 dark:text-white px-2.5">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                              className="p-1 hover:bg-white dark:hover:bg-zinc-900 rounded-lg text-gray-500 dark:text-gray-400 transition cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          {/* Line total price */}
                          <div className="text-right shrink-0">
                            <div className="font-black text-sm text-gray-950 dark:text-white">
                              ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                            </div>
                            <div className="text-[10px] text-gray-400 font-bold hidden sm:block">
                              ${item.price} each
                            </div>
                          </div>

                          {/* Remove button */}
                          <button
                            onClick={() => removeFromCart(item.id, item.color)}
                            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl transition cursor-pointer"
                            title="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>

              {/* Secure checkout assurances */}
              <div className="flex items-center space-x-2.5 text-xs text-gray-400 font-semibold pl-2">
                <ShieldCheck className="w-4.5 h-4.5 text-emerald-500" />
                <span>SSL Secured Checkout. 30-Day Money Back Guarantee.</span>
              </div>
            </div>

            {/* Right Summary Panel */}
            <div className="lg:col-span-4 space-y-4">
              
              {/* Coupon block */}
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors duration-300">
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider block text-left">
                  Apply Discount Coupon
                </label>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <input
                    type="text"
                    placeholder="e.g. GADGET10"
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600"
                  />
                  <button
                    type="submit"
                    className="bg-gray-900 hover:bg-gray-800 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-white rounded-xl px-4 py-2.5 text-xs font-bold transition flex items-center justify-center space-x-1 cursor-pointer shrink-0"
                  >
                    <Tag className="w-3.5 h-3.5" />
                    <span>Apply</span>
                  </button>
                </form>

                {couponMessage && (
                  <p className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 text-left flex items-start gap-1">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    {couponMessage}
                  </p>
                )}

                {couponError && (
                  <p className="text-[11px] font-bold text-red-600 dark:text-red-400 text-left flex items-start gap-1">
                    <Info className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    {couponError}
                  </p>
                )}

                <div className="text-[10px] text-gray-400 font-semibold leading-relaxed border-t dark:border-zinc-800 pt-3 text-left">
                  * Try entering coupon <span className="font-bold text-gray-900 dark:text-gray-100">GADGET10</span> (10% Off) or <span className="font-bold text-gray-900 dark:text-gray-100">SUPERHERO</span> (20% Off) for testing.
                </div>
              </div>

              {/* Order total card */}
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors duration-300">
                <span className="font-extrabold text-sm uppercase tracking-wider block border-b border-gray-100 dark:border-zinc-800 pb-3 text-left">
                  Order Summary
                </span>

                <div className="space-y-2.5 text-xs font-semibold text-gray-500 dark:text-gray-400">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-gray-900 dark:text-white font-extrabold">${subtotal.toFixed(2)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount ({discountPercent}%)</span>
                      <span className="font-extrabold">-${discountAmount.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span>Shipping</span>
                    {shipping === 0 ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-extrabold">FREE</span>
                    ) : (
                      <span className="text-gray-900 dark:text-white font-extrabold">${shipping.toFixed(2)}</span>
                    )}
                  </div>

                  <div className="flex justify-between">
                    <span>Estimated Tax (8%)</span>
                    <span className="text-gray-900 dark:text-white font-extrabold">${tax.toFixed(2)}</span>
                  </div>

                  <div className="border-t border-gray-100 dark:border-zinc-800 pt-3 flex justify-between text-sm font-black text-gray-950 dark:text-white mt-1">
                    <span>Grand Total</span>
                    <span className="text-lg font-black">${totalAmount.toFixed(2)}</span>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    onClick={handleCheckoutRedirect}
                    className="w-full py-4 bg-gray-950 hover:bg-blue-600 dark:bg-white dark:hover:bg-blue-600 text-white dark:text-zinc-950 dark:hover:text-white font-bold rounded-2xl transition flex items-center justify-center space-x-2 shadow-md cursor-pointer"
                  >
                    <span>Proceed to Checkout</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-center pt-2">
                  <Link 
                    href="/shop" 
                    className="text-xs font-bold text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white transition"
                  >
                    Continue Shopping
                  </Link>
                </div>
              </div>

            </div>

          </div>
        )}

      </main>
    </div>
  );
}
