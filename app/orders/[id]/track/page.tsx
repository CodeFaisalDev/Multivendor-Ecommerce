'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Header from '@/components/Header';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Clock, 
  Truck, 
  MapPin, 
  ShoppingBag, 
  Package, 
  AlertTriangle,
  ArrowLeft,
  XCircle,
  HelpCircle,
  TrendingUp,
  Download
} from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { jsPDF } from 'jspdf';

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
  status: string; // 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled'
  totalAmount: string;
  createdAt: string;
}

function TrackingContent() {
  const params = useParams();
  const orderId = params.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderId) return;

    async function fetchOrderDetails() {
      try {
        const res = await fetch(`/api/orders/${orderId}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to retrieve tracking information.');
        }
        setOrder(data.order);
        setItems(data.items);
      } catch (err: any) {
        setError(err.message || 'Error occurred fetching status.');
      } finally {
        setLoading(false);
      }
    }

    fetchOrderDetails();
  }, [orderId]);

  const handleDownloadPDF = () => {
    if (!order) return;

    try {
      const doc = new jsPDF();
      
      // Theme Colors
      const primaryColor = '#0f100e';
      const accentColor = '#2563eb';
      const textColor = '#1f2937';
      const grayColor = '#6b7280';
      const lightGray = '#f3f4f6';

      // Header
      doc.setFillColor(15, 16, 14);
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('NITEC.', 20, 25);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('PREMIUM GADGETS STORE', 20, 31);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('INVOICE / RECEIPT', 140, 25);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Order ID: #${order.id}`, 140, 31);

      // Billing & Shipping Info Columns
      doc.setTextColor(textColor);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('BILL TO:', 20, 55);
      doc.text('SHIPPING DETAILS:', 110, 55);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      
      // Bill to lines
      doc.text(order.fullName, 20, 62);
      doc.text(`Email: ${order.email}`, 20, 68);
      doc.text(`Phone: ${order.phone}`, 20, 74);

      // Shipping lines
      doc.text(order.fullName, 110, 62);
      doc.text(order.shippingAddress, 110, 68);
      doc.text(`${order.city}, ${order.postalCode}`, 110, 74);

      // Metadata summary table
      doc.setFillColor(243, 244, 246);
      doc.rect(20, 85, 170, 16, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Order Date', 25, 91);
      doc.text('Payment Method', 75, 91);
      doc.text('Payment Status', 125, 91);
      doc.text('Order Status', 165, 91);

      doc.setFont('helvetica', 'normal');
      doc.text(new Date(order.createdAt).toLocaleDateString(), 25, 97);
      doc.text(order.paymentMethod.toUpperCase(), 75, 97);
      doc.text(order.paymentStatus.toUpperCase(), 125, 97);
      doc.text(order.status.toUpperCase(), 165, 97);

      // Purchase Items Table Headers
      let startY = 115;
      doc.setFillColor(243, 244, 246);
      doc.rect(20, startY, 170, 8, 'F');
      
      doc.setFont('helvetica', 'bold');
      doc.text('Item Description', 25, startY + 5.5);
      doc.text('Qty', 120, startY + 5.5);
      doc.text('Unit Price', 145, startY + 5.5);
      doc.text('Total Price', 170, startY + 5.5);

      // Purchase Items List
      doc.setFont('helvetica', 'normal');
      let itemY = startY + 8;
      
      items.forEach((item) => {
        doc.setDrawColor(229, 231, 235);
        doc.line(20, itemY + 8, 190, itemY + 8);
        doc.text(item.productName, 25, itemY + 5.5);
        doc.text(item.quantity.toString(), 120, itemY + 5.5);
        doc.text(`$${parseFloat(item.price).toFixed(2)}`, 145, itemY + 5.5);
        
        const lineTotal = parseFloat(item.price) * item.quantity;
        doc.text(`$${lineTotal.toFixed(2)}`, 170, itemY + 5.5);
        
        itemY += 8;
      });

      // Summary Calculation Breakdown
      let calcY = itemY + 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.text('Subtotal:', 125, calcY);
      doc.text(`$${(parseFloat(order.totalAmount) / 1.08).toFixed(2)}`, 170, calcY);

      doc.text('Estimated Tax (8%):', 125, calcY + 6);
      doc.text(`$${(parseFloat(order.totalAmount) - (parseFloat(order.totalAmount) / 1.08)).toFixed(2)}`, 170, calcY + 6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('Grand Total:', 125, calcY + 13);
      doc.text(`$${parseFloat(order.totalAmount).toFixed(2)}`, 170, calcY + 13);

      // Footer
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(grayColor);
      doc.text('Thank you for shopping with Nitec. Your support inspires our engineering innovations.', 20, calcY + 35);
      doc.text('Support & Help: support@nitec-gadgets.com', 20, calcY + 41);

      doc.save(`Nitec_Invoice_${order.id}.pdf`);
    } catch (pdfErr) {
      console.error(pdfErr);
      alert('Could not compile PDF.');
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <Clock className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-gray-500 dark:text-gray-400 font-black uppercase tracking-widest">
          Fetching shipment tracking...
        </p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 shadow-md transition-colors duration-300">
        <div className="bg-red-50 dark:bg-red-950/20 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="font-extrabold text-lg text-gray-950 dark:text-white">Shipment Trace Failed</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">{error || 'Order Details Missing.'}</p>
        <Link href="/track-order" className="inline-flex bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-black font-bold text-xs px-5 py-2.5 rounded-full transition cursor-pointer">
          Try Again
        </Link>
      </div>
    );
  }

  // Stepper steps configuration
  const steps = [
    { label: 'Order Placed', desc: 'We received your order book.', key: 'placed', icon: ShoppingBag },
    { label: 'Confirmed / Processing', desc: 'Your gear is being tested & packed.', key: 'processing', icon: Package },
    { label: 'Dispatched & Shipped', desc: 'Parcel handed to courier routing terminal.', key: 'shipped', icon: Truck },
    { label: 'Out for Delivery', desc: 'Local hub courier heading to destination.', key: 'out_for_delivery', icon: TrendingUp },
    { label: 'Successfully Delivered', desc: 'Package signed and received.', key: 'delivered', icon: CheckCircle2 }
  ];

  // Map database string to steps indexes
  let activeIndex = 0; // default order placed
  if (order.status === 'processing') activeIndex = 1;
  else if (order.status === 'shipped') activeIndex = 2;
  else if (order.status === 'delivered') activeIndex = 4; // marks both out for delivery & delivered completed
  
  // Custom display status metadata
  const isCancelled = order.status === 'cancelled';
  const displayStatus = isCancelled ? 'Cancelled' : steps[Math.min(activeIndex, 4)].label;
  
  // Calculate delivery date estimate (approx 4 days after creation)
  const orderDate = new Date(order.createdAt);
  const deliveryEstStart = new Date(orderDate.getTime() + 3 * 24 * 60 * 60 * 1000);
  const deliveryEstEnd = new Date(orderDate.getTime() + 5 * 24 * 60 * 60 * 1000);
  const estRangeStr = `${deliveryEstStart.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} - ${deliveryEstEnd.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;

  return (
    <div className="max-w-3xl mx-auto space-y-8 text-left">
      
      {/* Back to track search */}
      <div>
        <Link 
          href="/track-order" 
          className="inline-flex items-center space-x-1.5 text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Tracker Search</span>
        </Link>
      </div>

      {/* Main card */}
      <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-8 shadow-md transition-colors duration-300">
        
        {/* Shipment title & stats header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-100 dark:border-zinc-800 pb-5">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-blue-600 dark:text-blue-400 tracking-widest">
              Live Shipment Status
            </span>
            <h2 className="text-xl font-black text-gray-900 dark:text-white">
              Order Reference #{order.id}
            </h2>
          </div>
          
          <div className="text-left sm:text-right">
            <span className="text-[9px] uppercase tracking-wider text-gray-400 block font-bold">Estimated Delivery</span>
            <span className="text-xs font-extrabold text-gray-900 dark:text-white">
              {isCancelled ? 'N/A (Order Cancelled)' : estRangeStr}
            </span>
          </div>
        </div>

        {/* Cancelled Banner if applicable */}
        {isCancelled ? (
          <div className="bg-red-50 dark:bg-red-955/20 border border-red-100 dark:border-red-900/50 rounded-2xl p-5 flex items-start gap-3 text-red-600 dark:text-red-400 font-semibold text-xs leading-relaxed">
            <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm">This order has been cancelled</h4>
              <p className="text-[11px] text-red-600 dark:text-red-400/80">
                Payment was refunded or fulfillment cancelled. For issues or enquiries contact support@nitec-gadgets.com.
              </p>
            </div>
          </div>
        ) : (
          /* Visual Timeline Stepper */
          <div className="py-2 space-y-6">
            <div className="relative flex flex-col md:flex-row justify-between items-stretch md:items-center gap-6">
              
              {/* Stepper Progress bar background (Desktop) */}
              <div className="absolute left-[10%] right-[10%] top-5 h-0.5 bg-gray-150 dark:bg-zinc-800 pointer-events-none hidden md:block z-0" />

              {/* Progress bar active highlight (Desktop) */}
              <div 
                className="absolute left-[10%] top-5 h-0.5 bg-blue-650 transition-all duration-700 ease-out pointer-events-none hidden md:block z-0" 
                style={{ width: `${(activeIndex / 4) * 80}%` }}
              />

              {/* Stepper Progress bar background (Mobile) */}
              <div className="absolute left-5 top-5 bottom-5 w-0.5 bg-gray-150 dark:bg-zinc-850 pointer-events-none md:hidden z-0" />

              {/* Progress bar active highlight (Mobile) */}
              <div 
                className="absolute left-5 top-5 w-0.5 bg-blue-650 transition-all duration-700 ease-out pointer-events-none md:hidden z-0" 
                style={{ height: `${(activeIndex / 4) * 100}%` }}
              />

              {steps.map((step, idx) => {
                const IconComp = step.icon;
                const isCompleted = idx <= activeIndex;
                const isCurrent = idx === activeIndex;

                return (
                  <div key={step.key} className="flex md:flex-col items-center md:text-center relative z-10 gap-4 md:gap-2.5 select-none flex-1">
                    
                    {/* Circle Indicator */}
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 border relative z-10 ${
                        isCompleted 
                          ? 'bg-blue-600 border-blue-600 text-white shadow-lg shadow-blue-500/20' 
                          : 'bg-white dark:bg-zinc-950 border-gray-250 dark:border-zinc-800 text-gray-400'
                      } ${isCurrent ? 'ring-4 ring-blue-500/25 dark:ring-blue-500/35' : ''}`}
                    >
                      {isCurrent && (
                        <span className="absolute inset-0 rounded-full bg-blue-550/20 animate-ping pointer-events-none" style={{ animationDuration: '2.5s' }} />
                      )}
                      <span className="relative z-10">
                        {isCompleted && idx < activeIndex ? (
                          <CheckCircle2 className="w-5 h-5 text-white" />
                        ) : (
                          <IconComp className={`w-4 h-4 ${isCompleted ? 'text-white' : 'text-gray-450 dark:text-zinc-500'}`} />
                        )}
                      </span>
                    </div>

                    {/* Step details content */}
                    <div className="text-left md:text-center space-y-0.5 relative z-10">
                      <h4 className={`text-xs font-black transition-colors ${
                        isCompleted ? 'text-gray-900 dark:text-white' : 'text-gray-400'
                      }`}>
                        {step.label}
                      </h4>
                      <p className="text-[10px] text-gray-500 dark:text-gray-450 leading-relaxed font-semibold max-w-[140px] md:mx-auto">
                        {step.desc}
                      </p>
                    </div>

                  </div>
                );
              })}

            </div>
          </div>
        )}

        {/* Billing & Shipping Specs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-6 bg-[#fcfdfa] dark:bg-zinc-950 rounded-3xl border border-gray-100 dark:border-zinc-850 text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed shadow-inner">
          <div className="space-y-2 text-left">
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block">Delivery Destination</span>
            <p className="text-gray-950 dark:text-white font-black text-sm">{order.fullName}</p>
            <p className="flex items-start gap-1.5 text-gray-650 dark:text-zinc-300 font-medium">
              <MapPin className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
              <span>{order.shippingAddress}, {order.city}, {order.postalCode}</span>
            </p>
            <p className="text-gray-650 dark:text-zinc-300 font-medium">Tel: {order.phone}</p>
          </div>

          <div className="space-y-3 text-left">
            <span className="text-[9px] font-black uppercase tracking-widest text-gray-400 block">Payment & Fulfillment Metadata</span>
            
            <div className="space-y-2 font-semibold text-gray-600 dark:text-gray-455">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-900 pb-1.5">
                <span className="text-gray-400">Payment Method:</span>
                <span className="font-extrabold text-gray-900 dark:text-white uppercase tracking-wider bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-md">
                  {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Credit Card'}
                </span>
              </div>
              
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-900 pb-1.5">
                <span className="text-gray-400">Fulfillment Stage:</span>
                <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border ${
                  order.status === 'delivered'
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/30'
                    : order.status === 'cancelled'
                      ? 'bg-red-50 dark:bg-red-955/20 text-red-650 dark:text-red-400 border-red-100 dark:border-red-900/30'
                      : 'bg-blue-50/50 dark:bg-blue-955/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/20'
                }`}>
                  {order.status}
                </span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Payment Status:</span>
                <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-md border ${
                  order.paymentStatus === 'paid'
                    ? 'bg-emerald-50 dark:bg-emerald-955/20 text-emerald-600 dark:text-emerald-400 border-emerald-100'
                    : order.paymentStatus === 'failed'
                      ? 'bg-red-50 dark:bg-red-955/20 text-red-650 dark:text-red-455 border-red-100'
                      : 'bg-amber-50/50 dark:bg-amber-955/15 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/20'
                }`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Order details toggle/breakdown */}
        <div className="space-y-3">
          <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Items In Transit</span>
          
          <div className="divide-y divide-gray-100 dark:divide-zinc-800 border-t border-b border-gray-100 dark:border-zinc-800">
            {items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center space-x-3">
                  <img src={item.image} alt={item.productName} className="w-10 h-10 object-cover rounded-xl border dark:border-zinc-800 shrink-0 bg-white" />
                  <div className="text-left">
                    <h5 className="font-extrabold text-gray-900 dark:text-white">{item.productName}</h5>
                    <p className="text-[10px] text-gray-400">Qty: {item.quantity} x ${parseFloat(item.price).toFixed(2)}</p>
                  </div>
                </div>
                <span className="font-black text-gray-950 dark:text-white">
                  ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Invoice Download Action / Summary */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 pt-3">
          <button
            onClick={handleDownloadPDF}
            className="text-xs font-bold text-blue-600 hover:text-blue-500 flex items-center space-x-1 border border-blue-200 dark:border-blue-900/50 hover:bg-blue-50/20 px-4 py-2 rounded-xl transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF Receipt</span>
          </button>
          
          <div className="flex items-baseline space-x-1.5 text-xs font-bold text-gray-500">
            <span>Amount Paid:</span>
            <span className="text-base font-black text-gray-900 dark:text-white">
              ${parseFloat(order.totalAmount).toFixed(2)}
            </span>
          </div>
        </div>

        {/* Note block */}
        <div className="pt-4 border-t border-gray-100 dark:border-zinc-800 flex items-start gap-2 text-[10px] text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
          <HelpCircle className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
          <span>
            Real-time shipping coordinates update depending on distribution centers updates. If you suspect an anomaly or delay, please contact customer support directly.
          </span>
        </div>

      </div>
    </div>
  );
}

export default function TrackTimelinePage() {
  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      <Header />
      
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-12 flex items-center justify-center">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <Clock className="w-8 h-8 animate-spin text-blue-600" />
            <p className="text-xs text-gray-500 dark:text-gray-400 font-black uppercase tracking-widest">
              Fetching shipment tracking...
            </p>
          </div>
        }>
          <TrackingContent />
        </Suspense>
      </main>
    </div>
  );
}
