'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Loader2, 
  TrendingUp, 
  DollarSign, 
  ShoppingBag, 
  Percent, 
  Calculator, 
  Download, 
  Sparkles,
  ArrowRight,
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
  createdAt: string;
  items: OrderItem[];
}

export default function BusinessManagementPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  // Margin Calculator states
  const [calcCost, setCalcCost] = useState('50.00');
  const [calcMargin, setCalcMargin] = useState('30');
  const [calcRRP, setCalcRRP] = useState('0.00');
  const [calcProfit, setCalcProfit] = useState('0.00');

  // Discount Simulator states
  const [simPrice, setSimPrice] = useState('100.00');
  const [simCost, setSimCost] = useState('60.00');
  const [simDiscount, setSimDiscount] = useState('20');
  const [simResults, setSimResults] = useState({
    discountedPrice: '80.00',
    originalProfit: '40.05',
    newProfit: '20.00',
    originalMargin: '40.0',
    newMargin: '25.0',
    requiredVolumeIncrease: '100'
  });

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
        console.error('Failed to load business records:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // Recalculate Margin Calculator
  useEffect(() => {
    const cost = parseFloat(calcCost) || 0;
    const margin = parseFloat(calcMargin) || 0;

    if (margin >= 100) {
      setCalcRRP('Invalid Margin');
      setCalcProfit('N/A');
      return;
    }

    // RRP = Cost / (1 - Margin/100)
    const rrp = cost / (1 - margin / 100);
    const profit = rrp - cost;

    setCalcRRP(rrp.toFixed(2));
    setCalcProfit(profit.toFixed(2));
  }, [calcCost, calcMargin]);

  // Recalculate Discount Simulator
  useEffect(() => {
    const price = parseFloat(simPrice) || 0;
    const cost = parseFloat(simCost) || 0;
    const discount = parseFloat(simDiscount) || 0;

    const discPrice = price * (1 - discount / 100);
    const origProfit = price - cost;
    const newProfit = discPrice - cost;

    const origMargin = price > 0 ? (origProfit / price) * 100 : 0;
    const newMargin = discPrice > 0 ? (newProfit / discPrice) * 100 : 0;

    // Volume Increase = (Original Profit / New Profit) - 1
    let volumeIncrease = '∞';
    if (newProfit > 0) {
      const vol = (origProfit / newProfit - 1) * 100;
      volumeIncrease = vol.toFixed(0);
    }

    setSimResults({
      discountedPrice: discPrice.toFixed(2),
      originalProfit: origProfit.toFixed(2),
      newProfit: newProfit.toFixed(2),
      originalMargin: origMargin.toFixed(1),
      newMargin: newMargin.toFixed(1),
      requiredVolumeIncrease: volumeIncrease
    });
  }, [simPrice, simCost, simDiscount]);

  // Computations
  const totalRevenue = orders.reduce((sum, o) => sum + parseFloat(o.totalAmount), 0);
  
  // Calculate total items and COGS
  let totalItemsSold = 0;
  let totalCOGS = 0;

  // Best selling products map: productId -> { count, revenue, profit, name }
  const productSalesMap: Record<number, { count: number; revenue: number; profit: number; name: string }> = {};

  // Category map: name -> { count, revenue, profit }
  const categorySalesMap: Record<string, { count: number; revenue: number; profit: number }> = {};

  orders.forEach(order => {
    order.items.forEach(item => {
      totalItemsSold += item.quantity;

      // Find matching product
      const product = products.find(p => p.id === item.productId);
      const costPerUnit = product ? parseFloat(product.costPrice) : 0;
      const retailPrice = parseFloat(item.price);
      
      const cogs = item.quantity * costPerUnit;
      totalCOGS += cogs;

      const itemRevenue = item.quantity * retailPrice;
      const itemProfit = itemRevenue - cogs;

      // Product sales stats
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = {
          count: 0,
          revenue: 0,
          profit: 0,
          name: item.productName || 'Unknown Product'
        };
      }
      productSalesMap[item.productId].count += item.quantity;
      productSalesMap[item.productId].revenue += itemRevenue;
      productSalesMap[item.productId].profit += itemProfit;

      // Category sales stats
      const catName = product ? product.category : 'General';
      if (!categorySalesMap[catName]) {
        categorySalesMap[catName] = { count: 0, revenue: 0, profit: 0 };
      }
      categorySalesMap[catName].count += item.quantity;
      categorySalesMap[catName].revenue += itemRevenue;
      categorySalesMap[catName].profit += itemProfit;
    });
  });

  const grossProfit = totalRevenue - totalCOGS;
  const netMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

  const topSellers = Object.entries(productSalesMap)
    .map(([id, stats]) => ({ id: parseInt(id), ...stats }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  const categoryBreakdown = Object.entries(categorySalesMap)
    .map(([category, stats]) => ({ category, ...stats }))
    .sort((a, b) => b.revenue - a.revenue);

  // Exporters
  const handleExportCSV = () => {
    const csvRows = [
      ['Nitec Business Management Summary Report'],
      [`Generated: ${new Date().toLocaleString()}`],
      [],
      ['Metric', 'Value'],
      ['Total Orders', orders.length],
      ['Total Items Sold', totalItemsSold],
      ['Gross Revenue', `$${totalRevenue.toFixed(2)}`],
      ['Cost of Goods Sold (COGS)', `$${totalCOGS.toFixed(2)}`],
      ['Gross Profit', `$${grossProfit.toFixed(2)}`],
      ['Average Order Value (AOV)', `$${averageOrderValue.toFixed(2)}`],
      ['Gross Margin %', `${netMargin.toFixed(1)}%`],
      [],
      ['Top Selling Products'],
      ['Product ID', 'Name', 'Units Sold', 'Revenue ($)', 'Profit ($)', 'Margin %'],
      ...topSellers.map(p => [
        p.id,
        `"${p.name}"`,
        p.count,
        p.revenue.toFixed(2),
        p.profit.toFixed(2),
        p.revenue > 0 ? ((p.profit / p.revenue) * 100).toFixed(1) : '0.0'
      ]),
      [],
      ['Category Breakdown'],
      ['Category Name', 'Items Sold', 'Revenue ($)', 'Profit ($)', 'Margin %'],
      ...categoryBreakdown.map(c => [
        `"${c.category}"`,
        c.count,
        c.revenue.toFixed(2),
        c.profit.toFixed(2),
        c.revenue > 0 ? ((c.profit / c.revenue) * 100).toFixed(1) : '0.0'
      ])
    ];

    const csvContent = csvRows.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `nitec_business_report_${new Date().toISOString().substring(0, 10)}.csv`);
    link.click();
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Header Title
    doc.setFontSize(20);
    doc.setFont("helvetica", "bold");
    doc.text('Nitec. Business Management Report', 14, 20);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
    doc.line(14, 32, 195, 32);

    // Business Summary cards
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text('Key Performance Indicators (KPIs)', 14, 42);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    let y = 50;
    doc.text(`Total Orders Placed:`, 14, y);
    doc.text(`${orders.length}`, 80, y);
    
    doc.text(`Total Items Sold:`, 14, y + 8);
    doc.text(`${totalItemsSold}`, 80, y + 8);
    
    doc.text(`Total Gross Revenue:`, 14, y + 16);
    doc.text(`$${totalRevenue.toFixed(2)}`, 80, y + 16);
    
    doc.text(`Cost of Goods Sold (COGS):`, 14, y + 24);
    doc.text(`$${totalCOGS.toFixed(2)}`, 80, y + 24);
    
    doc.text(`Gross Operating Profit:`, 14, y + 32);
    doc.setFont("helvetica", "bold");
    doc.text(`$${grossProfit.toFixed(2)}`, 80, y + 32);
    doc.setFont("helvetica", "normal");
    
    doc.text(`Average Transaction Value:`, 14, y + 40);
    doc.text(`$${averageOrderValue.toFixed(2)}`, 80, y + 40);
    
    doc.text(`Store Profit Margin %:`, 14, y + 48);
    doc.text(`${netMargin.toFixed(1)}%`, 80, y + 48);

    doc.line(14, y + 54, 195, y + 54);

    // Category summary table
    y = y + 64;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text('Sales Breakdown by Category', 14, y);
    
    doc.setFontSize(9);
    y += 8;
    doc.text('Category', 14, y);
    doc.text('Items Sold', 60, y);
    doc.text('Revenue', 100, y);
    doc.text('Profit', 140, y);
    doc.text('Margin %', 175, y);
    doc.line(14, y + 2, 195, y + 2);
    y += 8;

    doc.setFont("helvetica", "normal");
    categoryBreakdown.forEach(cat => {
      doc.text(cat.category, 14, y);
      doc.text(cat.count.toString(), 60, y);
      doc.text(`$${cat.revenue.toFixed(2)}`, 100, y);
      doc.text(`$${cat.profit.toFixed(2)}`, 140, y);
      doc.text(cat.revenue > 0 ? `${((cat.profit / cat.revenue) * 100).toFixed(1)}%` : '0.0%', 175, y);
      y += 8;
    });

    doc.line(14, y + 2, 195, y + 2);
    
    // Add page for products details
    doc.addPage();
    y = 20;
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text('Top Selling Product Performance', 14, y);
    
    doc.setFontSize(9);
    y += 8;
    doc.text('ID', 14, y);
    doc.text('Product Name', 25, y);
    doc.text('Sold', 110, y);
    doc.text('Revenue', 130, y);
    doc.text('Profit', 155, y);
    doc.text('Margin', 180, y);
    doc.line(14, y + 2, 195, y + 2);
    y += 8;

    doc.setFont("helvetica", "normal");
    topSellers.forEach(prod => {
      doc.text(prod.id.toString(), 14, y);
      const nameShort = prod.name.length > 35 ? prod.name.substring(0, 33) + '...' : prod.name;
      doc.text(nameShort, 25, y);
      doc.text(prod.count.toString(), 110, y);
      doc.text(`$${prod.revenue.toFixed(2)}`, 130, y);
      doc.text(`$${prod.profit.toFixed(2)}`, 155, y);
      doc.text(prod.revenue > 0 ? `${((prod.profit / prod.revenue) * 100).toFixed(0)}%` : '0%', 180, y);
      y += 8;
    });

    doc.line(14, y + 2, 195, y + 2);

    doc.save(`nitec_business_report_${new Date().toISOString().substring(0, 10)}.pdf`);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 py-20">
        <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
        <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold">Generating Profit & Loss statistics...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 text-left">
      
      {/* Header and Exporter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b dark:border-zinc-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">Business Intelligence</h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold">Monitor revenue, analyze margins, simulate discounts, and download calculations.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button 
            onClick={handleExportCSV}
            variant="outline"
            className="rounded-xl text-xs font-bold px-4 py-2 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer border-[#e5e8e1] dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-10"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export CSV
          </Button>
          <Button 
            onClick={handleExportPDF}
            variant="outline"
            className="rounded-xl text-xs font-bold px-4 py-2 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer border-[#e5e8e1] dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-10"
          >
            <Download className="w-4 h-4 mr-1.5" />
            Export PDF Report
          </Button>
        </div>
      </div>

      {/* KPI Performance Grids */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Gross Revenue */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase text-gray-400">Gross Sales Revenue</span>
            <div className="p-2 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tight">${totalRevenue.toFixed(2)}</h3>
            <p className="text-[10px] text-gray-400 font-semibold mt-1">Sum of all transaction totals</p>
          </div>
        </div>

        {/* Total COGS */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase text-gray-400">Cost of Goods (COGS)</span>
            <div className="p-2 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-lg">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tight">${totalCOGS.toFixed(2)}</h3>
            <p className="text-[10px] text-gray-400 font-semibold mt-1">Calculated vendor product cost</p>
          </div>
        </div>

        {/* Gross Operating Profit */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-3 relative overflow-hidden group">
          {/* Accent decoration */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl group-hover:bg-emerald-500/10 transition-colors" />
          
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase text-gray-400">Net Profit</span>
            <div className="p-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 rounded-lg">
              {grossProfit >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
            </div>
          </div>
          <div>
            <h3 className={`text-3xl font-black tracking-tight ${grossProfit >= 0 ? 'text-emerald-600 dark:text-emerald-450' : 'text-red-550'}`}>
              ${grossProfit.toFixed(2)}
            </h3>
            <p className="text-[10px] text-gray-400 font-semibold mt-1">Revenue minus total product cost</p>
          </div>
        </div>

        {/* Operating Margin */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-black uppercase text-gray-400">Profit Margin</span>
            <div className="p-2 bg-purple-500/10 text-purple-650 dark:text-purple-400 rounded-lg">
              <Percent className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-3xl font-black tracking-tight">{netMargin.toFixed(1)}%</h3>
            <p className="text-[10px] text-gray-400 font-semibold mt-1">Average profitability of catalog</p>
          </div>
        </div>

      </div>

      {/* Analytics Simulator and Margin Calculators Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* RRP Recommended pricing calculations */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b dark:border-zinc-800 pb-3">
            <Calculator className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h3 className="font-extrabold text-sm uppercase tracking-wider">Target Margin & Retail Pricing Calculator</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-gray-400">Supplier Unit Cost ($)</label>
              <Input 
                type="number" 
                value={calcCost} 
                onChange={(e) => setCalcCost(e.target.value)}
                className="rounded-xl text-xs h-9 bg-gray-50/50 dark:bg-zinc-950" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-gray-400">Target Profit Margin (%)</label>
              <Input 
                type="number" 
                value={calcMargin} 
                onChange={(e) => setCalcMargin(e.target.value)}
                className="rounded-xl text-xs h-9 bg-gray-50/50 dark:bg-zinc-950" 
              />
            </div>
          </div>

          <div className="p-4 bg-blue-500/5 dark:bg-blue-500/10 rounded-2xl border border-blue-500/10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-semibold">
            <div>
              <span className="text-[9px] font-black uppercase text-blue-650 dark:text-blue-400 block mb-0.5">Recommended Selling Price</span>
              <span className="text-lg font-black text-gray-900 dark:text-white">${calcRRP}</span>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase text-blue-650 dark:text-blue-400 block mb-0.5">Absolute Unit Profit</span>
              <span className="text-lg font-black text-gray-900 dark:text-white">${calcProfit}</span>
            </div>
          </div>
        </div>

        {/* Dynamic Discount Simulator */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 p-6 rounded-3xl shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b dark:border-zinc-800 pb-3">
            <Percent className="w-4 h-4 text-purple-650 dark:text-purple-400" />
            <h3 className="font-extrabold text-sm uppercase tracking-wider">Discounts Profitability Simulator</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-gray-400">Normal RRP ($)</label>
              <Input 
                type="number" 
                value={simPrice} 
                onChange={(e) => setSimPrice(e.target.value)}
                className="rounded-xl text-xs h-9 bg-gray-50/50 dark:bg-zinc-950" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-gray-400">Unit Cost ($)</label>
              <Input 
                type="number" 
                value={simCost} 
                onChange={(e) => setSimCost(e.target.value)}
                className="rounded-xl text-xs h-9 bg-gray-50/50 dark:bg-zinc-950" 
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-gray-400">Discount %</label>
              <Input 
                type="number" 
                value={simDiscount} 
                onChange={(e) => setSimDiscount(e.target.value)}
                className="rounded-xl text-xs h-9 bg-gray-50/50 dark:bg-zinc-950" 
              />
            </div>
          </div>

          <div className="p-4 bg-purple-500/5 dark:bg-purple-500/10 rounded-2xl border border-purple-500/10 grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs font-semibold text-center sm:text-left">
            <div>
              <span className="text-[9px] font-black uppercase text-purple-655 dark:text-purple-400 block mb-0.5">Promo Price</span>
              <span className="text-sm font-black text-gray-950 dark:text-white">${simResults.discountedPrice}</span>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase text-purple-655 dark:text-purple-400 block mb-0.5">Margin: Orig vs New</span>
              <span className="text-sm font-black text-gray-950 dark:text-white">{simResults.originalMargin}% → {simResults.newMargin}%</span>
            </div>
            <div>
              <span className="text-[9px] font-black uppercase text-purple-655 dark:text-purple-400 block mb-0.5">Required Sales Vol +</span>
              <span className="text-sm font-black text-orange-500 font-extrabold">+{simResults.requiredVolumeIncrease}%</span>
            </div>
          </div>
        </div>

      </div>

      {/* Category breakdown and product breakdown panels */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        
        {/* Top Products performance log */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider border-b dark:border-zinc-800 pb-3 flex items-center gap-1.5">
            <ShoppingBag className="w-4 h-4 text-gray-500" />
            Top Selling Product Performance
          </h3>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="border-b dark:border-zinc-800">
                  <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Product Name</TableHead>
                  <TableHead className="font-bold text-xs uppercase text-gray-400 text-center whitespace-nowrap">Sold</TableHead>
                  <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Revenue</TableHead>
                  <TableHead className="font-bold text-xs uppercase text-gray-400 whitespace-nowrap">Profit</TableHead>
                  <TableHead className="font-bold text-xs uppercase text-gray-400 text-right whitespace-nowrap">Margin %</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {topSellers.map((prod) => (
                  <TableRow key={prod.id} className="border-b dark:border-zinc-800/50 hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                    <TableCell className="font-bold text-xs max-w-[200px] min-w-[200px] truncate">{prod.name}</TableCell>
                    <TableCell className="text-xs font-bold text-center bg-gray-50 dark:bg-zinc-950 rounded-lg py-1 px-2.5 w-fit mx-auto whitespace-nowrap">{prod.count}</TableCell>
                    <TableCell className="text-xs font-extrabold whitespace-nowrap">${prod.revenue.toFixed(2)}</TableCell>
                    <TableCell className="text-xs font-extrabold text-emerald-600 dark:text-emerald-450 whitespace-nowrap">${prod.profit.toFixed(2)}</TableCell>
                    <TableCell className="text-xs font-black text-right text-gray-500 whitespace-nowrap">
                      {prod.revenue > 0 ? `${((prod.profit / prod.revenue) * 100).toFixed(0)}%` : '0%'}
                    </TableCell>
                  </TableRow>
                ))}
                {topSellers.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-xs text-gray-400 py-6">No order item logs recorded yet.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        {/* Categories revenue split */}
        <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider border-b dark:border-zinc-800 pb-3 flex items-center gap-1.5">
            <Percent className="w-4 h-4 text-gray-500" />
            Category Profitability Split
          </h3>

          <div className="space-y-4 pt-1">
            {categoryBreakdown.map((cat, idx) => {
              const share = totalRevenue > 0 ? (cat.revenue / totalRevenue) * 100 : 0;
              const margin = cat.revenue > 0 ? (cat.profit / cat.revenue) * 100 : 0;
              return (
                <div key={idx} className="space-y-2">
                  <div className="flex justify-between items-baseline text-xs font-bold">
                    <span className="text-gray-900 dark:text-white">{cat.category}</span>
                    <span className="text-gray-400 text-[10px]">{share.toFixed(0)}% of sales • {margin.toFixed(0)}% margin</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 dark:bg-zinc-800 rounded-full overflow-hidden relative">
                    <div 
                      className="absolute top-0 bottom-0 left-0 bg-blue-600 rounded-full" 
                      style={{ width: `${share}%` }} 
                    />
                  </div>
                </div>
              );
            })}
            {categoryBreakdown.length === 0 && (
              <p className="text-xs text-gray-400 py-6 text-center">No categories stats loaded.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
