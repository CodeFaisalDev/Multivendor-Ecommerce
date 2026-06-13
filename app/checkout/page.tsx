'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { useApp } from '@/app/context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CreditCard, 
  Truck, 
  ArrowLeft, 
  ArrowRight,
  Loader2, 
  Lock, 
  ShieldCheck,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function CheckoutPage() {
  const { cart, clearCart, user } = useApp();
  const router = useRouter();

  const [isOrderCompleted, setIsOrderCompleted] = useState(false);

  // Redirect to cart if empty
  useEffect(() => {
    if (cart.length === 0 && !isOrderCompleted) {
      router.push('/cart');
    }
  }, [cart, router, isOrderCompleted]);

  // Billing fields
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [orderNotes, setOrderNotes] = useState('');

  // Pre-fill user data
  useEffect(() => {
    if (user?.email) {
      setEmail(user.email);
    }
  }, [user]);

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cod'>('card');
  const [cardDetails, setCardDetails] = useState({ number: '', expiry: '', cvv: '' });
  const [showCardPortal, setShowCardPortal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // COD availability state
  const [codSupported, setCodSupported] = useState(true);
  const [codMessage, setCodMessage] = useState('');

  useEffect(() => {
    if (cart.length === 0) return;

    async function checkCod() {
      try {
        const res = await fetch('/api/checkout/validate-cod', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ productIds: cart.map(item => item.id) })
        });
        if (res.ok) {
          const data = await res.json();
          setCodSupported(data.supportsCod);
          if (!data.globalCodEnabled) {
            setCodMessage('Cash on Delivery (COD) is disabled globally.');
          } else if (!data.supportsCod) {
            setCodMessage('Cash on Delivery (COD) is unavailable because one or more products in your cart do not support it.');
          }
          // If COD is not supported, reset selection to card
          if (!data.supportsCod && paymentMethod === 'cod') {
            setPaymentMethod('card');
          }
        }
      } catch (err) {
        console.error('Failed to validate COD availability:', err);
      }
    }

    checkCod();
  }, [cart, paymentMethod]);

  // Discount details loaded from Session Storage
  const [discountPercent, setDiscountPercent] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState('');

  useEffect(() => {
    const savedPct = sessionStorage.getItem('checkout_discount_pct');
    const savedCoupon = sessionStorage.getItem('checkout_coupon_code');
    if (savedPct) setDiscountPercent(parseInt(savedPct, 10));
    if (savedCoupon) setAppliedCoupon(savedCoupon);
  }, []);

  const subtotal = cart.reduce((acc, item) => acc + (parseFloat(item.price) * item.quantity), 0);
  const discountAmount = subtotal * (discountPercent / 100);
  const shipping = subtotal > 150 ? 0 : subtotal === 0 ? 0 : 15;
  const tax = (subtotal - discountAmount) * 0.08;
  const totalAmount = subtotal - discountAmount + shipping + tax;

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !fullName || !phone || !address || !city || !postalCode) {
      setError('Please fill out all required shipping fields.');
      return;
    }

    if (paymentMethod === 'card') {
      setShowCardPortal(true);
    } else {
      processOrder();
    }
  };

  const processOrder = async () => {
    setLoading(true);
    setError('');

    try {
      // 1. Submit main checkout info
      const checkoutRes = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => ({ id: item.id, quantity: item.quantity, price: item.price })),
          email,
          fullName,
          phone,
          city,
          postalCode,
          shippingAddress: address,
          orderNotes,
          paymentMethod,
          totalAmount
        })
      });

      const checkoutData = await checkoutRes.json();
      if (!checkoutRes.ok) {
        throw new Error(checkoutData.error || 'Failed to place order.');
      }

      const orderId = checkoutData.order.id;

      // 2. If card payment, simulate payment webhook validation
      if (paymentMethod === 'card') {
        const confirmRes = await fetch('/api/checkout/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId })
        });
        const confirmData = await confirmRes.json();
        if (!confirmRes.ok) {
          throw new Error(confirmData.error || 'Failed to process card transaction.');
        }
      }

      // Order Success cleanup
      setIsOrderCompleted(true);
      clearCart();
      setShowCardPortal(false);
      router.push(`/checkout/success?orderId=${orderId}`);
    } catch (err: any) {
      setError(err.message || 'An error occurred during checkout.');
      setShowCardPortal(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      <Header />

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8">
        
        {/* Back Link */}
        <div className="mb-6 flex justify-start">
          <Link href="/cart" className="inline-flex items-center space-x-1 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Cart</span>
          </Link>
        </div>

        {cart.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Checkout Forms */}
            <form onSubmit={handleDetailsSubmit} className="lg:col-span-8 space-y-6 text-left">
              
              {/* Section 1: Customer Billing Contact */}
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors duration-300">
                <span className="font-extrabold text-sm uppercase tracking-wider block border-b border-gray-100 dark:border-zinc-800 pb-3">
                  1. Contact Information
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Email Address *</label>
                    <input
                      type="email"
                      placeholder="customer@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Phone Number *</label>
                    <input
                      type="tel"
                      placeholder="+1 (555) 000-0000"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2: Delivery Details */}
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors duration-300">
                <span className="font-extrabold text-sm uppercase tracking-wider block border-b border-gray-100 dark:border-zinc-800 pb-3">
                  2. Shipping Details
                </span>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Full Recipient Name *</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Street Address *</label>
                    <input
                      type="text"
                      placeholder="123 Smart St, Apt 4B"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      required
                      className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 dark:text-gray-300">City *</label>
                      <input
                        type="text"
                        placeholder="Silicon Valley"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        required
                        className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Postal / Zip Code *</label>
                      <input
                        type="text"
                        placeholder="94025"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        required
                        className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300">Order Notes (Optional)</label>
                    <textarea
                      placeholder="Gate code, courier instructions, etc."
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      className="w-full min-h-[90px] bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 p-3 rounded-xl text-xs font-medium text-gray-800 dark:text-gray-200 transition"
                    />
                  </div>
                </div>
              </div>

              {/* Section 3: Payment Type Selection */}
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors duration-300">
                <span className="font-extrabold text-sm uppercase tracking-wider block border-b border-gray-100 dark:border-zinc-800 pb-3">
                  3. Payment Method
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Card Option */}
                  <div 
                    onClick={() => setPaymentMethod('card')}
                    className={`border rounded-2xl p-4 flex items-center space-x-3 cursor-pointer transition ${
                      paymentMethod === 'card' 
                        ? 'bg-blue-50/40 dark:bg-blue-950/10 border-blue-400 text-blue-900 dark:text-blue-400' 
                        : 'bg-white dark:bg-zinc-950 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-white dark:bg-zinc-900 border dark:border-zinc-800 text-blue-600 dark:text-blue-400">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs">Credit/Debit Card</h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">Instant simulated confirmation</p>
                    </div>
                  </div>

                   {/* COD Option */}
                  <div 
                    onClick={() => {
                      if (codSupported) {
                        setPaymentMethod('cod');
                      }
                    }}
                    className={`border rounded-2xl p-4 flex items-center space-x-3 transition ${
                      !codSupported 
                        ? 'opacity-40 cursor-not-allowed bg-gray-55 dark:bg-zinc-900 border-gray-150 text-gray-400'
                        : paymentMethod === 'cod' 
                          ? 'bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-400 text-emerald-900 dark:text-emerald-400 cursor-pointer' 
                          : 'bg-white dark:bg-zinc-950 border-gray-200 dark:border-zinc-800 text-gray-600 dark:text-gray-400 cursor-pointer'
                    }`}
                  >
                    <div className="p-2 rounded-xl bg-white dark:bg-zinc-900 border dark:border-zinc-800 text-emerald-600 dark:text-emerald-400">
                      <Truck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-xs">Cash on Delivery (COD)</h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {!codSupported ? 'Disabled for this order' : 'Pay in cash upon delivery'}
                      </p>
                    </div>
                  </div>
                </div>

                {!codSupported && codMessage && (
                  <div className="bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 text-xs font-semibold px-4 py-3 rounded-xl border border-amber-100 dark:border-amber-900/50 flex items-start gap-1.5 mt-2">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{codMessage}</span>
                  </div>
                )}

                {error && (
                  <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs font-semibold px-4 py-3 rounded-xl border border-red-100 dark:border-red-900/50 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <div className="pt-2">
                  <button
                    type="submit"
                    className="w-full py-4 bg-gray-950 hover:bg-blue-600 dark:bg-white dark:hover:bg-blue-600 text-white dark:text-zinc-950 dark:hover:text-white font-bold rounded-2xl transition flex items-center justify-center space-x-2 shadow-md cursor-pointer text-sm"
                  >
                    <span>Place Order (${totalAmount.toFixed(2)})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

            </form>

            {/* Right Summary Panel */}
            <div className="lg:col-span-4 space-y-4 text-left">
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 space-y-4 shadow-sm transition-colors duration-300">
                <span className="font-extrabold text-sm uppercase tracking-wider block border-b border-gray-100 dark:border-zinc-800 pb-3">
                  Order Summary
                </span>

                {/* Items Mini List */}
                <div className="divide-y divide-gray-100 dark:divide-zinc-800 max-h-60 overflow-y-auto scrollbar-none">
                  {cart.map((item) => (
                    <div key={`${item.id}-${item.color}`} className="py-3 flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg border dark:border-zinc-800 shrink-0 bg-white" />
                        <div className="min-w-0">
                          <h4 className="font-extrabold text-gray-900 dark:text-white truncate max-w-[120px]">{item.name}</h4>
                          <p className="text-[10px] text-gray-400 uppercase tracking-widest mt-0.5">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <span className="font-black text-gray-950 dark:text-white shrink-0">${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                {/* Calculations details */}
                <div className="space-y-2.5 text-xs border-t border-gray-100 dark:border-zinc-800 pt-4 text-gray-500 dark:text-gray-400 font-semibold">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-gray-900 dark:text-white font-extrabold">${subtotal.toFixed(2)}</span>
                  </div>

                  {discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                      <span>Discount ({appliedCoupon})</span>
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
              </div>

              {/* Security Banner */}
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-5 text-center text-xs text-gray-400 space-y-2 shadow-sm transition-colors duration-300">
                <Lock className="w-5 h-5 text-emerald-500 mx-auto" />
                <h4 className="font-extrabold text-gray-800 dark:text-gray-200">128-Bit Encryption</h4>
                <p className="font-semibold leading-relaxed">
                  Your connections are secured using top-tier network encryption standards.
                </p>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* 4. Simulated Card Payment Portal Overlay (Dialog Modal) */}
      <AnimatePresence>
        {showCardPortal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 max-w-sm w-full text-left space-y-5 shadow-2xl relative transition-colors duration-300"
            >
              <div className="flex items-center space-x-2 text-gray-900 dark:text-white">
                <CreditCard className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                <h3 className="font-black text-lg">Secure Card Portal</h3>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                This is a simulated secure check-out frame. Fill in any standard card numbers for transaction testing.
              </p>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-400">Card Number</label>
                  <input
                    type="text"
                    placeholder="4000 1234 5678 9010"
                    maxLength={19}
                    value={cardDetails.number}
                    onChange={(e) => setCardDetails(prev => ({ ...prev, number: e.target.value }))}
                    className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">Expiry Date</label>
                    <input
                      type="text"
                      placeholder="MM/YY"
                      maxLength={5}
                      value={cardDetails.expiry}
                      onChange={(e) => setCardDetails(prev => ({ ...prev, expiry: e.target.value }))}
                      className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200 text-center"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-400">CVV Code</label>
                    <input
                      type="text"
                      placeholder="123"
                      maxLength={3}
                      value={cardDetails.cvv}
                      onChange={(e) => setCardDetails(prev => ({ ...prev, cvv: e.target.value }))}
                      className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs font-semibold focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 text-gray-800 dark:text-gray-200 text-center"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col space-y-2">
                <button
                  type="button"
                  onClick={processOrder}
                  disabled={loading}
                  className="w-full py-3.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-xs transition flex items-center justify-center space-x-1.5 cursor-pointer shadow-md"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Authorizing...</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>Authorize Payment (${totalAmount.toFixed(2)})</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCardPortal(false)}
                  disabled={loading}
                  className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-700 dark:text-zinc-200 rounded-xl font-semibold text-xs transition cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
