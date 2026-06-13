'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { useApp } from '@/app/context/AppContext';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { jsPDF } from 'jspdf';
import {
  ArrowLeft,
  FileDown,
  CreditCard,
  Calendar,
  MapPin,
  User,
  Clock,
  Loader2,
  CheckCircle,
  AlertCircle,
  ShoppingBag,
  Activity,
  FileText
} from 'lucide-react';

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
  userId: number | null;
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

export default function AdminOrderDetailPage() {
  const router = useRouter();
  const params = useParams();
  const orderId = params?.id ? String(params.id) : '';

  const { user } = useApp();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Status update loading states
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [updatingPayment, setUpdatingPayment] = useState(false);

  // SEO Page Title
  useEffect(() => {
    if (orderId) {
      document.title = `Process Order #${orderId} | Nitec Admin`;
    }
  }, [orderId]);

  // Load order details on mount
  const fetchOrderDetails = async () => {
    if (!orderId) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/orders/${orderId}`, { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to fetch order details');
      }
      setOrder(data.order ? { ...data.order, items: data.items || [] } : null);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to retrieve order logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrderDetails();
  }, [orderId]);

  // Orders update handler
  const handleUpdateOrderStatus = async (status: string) => {
    if (!order) return;
    setUpdatingStatus(true);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, status })
      });
      if (res.ok) {
        setOrder(prev => prev ? { ...prev, status } : null);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update order status');
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleUpdateOrderPaymentStatus = async (paymentStatus: string) => {
    if (!order) return;
    setUpdatingPayment(true);
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId: order.id, paymentStatus })
      });
      if (res.ok) {
        setOrder(prev => prev ? { ...prev, paymentStatus } : null);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update order payment status');
      }
    } catch (err) {
      console.error('Failed to update order payment status:', err);
    } finally {
      setUpdatingPayment(false);
    }
  };

  // Generate Admin PDF packing slip
  const handleDownloadAdminSlip = (order: Order) => {
    try {
      const doc = new jsPDF();
      
      const textColor = '#1f2937';
      const grayColor = '#6b7280';

      // 1. Header (Nitec Logo & Invoice title)
      doc.setFillColor(15, 16, 14); // Black header band
      doc.rect(0, 0, 210, 40, 'F');
      
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(22);
      doc.text('NITEC.', 20, 25);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.text('PREMIUM GADGETS STORE - PACKING SLIP', 20, 31);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('OFFICIAL ORDER SLIP', 140, 25);
      
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.text(`Order ID: #${order.id}`, 140, 31);

      // 2. Billing & Shipping Info Columns
      doc.setTextColor(textColor);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.text('CUSTOMER / BILL TO:', 20, 55);
      doc.text('SHIPPING LOCATION:', 110, 55);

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
      doc.text('Fulfillment Status', 165, 91);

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

      // 4. Summary Calculation Breakdown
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

      // Notes
      if (order.orderNotes) {
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.text('CUSTOMER ORDER NOTES:', 20, calcY + 22);
        doc.setFont('helvetica', 'normal');
        doc.text(order.orderNotes, 20, calcY + 28);
      }

      // Footer
      doc.setFont('helvetica', 'italic');
      doc.setFontSize(9);
      doc.setTextColor(grayColor);
      doc.text('Nitec Gadgets Multi-Vendor Marketplace fulfillment slip.', 20, calcY + 41);

      // Save PDF
      doc.save(`Nitec_PackingSlip_${order.id}.pdf`);
    } catch (pdfErr) {
      console.error(pdfErr);
      alert('Failed to generate PDF Packing Slip.');
    }
  };

  const getFulfillmentColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'delivered':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30';
      case 'shipped':
        return 'bg-purple-50 dark:bg-purple-950/20 text-purple-600 dark:text-purple-400 border border-purple-100 dark:border-purple-900/30';
      case 'processing':
        return 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30';
      case 'cancelled':
        return 'bg-slate-50 dark:bg-slate-900/20 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800';
      default:
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30';
    }
  };

  const getPaymentColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'paid':
        return 'bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/30';
      case 'failed':
        return 'bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30';
      default:
        return 'bg-amber-50 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400 border border-amber-100 dark:border-amber-900/30';
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-24 flex-1">
        <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
        <p className="text-gray-500 dark:text-gray-400 font-semibold text-xs">Fetching order logs...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="max-w-xl mx-auto w-full py-16 text-center space-y-6">
        <div className="mx-auto w-14 h-14 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 rounded-full flex items-center justify-center shadow-sm">
          <AlertCircle className="w-7 h-7" />
        </div>
        <div className="space-y-2">
          <h2 className="font-black text-lg text-gray-900 dark:text-white">Order Record Error</h2>
          <p className="text-xs text-gray-500 dark:text-gray-450 font-semibold max-w-sm mx-auto leading-relaxed">
            {error || 'The requested order details could not be found.'}
          </p>
        </div>
        <Link href="/admin?tab=orders" className="inline-block">
          <Button className="rounded-xl px-5 text-xs font-bold border border-gray-250 dark:border-zinc-800 bg-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300">
            <ArrowLeft className="w-3.5 h-3.5 mr-1.5" /> Back to Dashboard
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto w-full transition-colors duration-300">
      
      {/* Navigation Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b dark:border-zinc-800 text-left">
        <div className="space-y-1">
          <Link href="/admin?tab=orders" className="inline-flex items-center text-xs font-bold text-gray-500 hover:text-gray-900 dark:hover:text-white transition gap-1 mb-1.5">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Sales Dashboard
          </Link>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-black tracking-tight text-gray-950 dark:text-white">Order Processing Console</h1>
            <span className="text-xs font-black uppercase bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-400 px-2.5 py-1 rounded-lg">
              #{order.id}
            </span>
            <span className="text-xs font-bold uppercase bg-gray-100 dark:bg-zinc-800 text-gray-700 dark:text-zinc-300 px-2.5 py-1 rounded-lg">
              Payment: {order.paymentMethod.toUpperCase()}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
            Verify billing details, update delivery states, and compile official packing slips.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button 
            onClick={() => handleDownloadAdminSlip(order)}
            className="rounded-xl px-4 py-2.5 text-xs font-black bg-blue-600 hover:bg-blue-500 text-white shadow-sm flex items-center gap-1.5 border-transparent cursor-pointer"
          >
            <FileDown className="w-4 h-4" />
            Download PDF Packing Slip
          </Button>
        </div>
      </div>

      {/* Main Order Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Order Details & Items */}
        <div className="lg:col-span-2 space-y-6 text-left">
          
          {/* Card: Billing and Shipping Columns */}
          <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6 transition-colors duration-300">
            
            {/* Column 1: Customer details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2.5">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-black uppercase tracking-wider">Recipient Billing</span>
              </div>
              <div className="space-y-1.5 text-xs font-semibold text-gray-650 dark:text-zinc-300">
                <p className="text-sm font-black text-gray-900 dark:text-white">{order.fullName}</p>
                <p>Email: <span className="font-bold text-gray-800 dark:text-gray-250">{order.email}</span></p>
                <p>Phone: {order.phone}</p>
                {order.userId ? (
                  <span className="inline-block text-[9px] bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded font-black mt-1">
                    Registered Member (ID: {order.userId})
                  </span>
                ) : (
                  <span className="inline-block text-[9px] bg-slate-50 dark:bg-slate-800/50 text-slate-550 dark:text-zinc-400 px-2 py-0.5 rounded font-black mt-1 border dark:border-zinc-750">
                    Guest Order
                  </span>
                )}
              </div>
            </div>

            {/* Column 2: Shipping details */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2.5">
                <MapPin className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-black uppercase tracking-wider">Shipping Location</span>
              </div>
              <div className="space-y-1.5 text-xs font-semibold text-gray-650 dark:text-zinc-300">
                <p className="text-sm font-black text-gray-900 dark:text-white">{order.fullName}</p>
                <p>Address: {order.shippingAddress}</p>
                <p>City: {order.city}</p>
                <p>Postal Code: {order.postalCode}</p>
              </div>
            </div>

          </div>

          {/* Card: Purchased Items Breakdown */}
          <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4 transition-colors duration-300">
            <div className="flex items-center gap-2 text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2.5">
              <ShoppingBag className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-black uppercase tracking-wider">Items Purchased ({order.items.length})</span>
            </div>

            <div className="divide-y divide-gray-150 dark:divide-zinc-800">
              {order.items.map((it) => (
                <div key={it.id} className="py-4 flex items-center justify-between text-xs font-semibold">
                  <div className="flex items-center space-x-3.5">
                    {it.image ? (
                      <img src={it.image} alt={it.productName} className="w-12 h-12 object-cover rounded-xl border dark:border-zinc-800 bg-white" />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-gray-50 dark:bg-zinc-950 border dark:border-zinc-800 flex items-center justify-center text-gray-400">
                        <ShoppingBag className="w-5 h-5" />
                      </div>
                    )}
                    <div>
                      <h5 className="font-extrabold text-gray-950 dark:text-white text-sm">{it.productName}</h5>
                      <p className="text-[11px] text-gray-400 font-bold mt-0.5">
                        Quantity: {it.quantity} x ${parseFloat(it.price).toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <span className="font-black text-gray-950 dark:text-white text-sm">
                    ${(parseFloat(it.price) * it.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Subtotal Calculation Cards */}
            <div className="pt-4 border-t dark:border-zinc-800 flex flex-col items-end space-y-2 text-xs font-semibold text-gray-500">
              <div className="flex justify-between w-64">
                <span>Subtotal:</span>
                <span className="text-gray-900 dark:text-white font-extrabold">${(parseFloat(order.totalAmount) / 1.08).toFixed(2)}</span>
              </div>
              <div className="flex justify-between w-64">
                <span>Tax (8% included):</span>
                <span className="text-gray-900 dark:text-white font-extrabold">${(parseFloat(order.totalAmount) - (parseFloat(order.totalAmount) / 1.08)).toFixed(2)}</span>
              </div>
              <div className="flex justify-between w-64 pt-3 border-t dark:border-zinc-800 font-bold text-sm text-gray-900 dark:text-white items-baseline">
                <span>Grand Total:</span>
                <span className="text-lg font-black text-blue-600 dark:text-blue-400">${parseFloat(order.totalAmount).toFixed(2)}</span>
              </div>
            </div>

          </div>

          {/* Notes Card */}
          {order.orderNotes && (
            <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-3 transition-colors duration-300">
              <div className="flex items-center gap-2 text-gray-900 dark:text-white pb-1 border-b dark:border-zinc-800">
                <FileText className="w-4 h-4 text-gray-400" />
                <span className="text-xs font-black uppercase tracking-wider">Customer Order Notes</span>
              </div>
              <p className="text-xs text-gray-650 dark:text-zinc-300 font-semibold leading-relaxed whitespace-pre-wrap">
                {order.orderNotes}
              </p>
            </div>
          )}

        </div>

        {/* Right 1 Column: Fulfillment & Payment Admin Controls */}
        <div className="space-y-6 text-left">
          
          {/* Card: Order Action State controls */}
          <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-6 transition-colors duration-300">
            
            <div className="flex items-center gap-2 text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2.5">
              <Activity className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-black uppercase tracking-wider">State Management</span>
            </div>

            {/* Current State Badges */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-gray-400">Fulfillment Status:</span>
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getFulfillmentColor(order.status)}`}>
                  {order.status}
                </span>
              </div>
              <div className="flex justify-between items-center text-xs font-semibold">
                <span className="text-gray-400">Payment Status:</span>
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full ${getPaymentColor(order.paymentStatus)}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>

            {/* Fulfillment controls drop menu */}
            <div className="space-y-1.5 font-semibold text-xs">
              <label className="text-[10px] font-black uppercase text-gray-400 block">Fulfillment Action State</label>
              <div className="flex items-center gap-2">
                <Select 
                  value={order.status} 
                  onValueChange={handleUpdateOrderStatus}
                  disabled={updatingStatus}
                >
                  <SelectTrigger className="bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 text-xs h-10 rounded-xl w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 text-xs">
                    {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(st => (
                      <SelectItem key={st} value={st} className="text-xs uppercase font-bold py-2 cursor-pointer">{st}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {updatingStatus && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
              </div>
            </div>

            {/* Payment controls drop menu */}
            <div className="space-y-1.5 font-semibold text-xs">
              <label className="text-[10px] font-black uppercase text-gray-400 block">Payment Action State</label>
              <div className="flex items-center gap-2">
                <Select 
                  value={order.paymentStatus} 
                  onValueChange={handleUpdateOrderPaymentStatus}
                  disabled={updatingPayment}
                >
                  <SelectTrigger className="bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 text-xs h-10 rounded-xl w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 text-xs">
                    {['pending', 'cod_pending', 'paid', 'failed'].map(st => (
                      <SelectItem key={st} value={st} className="text-xs uppercase font-bold py-2 cursor-pointer">{st}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {updatingPayment && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
              </div>
            </div>

          </div>

          {/* Card: Order Logs History Metadata */}
          <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4 transition-colors duration-300">
            <div className="flex items-center gap-2 text-gray-900 dark:text-white border-b dark:border-zinc-800 pb-2.5">
              <Clock className="w-4 h-4 text-gray-400" />
              <span className="text-xs font-black uppercase tracking-wider">Fulfillment Metadata</span>
            </div>
            
            <div className="space-y-3 text-xs font-semibold text-gray-650 dark:text-zinc-300">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>Created: {new Date(order.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex items-center gap-2">
                <CreditCard className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                <span>Fulfillment Type: <span className="uppercase font-extrabold text-blue-600 dark:text-blue-400">{order.paymentMethod}</span></span>
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
