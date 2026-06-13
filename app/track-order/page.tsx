'use client';

import React, { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  Loader2, 
  ArrowRight, 
  AlertTriangle, 
  HelpCircle, 
  FileDown, 
  ShoppingBag, 
  Calendar, 
  CreditCard,
  MapPin,
  Clock,
  ChevronRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useApp } from '@/app/context/AppContext';
import { jsPDF } from 'jspdf';
import Link from 'next/link';

interface OrderItem {
  id: number;
  quantity: number;
  price: string;
  productId: number;
  productName: string;
  image: string;
}

interface Order {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  city: string;
  postalCode: string;
  shippingAddress: string;
  orderNotes: string | null;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  totalAmount: string;
  createdAt: string;
  items: OrderItem[];
}

export default function TrackOrderPage() {
  const router = useRouter();
  const { user, setUser, fetchUser } = useApp();
  
  // Track order mode: 'history' or 'guest'
  const [mode, setMode] = useState<'history' | 'guest'>('history');
  
  // Guest tracking inputs
  const [orderIdInput, setOrderIdInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestError, setGuestError] = useState('');

  // History tracking fields
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);

  // Authenticate and fetch customer order history on mount
  useEffect(() => {
    async function initPage() {
      try {
        await fetchUser();
      } catch (err) {
        console.error('Failed to resolve auth session:', err);
      } finally {
        setOrdersLoading(false);
      }
    }
    initPage();
  }, []);

  // Fetch orders when user profile becomes available
  useEffect(() => {
    if (user) {
      setMode('history');
      setOrdersLoading(true);
      fetch('/api/orders', { cache: 'no-store' })
        .then(async (res) => {
          if (res.status === 401) {
            setUser(null);
            setMode('guest');
            return { orders: [] };
          }
          if (!res.ok) throw new Error('Failed to retrieve history');
          return res.json();
        })
        .then((data) => {
          if (data.orders) {
            setUserOrders(data.orders);
          }
        })
        .catch((err) => console.error('Failed to load past orders:', err))
        .finally(() => setOrdersLoading(false));
    } else {
      setMode('guest');
    }
  }, [user]);

  // Handle guest search submission
  const handleGuestSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuestError('');
    setGuestLoading(true);

    if (!orderIdInput || !emailInput) {
      setGuestError('Please fill out both the Order ID and Billing Email.');
      setGuestLoading(false);
      return;
    }

    const cleanOrderId = orderIdInput.trim().replace('#', '');
    const numericOrderId = parseInt(cleanOrderId, 10);
    if (isNaN(numericOrderId)) {
      setGuestError('Invalid format. Order ID must be a number.');
      setGuestLoading(false);
      return;
    }

    try {
      const res = await fetch(`/api/orders/${numericOrderId}`);
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'No matching order was found.');
      }

      if (data.order.email.toLowerCase() !== emailInput.trim().toLowerCase()) {
        throw new Error('Verification failed. The billing email does not match this Order ID.');
      }

      // Route to visual tracking timeline
      router.push(`/orders/${numericOrderId}/track`);
    } catch (err: any) {
      setGuestError(err.message || 'Failed to locate order.');
    } finally {
      setGuestLoading(false);
    }
  };

  // Generate Customer PDF Slip Invoice Receipt
  const handleDownloadInvoice = (order: Order) => {
    try {
      const doc = new jsPDF();
      const textColor = '#1f2937';
      const grayColor = '#6b7280';

      // 1. Black Title Bar Band
      doc.setFillColor(15, 16, 14);
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('NITEC.', 20, 25);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('PREMIUM GADGETS STORE - INVOICE RECEIPT', 20, 31);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('OFFICIAL INVOICE', 140, 25);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Receipt ID: #${order.id}`, 140, 31);

      // 2. Billing & Shipping Metadata Columns
      doc.setTextColor(textColor);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('BILL TO:', 20, 55);
      doc.text('SHIPPED TO:', 110, 55);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      
      // Billing info
      doc.text(order.fullName, 20, 62);
      doc.text(`Email: ${order.email}`, 20, 68);
      doc.text(`Phone: ${order.phone}`, 20, 74);

      // Shipping info
      doc.text(order.fullName, 110, 62);
      doc.text(order.shippingAddress, 110, 68);
      doc.text(`${order.city}, ${order.postalCode}`, 110, 74);

      // Summary Details Card Row
      doc.setFillColor(243, 244, 246);
      doc.rect(20, 85, 170, 16, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Order Date', 25, 91);
      doc.text('Payment Method', 75, 91);
      doc.text('Payment Status', 125, 91);
      doc.text('Delivery Status', 165, 91);

      doc.setFont('helvetica', 'normal');
      doc.text(new Date(order.createdAt).toLocaleDateString(), 25, 97);
      doc.text(order.paymentMethod.toUpperCase(), 75, 97);
      doc.text(order.paymentStatus.toUpperCase(), 125, 97);
      doc.text(order.status.toUpperCase(), 165, 97);

      // 3. Line Items Table Headers
      let startY = 115;
      doc.setFillColor(243, 244, 246);
      doc.rect(20, startY, 170, 8, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.text('Item Description', 25, startY + 5.5);
      doc.text('Qty', 120, startY + 5.5);
      doc.text('Unit Price', 145, startY + 5.5);
      doc.text('Total Price', 170, startY + 5.5);

      // Table line items list
      doc.setFont('helvetica', 'normal');
      let itemY = startY + 8;
      
      order.items.forEach((item) => {
        doc.setDrawColor(229, 231, 235);
        doc.line(20, itemY + 8, 190, itemY + 8);

        doc.text(item.productName, 25, itemY + 5.5);
        doc.text(item.quantity.toString(), 120, itemY + 5.5);
        doc.text(`$${parseFloat(item.price).toFixed(2)}`, 145, itemY + 5.5);
        
        const lineTotal = parseFloat(item.price) * item.quantity;
        doc.text(`$${lineTotal.toFixed(2)}`, 170, itemY + 5.5);
        
        itemY += 8;
      });

      // 4. Totals Calculation Breakdown
      let calcY = itemY + 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.text('Subtotal:', 125, calcY);
      doc.text(`$${(parseFloat(order.totalAmount) / 1.08).toFixed(2)}`, 170, calcY);

      doc.text('Tax (8% included):', 125, calcY + 6);
      doc.text(`$${(parseFloat(order.totalAmount) - (parseFloat(order.totalAmount) / 1.08)).toFixed(2)}`, 170, calcY + 6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('Grand Total Paid:', 125, calcY + 13);
      doc.text(`$${parseFloat(order.totalAmount).toFixed(2)}`, 170, calcY + 13);

      // Footer notice
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(grayColor);
      doc.text('Thank you for shopping with Nitec. If you have any inquiries, contact support@nitec.com.', 20, calcY + 30);

      // Trigger download
      doc.save(`Nitec_Invoice_${order.id}.pdf`);
    } catch (pdfErr) {
      console.error(pdfErr);
      alert('Failed to generate PDF Invoice.');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30';
      case 'shipped':
        return 'bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 border-purple-100 dark:border-purple-900/30';
      case 'processing':
        return 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-100 dark:border-blue-900/30';
      case 'cancelled':
        return 'bg-slate-50 dark:bg-slate-900/20 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800';
      default:
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900/30';
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      <Header />
      
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-12 flex flex-col items-center justify-start">
        
        {/* Toggle Mode Navigation Tab bar */}
        {user && (
          <div className="flex bg-white dark:bg-zinc-900 p-1 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm w-fit mb-8 select-none">
            <button
              onClick={() => setMode('history')}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                mode === 'history'
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-black font-black shadow-sm'
                  : 'text-gray-500 dark:text-zinc-400 hover:text-gray-950 dark:hover:text-white'
              }`}
            >
              My Orders Account
            </button>
            <button
              onClick={() => setMode('guest')}
              className={`px-5 py-2.5 rounded-xl text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                mode === 'guest'
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-black font-black shadow-sm'
                  : 'text-gray-500 dark:text-zinc-400 hover:text-gray-950 dark:hover:text-white'
              }`}
            >
              Track Guest Order
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* HISTORY CARD GRID */}
          {mode === 'history' && user && (
            <motion.div
              key="history-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-4xl space-y-6"
            >
              <div className="text-left space-y-1 pb-4 border-b dark:border-zinc-800">
                <h1 className="text-2xl font-black tracking-tight text-gray-950 dark:text-white">Order Directory History</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
                  Hi {user.email}, here are the orders associated with your profile credentials. Click details to track shipping status.
                </p>
              </div>

              {ordersLoading ? (
                <div className="flex flex-col items-center justify-center py-20 space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-gray-800 dark:text-white" />
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">Reading order records...</p>
                </div>
              ) : userOrders.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-[#e5e8e1]/65 dark:border-zinc-800 p-12 text-center shadow-sm space-y-4">
                  <div className="mx-auto w-14 h-14 bg-gray-50 dark:bg-zinc-950 text-gray-400 rounded-full flex items-center justify-center border dark:border-zinc-800">
                    <ShoppingBag className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-gray-950 dark:text-white">No orders found</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 max-w-xs mx-auto font-semibold leading-relaxed">
                      You haven't placed any orders with this account yet. Start shopping and explore our catalog.
                    </p>
                  </div>
                  <Link href="/shop" className="inline-flex items-center gap-1 bg-gray-900 dark:bg-white text-white dark:text-black px-5 py-2.5 rounded-xl text-xs font-black hover:bg-gray-800 transition shadow">
                    <span>Shop Catalog</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {userOrders.map((order) => (
                    <motion.div
                      key={order.id}
                      whileHover={{ y: -3 }}
                      className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm flex flex-col justify-between transition duration-200"
                    >
                      {/* Card Header info */}
                      <div className="space-y-4 text-left">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] font-black uppercase text-gray-400 block">Order Ref</span>
                            <span className="text-sm font-black text-gray-950 dark:text-white">#{order.id}</span>
                          </div>
                          <span className={`text-[9px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${getStatusColor(order.status)}`}>
                            {order.status}
                          </span>
                        </div>

                        {/* Order info details rows */}
                        <div className="space-y-2 border-y border-gray-50 dark:border-zinc-850 py-3.5 text-xs text-gray-500 font-semibold">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span>Placed: {new Date(order.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <CreditCard className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span>Paid via: <span className="uppercase font-bold text-gray-800 dark:text-gray-200">{order.paymentMethod}</span> ({order.paymentStatus})</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                            <span className="truncate">Address: {order.shippingAddress}, {order.city}</span>
                          </div>
                        </div>

                        {/* Items summary */}
                        <div className="space-y-1.5 pt-1">
                          <span className="text-[9px] font-black uppercase text-gray-400 tracking-wider block">Cart Breakdown ({order.items.length} items)</span>
                          <div className="space-y-1.5 max-h-[85px] overflow-y-auto">
                            {order.items.map((it) => (
                              <div key={it.id} className="flex justify-between items-center text-[11px] font-semibold">
                                <span className="truncate max-w-[200px] text-gray-700 dark:text-zinc-300">{it.productName}</span>
                                <span className="text-gray-400 shrink-0">x{it.quantity}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Card Footer details */}
                      <div className="pt-5 mt-5 border-t border-gray-100 dark:border-zinc-800 flex items-center justify-between">
                        <div>
                          <span className="text-[9px] font-black uppercase text-gray-450 block">Amount Paid</span>
                          <span className="text-base font-black text-gray-950 dark:text-white">${parseFloat(order.totalAmount).toFixed(2)}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleDownloadInvoice(order)}
                            className="p-2.5 bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 text-gray-650 dark:text-zinc-300 border border-gray-200 dark:border-zinc-800 rounded-xl transition cursor-pointer flex items-center justify-center"
                            title="Download PDF Invoice Receipt"
                          >
                            <FileDown className="w-4 h-4" />
                          </button>
                          <Link 
                            href={`/orders/${order.id}/track`}
                            className="bg-gray-950 dark:bg-white text-white dark:text-black font-extrabold text-[11px] px-3.5 py-2.5 rounded-xl hover:bg-gray-850 dark:hover:bg-gray-100 transition shadow flex items-center gap-1"
                          >
                            <span>Timeline Tracker</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* GUEST SEARCH FORM CARD */}
          {(mode === 'guest' || !user) && (
            <motion.div
              key="guest-panel"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="w-full max-w-md"
            >
              <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-8 shadow-xl transition-colors duration-300 space-y-6">
                
                <div className="text-center space-y-2">
                  <div className="mx-auto w-12 h-12 bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center border border-blue-100 dark:border-blue-900/50">
                    <Search className="w-5 h-5" />
                  </div>
                  <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">Track Guest Order</h1>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed max-w-xs mx-auto">
                    Enter the details from your checkout confirmation to access the real-time shipping tracker timeline.
                  </p>
                </div>

                <form onSubmit={handleGuestSearchSubmit} className="space-y-4 text-left">
                  {guestError && (
                    <div className="bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 text-xs font-semibold p-4 rounded-2xl border border-red-100 dark:border-red-900/50 flex items-start gap-2.5">
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{guestError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5 font-semibold">
                    <label htmlFor="orderId" className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300 tracking-wider">
                      Order ID / Receipt Number *
                    </label>
                    <input
                      type="text"
                      id="orderId"
                      placeholder="e.g. 1024"
                      value={orderIdInput}
                      onChange={(e) => setOrderIdInput(e.target.value)}
                      className="w-full bg-[#fcfdfa] dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl py-3 px-4 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-850 dark:text-gray-200 transition-colors"
                      required
                    />
                  </div>

                  <div className="space-y-1.5 font-semibold">
                    <label htmlFor="email" className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300 tracking-wider">
                      Billing Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      placeholder="e.g. alex@example.com"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full bg-[#fcfdfa] dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-2xl py-3 px-4 text-xs font-semibold focus:outline-none focus:border-blue-500 text-gray-850 dark:text-gray-200 transition-colors"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={guestLoading}
                    className="w-full py-3.5 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-black text-xs font-black rounded-2xl transition cursor-pointer flex items-center justify-center space-x-1.5 shadow"
                  >
                    {guestLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Searching Database...</span>
                      </>
                    ) : (
                      <>
                        <span>Locate Timeline Tracker</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                <div className="pt-4 border-t border-gray-100 dark:border-zinc-800 flex items-start gap-2 text-[10px] text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
                  <HelpCircle className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
                  <span>
                    Receipt reference numbers are listed inside checkout confirmation slips or emails.
                  </span>
                </div>
                
              </div>

              <div className="mt-6 text-center">
                <Link href="/shop" className="text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition">
                  Back to Catalog Shop
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </main>
    </div>
  );
}
