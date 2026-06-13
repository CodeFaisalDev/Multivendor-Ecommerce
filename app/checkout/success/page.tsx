'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Header from '@/components/Header';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { 
  CheckCircle2, 
  Download, 
  MapPin, 
  Phone, 
  Calendar, 
  CreditCard,
  Truck,
  ArrowRight,
  Loader2,
  AlertTriangle
} from 'lucide-react';
import Link from 'next/link';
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
  status: string;
  totalAmount: string;
  createdAt: string;
}

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderIdParam = searchParams.get('orderId');

  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!orderIdParam) {
      setError('Order ID is missing.');
      setLoading(false);
      return;
    }

    async function loadOrder() {
      try {
        const res = await fetch(`/api/orders/${orderIdParam}`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to load receipt.');
        }
        setOrder(data.order);
        setItems(data.items);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch order details.');
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [orderIdParam]);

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

      // 1. Header (Nitec Logo & Invoice title)
      doc.setFillColor(15, 16, 14); // Black header band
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

      // 2. Billing & Shipping Info Columns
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

      // 3. Purchase Items Table Headers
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
      
      items.forEach((item, index) => {
        // Draw bottom border for lines
        doc.setDrawColor(229, 231, 235);
        doc.line(20, itemY + 8, 190, itemY + 8);

        doc.text(item.productName, 25, itemY + 5.5);
        doc.text(item.quantity.toString(), 120, itemY + 5.5);
        doc.text(`$${parseFloat(item.price).toFixed(2)}`, 145, itemY + 5.5);
        
        const lineTotal = parseFloat(item.price) * item.quantity;
        doc.text(`$${lineTotal.toFixed(2)}`, 170, itemY + 5.5);
        
        itemY += 8;
      });

      // 4. Summary Calculation Breakdown
      let calcY = itemY + 12;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.text('Subtotal:', 125, calcY);
      doc.text(`$${(parseFloat(order.totalAmount) / 1.08).toFixed(2)}`, 170, calcY); // estimate

      doc.text('Estimated Tax (8%):', 125, calcY + 6);
      doc.text(`$${(parseFloat(order.totalAmount) - (parseFloat(order.totalAmount) / 1.08)).toFixed(2)}`, 170, calcY + 6);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('Grand Total:', 125, calcY + 13);
      doc.text(`$${parseFloat(order.totalAmount).toFixed(2)}`, 170, calcY + 13);

      // Footer thank you note
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(grayColor);
      doc.text('Thank you for shopping with Nitec. Your support inspires our engineering innovations.', 20, calcY + 35);
      
      doc.text('Support & Help: support@nitec-gadgets.com', 20, calcY + 41);

      // Save PDF
      doc.save(`Nitec_Invoice_${order.id}.pdf`);
    } catch (pdfErr) {
      console.error('Failed to export PDF invoice:', pdfErr);
      alert('Failed to generate PDF. You can print the webpage receipt instead.');
    }
  };

  if (error) {
    return (
      <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-12 text-center max-w-md mx-auto space-y-4 shadow-md transition-colors duration-300">
        <div className="bg-red-50 dark:bg-red-950/20 w-12 h-12 rounded-full flex items-center justify-center mx-auto text-red-600 dark:text-red-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="font-extrabold text-lg text-gray-950 dark:text-white">Order Receipt Failed</h2>
        <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold">{error}</p>
        <Link href="/shop" className="inline-flex bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-black font-bold text-xs px-5 py-2.5 rounded-full transition cursor-pointer">
          Back to Shop
        </Link>
      </div>
    );
  }

  if (loading || !order) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-3">
        <Loader2 className="w-8 h-8 animate-spin text-gray-900 dark:text-white" />
        <p className="text-xs text-gray-500 dark:text-gray-400 font-black uppercase tracking-widest">
          Compiling purchase slip...
        </p>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto space-y-6 text-left"
    >
      {/* Thank you header */}
      <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-8 text-center space-y-4 shadow-sm transition-colors duration-300">
        <div className="mx-auto bg-green-50 dark:bg-green-950/20 w-16 h-16 rounded-full flex items-center justify-center text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/50">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Order Placed Successfully!</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold max-w-sm mx-auto leading-relaxed">
            Your premium gear has been booked. A confirmation invoice receipt has been compiled below for your records.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={handleDownloadPDF}
            className="bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-black rounded-full px-5 py-3 text-xs font-extrabold transition flex items-center justify-center space-x-1.5 shadow cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Invoice PDF</span>
          </button>

          <Link
            href={`/orders/${order.id}/track`}
            className="bg-blue-600 hover:bg-blue-500 text-white rounded-full px-5 py-3 text-xs font-extrabold transition flex items-center justify-center space-x-1.5 shadow cursor-pointer"
          >
            <span>Track Order Timeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Structured Purchase Slip */}
      <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm transition-colors duration-300">
        {/* Slip Title */}
        <div className="flex justify-between items-start border-b border-gray-100 dark:border-zinc-800 pb-4">
          <div>
            <span className="font-extrabold text-sm uppercase tracking-wider block text-gray-900 dark:text-white">NITEC STORE RECEIPT</span>
            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold">Authorized checkout invoice</span>
          </div>
          <span className="font-black text-sm text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/20 px-3 py-1 rounded-lg">
            Order #{order.id}
          </span>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold text-gray-500 dark:text-gray-400">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Billing / Client</span>
            <p className="text-gray-900 dark:text-white font-extrabold">{order.fullName}</p>
            <p>{order.email}</p>
            <p className="flex items-center gap-1 mt-0.5">
              <Phone className="w-3.5 h-3.5 text-gray-400" />
              {order.phone}
            </p>
          </div>

          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Shipping Address</span>
            <p className="text-gray-900 dark:text-white font-extrabold">{order.fullName}</p>
            <p className="flex items-start gap-1">
              <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5" />
              <span>{order.shippingAddress}, {order.city}, {order.postalCode}</span>
            </p>
          </div>
        </div>

        {/* Metadata section */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-gray-50 dark:bg-zinc-950 rounded-2xl border dark:border-zinc-800 text-xs text-center font-bold">
          <div className="space-y-0.5">
            <span className="text-[9px] uppercase tracking-wider text-gray-400">Order Date</span>
            <p className="text-gray-900 dark:text-white font-black flex items-center justify-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-gray-400" />
              {new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] uppercase tracking-wider text-gray-400">Payment Type</span>
            <p className="text-gray-900 dark:text-white font-black flex items-center justify-center gap-1">
              {order.paymentMethod === 'card' ? <CreditCard className="w-3.5 h-3.5 text-gray-400" /> : <Truck className="w-3.5 h-3.5 text-gray-400" />}
              {order.paymentMethod.toUpperCase()}
            </p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] uppercase tracking-wider text-gray-400">Payment Status</span>
            <p className="text-emerald-600 dark:text-emerald-400 font-black">
              {order.paymentStatus.toUpperCase()}
            </p>
          </div>
          <div className="space-y-0.5">
            <span className="text-[9px] uppercase tracking-wider text-gray-400">Fulfillment Status</span>
            <p className="text-blue-600 dark:text-blue-400 font-black">
              {order.status.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Item Rows */}
        <div className="space-y-3">
          <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Line Items</span>
          <div className="divide-y divide-gray-100 dark:divide-zinc-800 border-t border-b border-gray-100 dark:border-zinc-800 py-1">
            {items.map((item) => (
              <div key={item.id} className="py-3.5 flex items-center justify-between text-xs font-semibold">
                <div className="flex items-center space-x-3 min-w-0">
                  <img src={item.image} alt={item.productName} className="w-11 h-11 object-cover rounded-xl border dark:border-zinc-800 shrink-0 bg-white" />
                  <div className="min-w-0 text-left">
                    <h4 className="font-extrabold text-gray-900 dark:text-white truncate max-w-xs">{item.productName}</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">Unit: ${parseFloat(item.price).toFixed(2)} x {item.quantity}</p>
                  </div>
                </div>
                <span className="font-black text-gray-950 dark:text-white">${(parseFloat(item.price) * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Calculation Summary */}
        <div className="flex justify-end pt-2">
          <div className="w-full sm:max-w-xs space-y-2.5 text-xs text-gray-500 dark:text-gray-400 font-semibold">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-gray-900 dark:text-white font-extrabold">${(parseFloat(order.totalAmount) / 1.08).toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Tax (8%)</span>
              <span className="text-gray-900 dark:text-white font-extrabold">${(parseFloat(order.totalAmount) - (parseFloat(order.totalAmount) / 1.08)).toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-100 dark:border-zinc-800 pt-3 text-sm font-black text-gray-950 dark:text-white">
              <span>Total Price</span>
              <span className="text-base font-black">${parseFloat(order.totalAmount).toFixed(2)}</span>
            </div>
          </div>
        </div>

        {order.orderNotes && (
          <div className="bg-gray-50 dark:bg-zinc-950 p-4 rounded-2xl border dark:border-zinc-800 text-xs text-left">
            <span className="text-[9px] font-black uppercase text-gray-400 block mb-0.5">Customer Notes</span>
            <p className="text-gray-700 dark:text-gray-300 font-medium">{order.orderNotes}</p>
          </div>
        )}

      </div>
    </motion.div>
  );
}

export default function SuccessPage() {
  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      <Header />
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8 flex items-center justify-center">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center py-24 space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-gray-900 dark:text-white" />
            <p className="text-xs text-gray-500 dark:text-gray-400 font-black uppercase tracking-widest">
              Fetching checkout details...
            </p>
          </div>
        }>
          <SuccessContent />
        </Suspense>
      </main>
    </div>
  );
}
