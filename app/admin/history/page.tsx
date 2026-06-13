'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Loader2, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Percent, 
  Download, 
  Calendar, 
  ChevronDown, 
  ChevronUp, 
  FileText,
  Clock,
  ArrowLeft,
  ChevronRight,
  TrendingDown
} from 'lucide-react';
import { jsPDF } from 'jspdf';

interface Product {
  id: number;
  name: string;
  price: string;
  costPrice: string;
  category: string;
  images: string[];
}

interface OrderItem {
  id: number;
  quantity: number;
  price: string;
  productId: number;
  productName: string;
}

interface Order {
  id: number;
  totalAmount: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  createdAt: string;
  email: string;
  fullName: string;
  phone: string;
  city: string;
  postalCode: string;
  shippingAddress: string;
  items: OrderItem[];
}

interface MonthSummary {
  monthKey: string; // "YYYY-MM"
  monthLabel: string; // "June 2026"
  ordersCount: number;
  itemsCount: number;
  revenue: number;
  cogs: number;
  profit: number;
  margin: number;
  orders: Order[];
}

export default function MonthlyHistoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedMonths, setExpandedMonths] = useState<Record<string, boolean>>({});
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const [prodRes, ordRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/admin/orders')
        ]);
        const prodData = await prodRes.json();
        const ordData = await ordRes.json();

        if (prodData.products) setProducts(prodData.products);
        if (ordData.orders) setOrders(ordData.orders);
      } catch (err) {
        console.error('Failed to load history data logs:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Helpers to group by month
  const getMonthLabel = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  };

  const getMonthKey = (dateStr: string) => {
    const d = new Date(dateStr);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${d.getFullYear()}-${mm}`;
  };

  // Generate summaries
  const summariesMap: Record<string, MonthSummary> = {};

  orders.forEach(order => {
    const key = getMonthKey(order.createdAt);
    const label = getMonthLabel(order.createdAt);

    if (!summariesMap[key]) {
      summariesMap[key] = {
        monthKey: key,
        monthLabel: label,
        ordersCount: 0,
        itemsCount: 0,
        revenue: 0,
        cogs: 0,
        profit: 0,
        margin: 0,
        orders: []
      };
    }

    const summary = summariesMap[key];
    summary.ordersCount += 1;
    summary.orders.push(order);
    summary.revenue += parseFloat(order.totalAmount) || 0;

    order.items.forEach(item => {
      summary.itemsCount += item.quantity;
      
      const prod = products.find(p => p.id === item.productId);
      const costPerUnit = prod ? parseFloat(prod.costPrice) || 0 : 0;
      summary.cogs += item.quantity * costPerUnit;
    });
  });

  // Calculate margin & sort
  const summaries = Object.values(summariesMap).map(s => {
    const profit = s.revenue - s.cogs;
    const margin = s.revenue > 0 ? (profit / s.revenue) * 100 : 0;
    return {
      ...s,
      profit,
      margin
    };
  }).sort((a, b) => b.monthKey.localeCompare(a.monthKey)); // Newest month first

  // Chronological order for chart
  const chronologicalSummaries = [...summaries].reverse();

  // Toggle month expansion
  const toggleMonth = (key: string) => {
    setExpandedMonths(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // PDF Export for specific month
  const handleExportMonthPDF = (summary: MonthSummary) => {
    const doc = new jsPDF();
    
    // Header Branding
    doc.setFontSize(22);
    doc.setFont("helvetica", "bold");
    doc.text('Nitec. Monthly Financial Report', 14, 20);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Billing Period: ${summary.monthLabel}`, 14, 28);
    doc.text(`Generated On: ${new Date().toLocaleString()}`, 14, 34);
    doc.line(14, 38, 195, 38);

    // Summary Cards
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text('Financial Overview', 14, 48);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    
    let y = 56;
    doc.text(`Total Orders Received:`, 14, y);
    doc.text(`${summary.ordersCount}`, 75, y);
    
    doc.text(`Total Items Dispatched:`, 14, y + 8);
    doc.text(`${summary.itemsCount}`, 75, y + 8);

    doc.text(`Gross Sales Revenue:`, 14, y + 16);
    doc.text(`$${summary.revenue.toFixed(2)}`, 75, y + 16);

    doc.text(`Cost of Goods Sold (COGS):`, 14, y + 24);
    doc.text(`$${summary.cogs.toFixed(2)}`, 75, y + 24);

    doc.text(`Operating Margin %:`, 14, y + 32);
    doc.text(`${summary.margin.toFixed(1)}%`, 75, y + 32);

    doc.text(`Est. Net Operating Profit:`, 14, y + 40);
    doc.setFont("helvetica", "bold");
    doc.text(`$${summary.profit.toFixed(2)}`, 75, y + 40);
    doc.setFont("helvetica", "normal");

    doc.line(14, y + 46, 195, y + 46);

    // Transactions log Table
    y += 56;
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text('Transaction Registers', 14, y);
    
    doc.setFontSize(9);
    y += 8;
    doc.text('ID', 14, y);
    doc.text('Customer Name', 25, y);
    doc.text('Email Address', 70, y);
    doc.text('Items', 130, y);
    doc.text('Fulfillment', 145, y);
    doc.text('Paid Amount', 172, y);
    
    doc.line(14, y + 2, 195, y + 2);
    y += 8;

    summary.orders.forEach(order => {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
      doc.text(order.id.toString(), 14, y);
      
      const custName = order.fullName.length > 20 ? order.fullName.substring(0, 18) + '..' : order.fullName;
      doc.text(custName, 25, y);
      
      const emailShort = order.email.length > 28 ? order.email.substring(0, 26) + '..' : order.email;
      doc.text(emailShort, 70, y);
      
      const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
      doc.text(totalUnits.toString(), 130, y);
      
      doc.text(order.status.toUpperCase(), 145, y);
      doc.text(`$${parseFloat(order.totalAmount).toFixed(2)}`, 172, y);
      y += 7;
    });

    doc.line(14, y + 2, 195, y + 2);
    doc.save(`nitec_monthly_history_${summary.monthKey}.pdf`);
  };

  // CSV Export for specific month
  const handleExportMonthCSV = (summary: MonthSummary) => {
    const headers = ['Order ID', 'Date', 'Customer Name', 'Email', 'Phone', 'City', 'Payment Status', 'Fulfillment Status', 'Total Items', 'Paid Amount ($)'];
    const rows = summary.orders.map(order => [
      order.id,
      new Date(order.createdAt).toLocaleDateString(),
      `"${order.fullName.replace(/"/g, '""')}"`,
      `"${order.email}"`,
      `"${order.phone}"`,
      `"${order.city}"`,
      order.paymentStatus,
      order.status,
      order.items.reduce((sum, i) => sum + i.quantity, 0),
      order.totalAmount
    ]);

    const csvContent = [
      [`Nitec Monthly Financial Registry for ${summary.monthLabel}`],
      [`Generated: ${new Date().toLocaleString()}`],
      [],
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `nitec_history_registry_${summary.monthKey}.csv`);
    link.click();
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-24">
        <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
        <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">Grouping historical order metrics...</p>
      </div>
    );
  }

  // Calculate chart parameters if records exist
  const hasHistory = chronologicalSummaries.length > 0;
  const maxVal = hasHistory ? Math.max(...chronologicalSummaries.map(s => Math.max(s.revenue, s.profit))) * 1.1 : 1000;

  return (
    <div className="space-y-8 text-left">
      
      {/* Title Header banner */}
      <div className="border-b dark:border-zinc-800 pb-5">
        <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Monthly Audits & Logs</h1>
        <p className="text-xs text-gray-500 dark:text-gray-450 mt-1 font-semibold">Review consolidated statement histories, analyze monthly growth, and export archives.</p>
      </div>

      {/* SVG-based Area Graph of Trends */}
      {hasHistory && (
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b dark:border-zinc-800 pb-3">
            <h3 className="font-extrabold text-sm uppercase tracking-wider flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              Store Performance Charts
            </h3>
            <div className="flex items-center gap-4 text-[10px] font-bold text-gray-500">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-blue-600 dark:bg-blue-500 rounded-sm" />
                <span>Gross Revenue</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 bg-emerald-600 dark:bg-emerald-500 rounded-sm" />
                <span>Net Profit</span>
              </div>
            </div>
          </div>

          {/* SVG Visualizer */}
          <div className="w-full overflow-x-auto">
            <div className="min-w-[600px] h-64 relative">
              <svg viewBox="0 0 600 220" className="w-full h-full">
                {/* Grids */}
                <line x1="40" y1="20" x2="580" y2="20" stroke="currentColor" className="text-[#e5e8e1]/60 dark:text-zinc-800" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="40" y1="70" x2="580" y2="70" stroke="currentColor" className="text-[#e5e8e1]/60 dark:text-zinc-800" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="40" y1="120" x2="580" y2="120" stroke="currentColor" className="text-[#e5e8e1]/60 dark:text-zinc-800" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="40" y1="170" x2="580" y2="170" stroke="currentColor" className="text-[#e5e8e1]/60 dark:text-zinc-800" strokeWidth="1" strokeDasharray="4 4" />
                <line x1="40" y1="170" x2="580" y2="170" stroke="currentColor" className="text-[#e5e8e1] dark:text-zinc-800" strokeWidth="1" />

                {/* Draw Areas */}
                {(() => {
                  const width = 540;
                  const step = chronologicalSummaries.length > 1 ? width / (chronologicalSummaries.length - 1) : width;
                  
                  // Generate points
                  const pointsRev = chronologicalSummaries.map((s, idx) => {
                    const x = 40 + idx * step;
                    const y = 170 - (s.revenue / maxVal) * 150;
                    return { x, y };
                  });

                  const pointsProf = chronologicalSummaries.map((s, idx) => {
                    const x = 40 + idx * step;
                    const y = 170 - (s.profit / maxVal) * 150;
                    return { x, y };
                  });

                  const pathStringRev = pointsRev.length > 0
                    ? `M ${pointsRev[0].x} ${pointsRev[0].y} ` + pointsRev.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
                    : '';
                  
                  const areaStringRev = pointsRev.length > 0
                    ? `${pathStringRev} L ${pointsRev[pointsRev.length - 1].x} 170 L ${pointsRev[0].x} 170 Z`
                    : '';

                  const pathStringProf = pointsProf.length > 0
                    ? `M ${pointsProf[0].x} ${pointsProf[0].y} ` + pointsProf.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
                    : '';

                  const areaStringProf = pointsProf.length > 0
                    ? `${pathStringProf} L ${pointsProf[pointsProf.length - 1].x} 170 L ${pointsProf[0].x} 170 Z`
                    : '';

                  return (
                    <>
                      {/* Gradient Defs */}
                      <defs>
                        <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#2563eb" stopOpacity="0.0" />
                        </linearGradient>
                        <linearGradient id="gradProf" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.25" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Fill area */}
                      {areaStringRev && <path d={areaStringRev} fill="url(#gradRev)" />}
                      {areaStringProf && <path d={areaStringProf} fill="url(#gradProf)" />}

                      {/* Stroke lines */}
                      {pathStringRev && <path d={pathStringRev} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
                      {pathStringProf && <path d={pathStringProf} fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}

                      {/* Point circles */}
                      {pointsRev.map((p, idx) => (
                        <circle key={`rev-${idx}`} cx={p.x} cy={p.y} r="4.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5" className="hover:r-6 transition-all" />
                      ))}
                      {pointsProf.map((p, idx) => (
                        <circle key={`prof-${idx}`} cx={p.x} cy={p.y} r="4.5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" className="hover:r-6 transition-all" />
                      ))}

                      {/* Labels at x positions */}
                      {chronologicalSummaries.map((s, idx) => {
                        const x = 40 + idx * step;
                        const labelParts = s.monthLabel.split(' ');
                        const labelShort = labelParts[0].substring(0, 3) + ' ' + labelParts[1].substring(2);
                        return (
                          <g key={`lbl-${idx}`} className="text-[9px] text-gray-400 dark:text-zinc-500 font-bold">
                            <text x={x} y="192" textAnchor="middle">{labelShort}</text>
                          </g>
                        );
                      })}
                    </>
                  );
                })()}

                {/* Y Axis markings */}
                <g className="text-[8px] font-bold text-gray-400 dark:text-zinc-500">
                  <text x="32" y="24" textAnchor="end">${maxVal.toFixed(0)}</text>
                  <text x="32" y="95" textAnchor="end">${(maxVal / 2).toFixed(0)}</text>
                  <text x="32" y="170" textAnchor="end">$0</text>
                </g>
              </svg>
            </div>
          </div>
        </div>
      )}

      {/* Selected Order Detail Overlay Card */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setSelectedOrder(null)}>
          <div 
            className="bg-white dark:bg-zinc-900 border dark:border-zinc-800 rounded-3xl p-6 max-w-lg w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-xl animate-in fade-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b dark:border-zinc-800 pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-gray-450 uppercase">Order Details</h3>
                <h4 className="font-black text-lg text-gray-900 dark:text-white">Transaction Reference #{selectedOrder.id}</h4>
              </div>
              <button 
                onClick={() => setSelectedOrder(null)}
                className="p-1.5 bg-gray-50 dark:bg-zinc-800 rounded-lg border dark:border-zinc-700 text-xs font-bold text-gray-500 hover:text-gray-900 cursor-pointer"
              >
                Close Window
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase text-gray-400 block">Customer Name</span>
                <span>{selectedOrder.fullName}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase text-gray-400 block">Email Address</span>
                <span className="break-all">{selectedOrder.email}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase text-gray-400 block">Phone</span>
                <span>{selectedOrder.phone}</span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase text-gray-400 block">Order Date</span>
                <span>{new Date(selectedOrder.createdAt).toLocaleString()}</span>
              </div>
              <div className="col-span-2 space-y-1">
                <span className="text-[9px] font-black uppercase text-gray-400 block">Delivery Address</span>
                <span className="text-gray-600 dark:text-zinc-400">{selectedOrder.shippingAddress}, {selectedOrder.city} (ZIP: {selectedOrder.postalCode})</span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase text-gray-400 block">Payment Details</span>
                <span className="capitalize">{selectedOrder.paymentMethod.toUpperCase()} ({selectedOrder.paymentStatus.toUpperCase()})</span>
              </div>
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase text-gray-400 block">Fulfillment Status</span>
                <span className={`capitalize font-bold ${selectedOrder.status === 'delivered' ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {selectedOrder.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Order items lists */}
            <div className="space-y-3">
              <h5 className="text-xs font-black uppercase tracking-wider text-gray-450 border-b dark:border-zinc-800 pb-1.5">Purchased items</h5>
              <div className="space-y-2">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-center text-xs font-bold p-3 bg-gray-50 dark:bg-zinc-950 rounded-xl">
                    <div>
                      <p className="text-gray-900 dark:text-white line-clamp-1">{item.productName}</p>
                      <p className="text-[10px] text-gray-450 mt-0.5">Quantity: {item.quantity} units</p>
                    </div>
                    <span className="font-extrabold text-gray-950 dark:text-white">${(item.quantity * parseFloat(item.price)).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t dark:border-zinc-800 pt-4 flex justify-between items-center">
              <span className="text-[10px] font-black uppercase text-gray-400">Grand Total Paid</span>
              <span className="text-xl font-black text-gray-950 dark:text-white">${parseFloat(selectedOrder.totalAmount).toFixed(2)}</span>
            </div>

          </div>
        </div>
      )}

      {/* Main consolidated months checklist */}
      <div className="space-y-5">
        {summaries.map((summary) => {
          const isExpanded = !!expandedMonths[summary.monthKey];
          return (
            <div 
              key={summary.monthKey}
              className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-sm transition-all duration-200"
            >
              {/* Accordion header bar */}
              <div 
                onClick={() => toggleMonth(summary.monthKey)}
                className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 cursor-pointer hover:bg-gray-100/30 dark:hover:bg-zinc-800/20 transition duration-150 select-none"
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-base text-gray-900 dark:text-white">{summary.monthLabel}</h3>
                    <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-semibold mt-0.5">
                      {summary.ordersCount} orders • {summary.itemsCount} units sold
                    </p>
                  </div>
                </div>

                {/* Summary indicators */}
                <div className="flex flex-wrap items-center gap-6 text-xs font-semibold">
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black uppercase text-gray-400 block">Gross Revenue</span>
                    <span className="text-gray-900 dark:text-white">${summary.revenue.toFixed(2)}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black uppercase text-gray-400 block">Cost (COGS)</span>
                    <span className="text-gray-900 dark:text-white">${summary.cogs.toFixed(2)}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black uppercase text-gray-400 block">Net Profit</span>
                    <span className={`font-black ${summary.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500'}`}>
                      ${summary.profit.toFixed(2)}
                    </span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] font-black uppercase text-gray-400 block">Margin</span>
                    <span className="text-gray-900 dark:text-white">{summary.margin.toFixed(1)}%</span>
                  </div>
                  <div className="text-gray-400 p-1 rounded-xl bg-gray-50 dark:bg-zinc-800">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </div>

              {/* Collapsible Month Details */}
              {isExpanded && (
                <div className="border-t dark:border-zinc-800 p-6 bg-gray-50/50 dark:bg-zinc-950/20 space-y-6">
                  
                  {/* Export Controls */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b dark:border-zinc-800 pb-4">
                    <h4 className="text-xs font-black uppercase text-gray-450 tracking-wider">Statement Ledger Registers</h4>
                    <div className="flex items-center gap-2">
                      <Button
                        onClick={() => handleExportMonthCSV(summary)}
                        variant="outline"
                        className="rounded-xl text-xs font-bold px-3 py-1.5 bg-white dark:bg-zinc-900 border-[#e5e8e1]/80 dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-9"
                      >
                        <Download className="w-3.5 h-3.5 mr-1" />
                        Export CSV Ledger
                      </Button>
                      <Button
                        onClick={() => handleExportMonthPDF(summary)}
                        variant="outline"
                        className="rounded-xl text-xs font-bold px-3 py-1.5 bg-white dark:bg-zinc-900 border-[#e5e8e1]/80 dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-9"
                      >
                        <Download className="w-3.5 h-3.5 mr-1" />
                        Download PDF Report
                      </Button>
                    </div>
                  </div>

                  {/* Transactions table log */}
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-b dark:border-zinc-800/80">
                          <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Order ID</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Date</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Customer Name</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Items Sold</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Payment Status</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Fulfillment Status</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-400 text-right whitespace-nowrap">Total Invoice</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-400 text-right whitespace-nowrap">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {summary.orders.map((order) => {
                          const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
                          return (
                            <TableRow 
                              key={order.id}
                              className="border-b dark:border-zinc-800/50 hover:bg-gray-100/30 dark:hover:bg-zinc-900/30 transition duration-150"
                            >
                              <TableCell className="font-bold text-xs whitespace-nowrap">#{order.id}</TableCell>
                              <TableCell className="text-xs font-semibold text-gray-500 whitespace-nowrap">
                                {new Date(order.createdAt).toLocaleDateString()}
                              </TableCell>
                              <TableCell className="text-xs font-bold text-gray-900 dark:text-zinc-200 whitespace-nowrap">
                                {order.fullName}
                              </TableCell>
                              <TableCell className="text-xs font-bold text-center bg-gray-100 dark:bg-zinc-900 rounded-md py-0.5 px-2 w-fit whitespace-nowrap">
                                {totalUnits}
                              </TableCell>
                              <TableCell className="text-xs font-semibold whitespace-nowrap">
                                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                                  order.paymentStatus === 'paid' 
                                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-450' 
                                    : 'bg-amber-500/10 text-amber-600'
                                }`}>
                                  {order.paymentStatus}
                                </span>
                              </TableCell>
                              <TableCell className="text-xs font-semibold whitespace-nowrap">
                                <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                                  order.status === 'delivered' 
                                    ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' 
                                    : 'bg-zinc-500/10 text-zinc-500'
                                }`}>
                                  {order.status}
                                </span>
                              </TableCell>
                              <TableCell className="text-xs font-extrabold text-right text-gray-950 dark:text-white whitespace-nowrap">
                                ${parseFloat(order.totalAmount).toFixed(2)}
                              </TableCell>
                              <TableCell className="text-right whitespace-nowrap">
                                <button
                                  onClick={() => setSelectedOrder(order)}
                                  className="p-1 px-2.5 bg-gray-100 hover:bg-gray-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-600 dark:text-zinc-300 rounded-lg text-[10px] font-bold transition cursor-pointer"
                                >
                                  View Statement
                                </button>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>

                </div>
              )}
            </div>
          );
        })}

        {!hasHistory && (
          <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-12 rounded-3xl text-center space-y-4 shadow-sm">
            <div className="mx-auto w-12 h-12 rounded-full bg-gray-50 dark:bg-zinc-800 flex items-center justify-center text-gray-400">
              <Clock className="w-6 h-6 animate-pulse" />
            </div>
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">No historical statement logs</h4>
              <p className="text-xs text-gray-400 font-semibold max-w-sm mx-auto">
                Once customer orders are completed on your storefront, financial records will group automatically by billing cycle months.
              </p>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
