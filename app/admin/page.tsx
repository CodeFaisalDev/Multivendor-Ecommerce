'use client';

import React, { useEffect, useState } from 'react';
import { useApp } from '@/app/context/AppContext';
import Link from 'next/link';
import { useSearchParams, useRouter } from 'next/navigation';
import { jsPDF } from 'jspdf';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  TrendingUp,
  Package,
  AlertTriangle,
  Plus,
  Edit2,
  Trash2,
  Image as ImageIcon,
  Loader2,
  Lock,
  Unlock,
  CheckCircle,
  Clock,
  Upload,
  Users,
  ShoppingBag,
  Eye,
  FileDown,
  Settings,
  Tag,
  Search,
  ChevronDown,
  Flame,
  Zap,
  Shield
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  description: string;
  price: string;
  compareAtPrice: string | null;
  discountPercent: number;
  badge: string | null;
  brand: string | null;
  stock: number;
  images: string[];
  isFeatured: boolean;
  category: string;
  colors: string[];
  rating: string;
  reviewsCount: number;
}

interface Banner {
  id: number;
  title: string;
  subtitle: string;
  imageUrl: string;
  linkUrl: string;
  isActive: boolean;
  orderIndex: number;
}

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

interface User {
  id: number;
  email: string;
  role: string;
  createdAt: string;
}

interface HotProduct {
  id: number;
  productId: number;
  tagline: string;
  isActive: boolean;
  expiresAt: string | null;
}

interface SpecialEvent {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  badgeText: string | null;
  discountCode: string | null;
  linkUrl: string;
  isActive: boolean;
  endsAt: string | null;
}

export default function AdminPage() {
  const { user, fetchUser } = useApp();
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [hotProducts, setHotProducts] = useState<HotProduct[]>([]);
  const [specialEvents, setSpecialEvents] = useState<SpecialEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [globalCod, setGlobalCod] = useState(true);
  const [settingsLoading, setSettingsLoading] = useState(false);

  // Active Admin Tab synced with search parameters
  const searchParams = useSearchParams();
  const adminTab = searchParams.get('tab') || 'products';

  // Modals status
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [viewOrder, setViewOrder] = useState<Order | null>(null);

  // Form fields: Banner
  const [bTitle, setBTitle] = useState('');
  const [bSubtitle, setBSubtitle] = useState('');
  const [bImageUrl, setBImageUrl] = useState('');
  const [bLinkUrl, setBLinkUrl] = useState('');
  const [bOrderIndex, setBOrderIndex] = useState('1');
  const [bError, setBError] = useState('');
  const [bLoading, setBLoading] = useState(false);

  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [userSearch, setUserSearch] = useState('');

  const [bannerUploading, setBannerUploading] = useState(false);
  const [bannerUploadProgress, setBannerUploadProgress] = useState(0);

  // CSV/PDF Exports
  const handleExportProductsCSV = () => {
    const headers = ['ID', 'Name', 'Category', 'Brand', 'Price', 'Cost Price', 'Stock', 'Discount %'];
    const rows = products.map(p => [
      p.id,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      `"${p.brand || 'N/A'}"`,
      p.price,
      (p as any).costPrice || '0.00',
      p.stock,
      p.discountPercent
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "nitec_products_inventory.csv");
    link.click();
  };

  const handleExportProductsPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Nitec. Products Inventory Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 28);
    
    let y = 40;
    doc.setFont("helvetica", "bold");
    doc.text('ID', 14, y);
    doc.text('Product Name', 25, y);
    doc.text('Category', 95, y);
    doc.text('Price', 145, y);
    doc.text('Cost', 165, y);
    doc.text('Stock', 185, y);
    
    doc.line(14, y + 2, 195, y + 2);
    y += 8;
    
    doc.setFont("helvetica", "normal");
    products.forEach(p => {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
      doc.text(p.id.toString(), 14, y);
      const displayName = p.name.length > 30 ? p.name.substring(0, 28) + '...' : p.name;
      doc.text(displayName, 25, y);
      doc.text(p.category, 95, y);
      doc.text(`$${p.price}`, 145, y);
      doc.text(`$${(p as any).costPrice || '0.00'}`, 165, y);
      doc.text(p.stock.toString(), 185, y);
      y += 8;
    });
    
    doc.save('nitec_products_inventory.pdf');
  };

  const handleExportUsersCSV = () => {
    const headers = ['User ID', 'Email Address', 'Role', 'Joined Date'];
    const rows = usersList.map(u => [
      u.id,
      `"${u.email}"`,
      `"${u.role}"`,
      new Date(u.createdAt).toLocaleDateString()
    ]);
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", "nitec_users_directory.csv");
    link.click();
  };

  const handleExportUsersPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Nitec. Users Directory Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 14, 28);
    
    let y = 40;
    doc.setFont("helvetica", "bold");
    doc.text('ID', 14, y);
    doc.text('Email Address', 30, y);
    doc.text('Role', 120, y);
    doc.text('Joined Date', 160, y);
    
    doc.line(14, y + 2, 195, y + 2);
    y += 8;
    
    doc.setFont("helvetica", "normal");
    usersList.forEach(u => {
      if (y > 275) {
        doc.addPage();
        y = 20;
      }
      doc.text(u.id.toString(), 14, y);
      doc.text(u.email, 30, y);
      doc.text(u.role, 120, y);
      doc.text(new Date(u.createdAt).toLocaleDateString(), 160, y);
      y += 8;
    });
    
    doc.save('nitec_users_directory.pdf');
  };

  const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setBannerUploading(true);
    setBannerUploadProgress(0);
    try {
      const file = files[0];
      const formData = new FormData();
      formData.append('file', file);

      const url = await new Promise<string>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/upload');

        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setBannerUploadProgress(percent);
          }
        };

        xhr.onload = () => {
          if (xhr.status === 200) {
            try {
              const data = JSON.parse(xhr.responseText);
              resolve(data.url);
            } catch {
              reject(new Error('Invalid response'));
            }
          } else {
            try {
              const data = JSON.parse(xhr.responseText);
              reject(new Error(data.error || 'Upload failed'));
            } catch {
              reject(new Error('Upload failed'));
            }
          }
        };

        xhr.onerror = () => reject(new Error('Network error during upload'));
        xhr.send(formData);
      });

      setBImageUrl(url);
    } catch (err: any) {
      alert(err.message || 'Failed to upload banner');
    } finally {
      setBannerUploading(false);
      setBannerUploadProgress(0);
    }
  };

  // Hot Product form state
  const [hpProductId, setHpProductId] = useState('');
  const [hpTagline, setHpTagline] = useState('');
  const [hpExpiresAt, setHpExpiresAt] = useState('');
  const [hpLoading, setHpLoading] = useState(false);

  // Special Event form state
  const [seTitle, setSeTitle] = useState('');
  const [seSubtitle, setSeSubtitle] = useState('');
  const [seDesc, setSeDesc] = useState('');
  const [seImageUrl, setSeImageUrl] = useState('');
  const [seBadge, setSeBadge] = useState('');
  const [seCode, setSeCode] = useState('');
  const [seRedirectUrl, setSeRedirectUrl] = useState('/shop');
  const [seStartsAt, setSeStartsAt] = useState('');
  const [seEndsAt, setSeEndsAt] = useState('');
  const [seLoading, setSeLoading] = useState(false);

  async function loadDashboardData() {
    try {
      const [prodRes, banRes, ordRes, usrRes, hotRes, evtRes, settingsRes] = await Promise.all([
        fetch('/api/products'),
        fetch('/api/banners'),
        fetch('/api/admin/orders'),
        fetch('/api/admin/users'),
        fetch('/api/hot-product'),
        fetch('/api/special-events'),
        fetch('/api/settings')
      ]);
      const prodData = await prodRes.json();
      const banData = await banRes.json();
      const ordData = await ordRes.json();
      const usrData = await usrRes.json();
      const hotData = await hotRes.json();
      const evtData = await evtRes.json();
      const settingsData = await settingsRes.json();

      if (prodData.products) setProducts(prodData.products);
      if (banData.banners) setBanners(banData.banners);
      if (ordData.orders) setOrders(ordData.orders);
      if (usrData.users) setUsersList(usrData.users);
      if (hotData.hotProducts) setHotProducts(hotData.hotProducts);
      if (evtData.specialEvents) setSpecialEvents(evtData.specialEvents);
      if (settingsData.settings) {
        const codSetting = settingsData.settings.find((s: any) => s.key === 'global_cod_enabled');
        setGlobalCod(codSetting ? codSetting.value === 'true' : true);
      }
    } catch (err) {
      console.error('Failed to load dashboard logs:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleToggleGlobalCod = async (checked: boolean) => {
    setSettingsLoading(true);
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: 'global_cod_enabled', value: checked ? 'true' : 'false' })
      });
      if (res.ok) {
        setGlobalCod(checked);
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update settings');
      }
    } catch (err) {
      console.error('Failed to update settings:', err);
    } finally {
      setSettingsLoading(false);
    }
  };

  const handleDownloadAdminSlip = (order: Order) => {
    try {
      const doc = new jsPDF();
      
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

  const handleHotProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setHpLoading(true);
    try {
      const res = await fetch('/api/hot-product', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: parseInt(hpProductId),
          tagline: hpTagline,
          endTime: hpExpiresAt,
          isActive: true
        })
      });
      if (res.ok) {
        setHpProductId('');
        setHpTagline('');
        setHpExpiresAt('');
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setHpLoading(false);
    }
  };

  const handleDeleteHotProduct = async (id: number) => {
    if (!confirm('Remove this hot product?')) return;
    try {
      const res = await fetch(`/api/hot-product?id=${id}`, { method: 'DELETE' });
      if (res.ok) loadDashboardData();
    } catch (err) { console.error(err); }
  };

  const handleSpecialEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSeLoading(true);
    try {
      const res = await fetch('/api/special-events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: seTitle,
          subtitle: seSubtitle,
          description: seDesc,
          imageUrl: seImageUrl,
          badgeText: seBadge || 'Limited Offer',
          discountCode: seCode || 'SPECIAL10',
          linkUrl: seRedirectUrl,
          isActive: true,
          endsAt: seEndsAt ? new Date(seEndsAt).toISOString() : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        })
      });
      if (res.ok) {
        setSeTitle('');
        setSeSubtitle('');
        setSeDesc('');
        setSeImageUrl('');
        setSeBadge('');
        setSeCode('');
        setSeRedirectUrl('/shop');
        setSeStartsAt('');
        setSeEndsAt('');
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSeLoading(false);
    }
  };

  const handleDeleteSpecialEvent = async (id: number) => {
    if (!confirm('Delete this special event?')) return;
    try {
      const res = await fetch(`/api/special-events?id=${id}`, { method: 'DELETE' });
      if (res.ok) loadDashboardData();
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      loadDashboardData();
    } else {
      setLoading(false);
    }
  }, [user]);



  // Delete product action
  const handleDeleteProduct = async (id: number) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create promo banner
  const handleBannerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBError('');
    setBLoading(true);

    try {
      const res = await fetch('/api/banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bTitle,
          subtitle: bSubtitle,
          imageUrl: bImageUrl,
          linkUrl: bLinkUrl,
          orderIndex: bOrderIndex,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to save banner');
      }

      setBannerModalOpen(false);
      resetBannerForm();
      loadDashboardData();
    } catch (err: any) {
      setBError(err.message);
    } finally {
      setBLoading(false);
    }
  };

  // Delete banner
  const handleDeleteBanner = async (id: number) => {
    if (!confirm('Are you sure you want to delete this banner?')) return;

    try {
      const res = await fetch(`/api/banners?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Orders update handler
  const handleUpdateOrderStatus = async (orderId: number, status: string) => {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, status })
      });
      if (res.ok) {
        loadDashboardData();
        // Update currently viewed order modal if open
        if (viewOrder && viewOrder.id === orderId) {
          setViewOrder(prev => prev ? { ...prev, status } : null);
        }
      }
    } catch (err) {
      console.error('Failed to update order status:', err);
    }
  };

  const handleUpdateOrderPaymentStatus = async (orderId: number, paymentStatus: string) => {
    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderId, paymentStatus })
      });
      if (res.ok) {
        loadDashboardData();
        if (viewOrder && viewOrder.id === orderId) {
          setViewOrder(prev => prev ? { ...prev, paymentStatus } : null);
        }
      }
    } catch (err) {
      console.error('Failed to update order payment status:', err);
    }
  };

  // User Management Handlers
  const handleUpdateUserRole = async (userId: number, role: string) => {
    try {
      const res = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, role })
      });
      if (res.ok) {
        loadDashboardData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to update user role');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!confirm('Are you sure you want to delete this user account?')) return;
    try {
      const res = await fetch(`/api/admin/users?userId=${userId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        loadDashboardData();
      } else {
        const data = await res.json();
        alert(data.error || 'Failed to delete user');
      }
    } catch (err) {
      console.error(err);
    }
  };



  const resetBannerForm = () => {
    setBTitle('');
    setBSubtitle('');
    setBImageUrl('');
    setBLinkUrl('');
    setBOrderIndex('1');
  };

  // Filter orders
  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.email.toLowerCase().includes(orderSearch.toLowerCase()) ||
                          o.fullName.toLowerCase().includes(orderSearch.toLowerCase()) ||
                          o.id.toString().includes(orderSearch);
    const matchesStatus = orderStatusFilter === 'All' || o.status === orderStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Filter users
  const filteredUsers = usersList.filter(u => 
    u.email.toLowerCase().includes(userSearch.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col transition-colors duration-300">
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
          <p className="text-gray-500 dark:text-gray-400 font-semibold">Loading Admin Dashboard...</p>
        </div>
      </div>
    );
  }

  // Not logged in as admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col transition-colors duration-300">
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center">
          <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 max-w-sm w-full space-y-6 shadow-md transition-colors">
            <div className="mx-auto bg-amber-50 dark:bg-amber-950/20 w-14 h-14 rounded-full flex items-center justify-center text-amber-600 border border-amber-100 dark:border-amber-900/50">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2 className="font-black text-lg text-gray-900 dark:text-white">Admin Privileges Required</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
                You must be authenticated as an administrator to manage Nitec inventories, users, and orders.
              </p>
            </div>
            
            <div className="pt-2 flex flex-col space-y-2">
              <Link 
                href="/admin/login"
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl transition cursor-pointer shadow block text-center uppercase tracking-wider"
              >
                Log In to Admin Portal
              </Link>
              <Link href="/" className="text-xs font-bold text-gray-500 hover:text-gray-850 dark:hover:text-zinc-350 transition block mt-2">
                Return to Shop
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-3xl p-6 shadow-sm text-left transition-colors duration-300 h-fit">
          {/* TAB 1: PRODUCTS */}
          {adminTab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b dark:border-zinc-800">
                <span className="font-extrabold text-sm uppercase tracking-wider">Product Inventory ({products.length})</span>
                <div className="flex flex-wrap items-center gap-2">
                  <Button 
                    onClick={handleExportProductsCSV} 
                    variant="outline"
                    className="rounded-xl text-xs font-bold px-3 py-1.5 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer border-[#e5e8e1] dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-9"
                  >
                    Export CSV
                  </Button>
                  <Button 
                    onClick={handleExportProductsPDF} 
                    variant="outline"
                    className="rounded-xl text-xs font-bold px-3 py-1.5 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer border-[#e5e8e1] dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-9"
                  >
                    Export PDF
                  </Button>
                  <Link href="/admin/products/new">
                    <Button 
                      className="bg-gray-900 dark:bg-white text-white dark:text-black hover:bg-gray-800 rounded-xl text-xs font-bold px-4 py-2 cursor-pointer flex items-center h-9"
                    >
                      <Plus className="w-4 h-4 mr-1.5" />
                      Add Product
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b dark:border-zinc-800">
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Image</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Name</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Category</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Brand</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Price</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Stock</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Discount</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 text-right whitespace-nowrap">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((prod) => (
                      <TableRow key={prod.id} className="border-b dark:border-zinc-800/50 hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                        <TableCell>
                          <img src={prod.images[0]} alt={prod.name} className="w-10 h-10 object-cover rounded-lg border bg-white" />
                        </TableCell>
                        <TableCell className="font-bold text-xs max-w-xs truncate">{prod.name}</TableCell>
                        <TableCell className="text-xs font-semibold">{prod.category}</TableCell>
                        <TableCell className="text-xs font-semibold text-blue-600 dark:text-blue-400">{prod.brand || 'N/A'}</TableCell>
                        <TableCell className="font-extrabold text-xs">${prod.price}</TableCell>
                        <TableCell className="text-xs">
                          <span className={`font-bold ${prod.stock <= 4 ? 'text-red-500' : 'text-gray-800 dark:text-gray-200'}`}>
                            {prod.stock}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs">
                          {prod.discountPercent > 0 ? (
                            <span className="bg-red-500 text-white font-extrabold text-[10px] px-2 py-0.5 rounded">
                              -{prod.discountPercent}%
                            </span>
                          ) : (
                            <span className="text-gray-400">None</span>
                          )}
                        </TableCell>
                        <TableCell className="text-right space-x-1.5">
                          <Link 
                            href={`/admin/products/${prod.id}/edit`}
                            className="p-2 bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 rounded-xl transition cursor-pointer inline-block"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </Link>
                          <button onClick={() => handleDeleteProduct(prod.id)} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition cursor-pointer">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* TAB 2: PROMO BANNERS */}
          {adminTab === 'banners' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center pb-4 border-b dark:border-zinc-800">
                <span className="font-extrabold text-sm uppercase tracking-wider">Promo Banners ({banners.length})</span>
                <Button 
                  onClick={() => {
                    resetBannerForm();
                    setBannerModalOpen(true);
                  }}
                  className="bg-gray-900 dark:bg-white text-white dark:text-black hover:bg-gray-800 rounded-xl text-xs font-bold px-4 py-2"
                >
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add Banner
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {banners.map((ban) => (
                  <div key={ban.id} className="border dark:border-zinc-800 rounded-3xl overflow-hidden relative group">
                    <img src={ban.imageUrl} alt={ban.title} className="w-full h-44 object-cover" />
                    <div className="absolute inset-0 bg-black/60 p-5 flex flex-col justify-between text-white text-left">
                      <div className="space-y-1">
                        <span className="text-[10px] font-black tracking-widest text-[#bffd30] uppercase">{ban.subtitle}</span>
                        <h4 className="font-extrabold text-base truncate">{ban.title}</h4>
                        <p className="text-[10px] text-gray-300 font-semibold">Routes to: {ban.linkUrl}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-3">
                        <span className="text-[10px] text-gray-400 font-bold">Display Index: #{ban.orderIndex}</span>
                        <button onClick={() => handleDeleteBanner(ban.id)} className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-xl transition cursor-pointer">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: REAL ORDER MANAGEMENT */}
          {adminTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b dark:border-zinc-800">
                <span className="font-extrabold text-sm uppercase tracking-wider">Sales Orders ({orders.length})</span>
                
                {/* Search / Filters inputs */}
                <div className="flex flex-col sm:flex-row gap-3">
                  {/* Search Input */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search Order ID, Name, Email..."
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      className="bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl py-2 pl-3 pr-8 text-xs font-semibold focus:outline-none focus:border-gray-400 text-gray-800 dark:text-gray-200 w-full sm:w-60"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-3" />
                  </div>

                  {/* Status Filter */}
                  <div className="relative">
                    <select
                      value={orderStatusFilter}
                      onChange={(e) => setOrderStatusFilter(e.target.value)}
                      className="bg-white dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2 text-xs font-bold text-gray-800 dark:text-gray-200 pr-8 focus:outline-none appearance-none cursor-pointer"
                    >
                      <option value="All">All Statuses</option>
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b dark:border-zinc-800">
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">ID</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Customer</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Date</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Total</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Method</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Payment</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Fulfillment</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 text-right whitespace-nowrap">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrders.map((ord) => (
                      <TableRow key={ord.id} className="border-b dark:border-zinc-800/50 hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                        <TableCell className="font-extrabold text-xs">#{ord.id}</TableCell>
                        <TableCell className="text-xs">
                          <div className="font-bold">{ord.fullName}</div>
                          <div className="text-[10px] text-gray-400">{ord.email}</div>
                        </TableCell>
                        <TableCell className="text-xs font-semibold">
                          {new Date(ord.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="font-extrabold text-xs">${parseFloat(ord.totalAmount).toFixed(2)}</TableCell>
                        <TableCell className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase">{ord.paymentMethod}</TableCell>
                        <TableCell className="text-xs">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                            ord.paymentStatus === 'paid' 
                              ? 'bg-green-100 text-green-700' 
                              : ord.paymentStatus === 'failed'
                                ? 'bg-red-100 text-red-600'
                                : 'bg-amber-100 text-amber-700'
                          }`}>
                            {ord.paymentStatus}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs">
                          <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded ${
                            ord.status === 'delivered' 
                              ? 'bg-green-100 text-green-700' 
                              : ord.status === 'cancelled'
                                ? 'bg-gray-100 text-gray-600'
                                : ord.status === 'shipped'
                                  ? 'bg-blue-100 text-blue-600'
                                  : 'bg-amber-100 text-amber-700'
                          }`}>
                            {ord.status}
                          </span>
                        </TableCell>
                        <TableCell className="text-right space-x-1.5">
                          <button 
                            onClick={() => {
                              router.push(`/admin/orders/${ord.id}`);
                            }} 
                            className="p-2 bg-gray-50 hover:bg-gray-100 dark:bg-zinc-800 text-gray-600 dark:text-zinc-300 rounded-xl transition cursor-pointer inline-flex items-center justify-center align-middle"
                            title="View Order Details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleDownloadAdminSlip(ord)} 
                            className="p-2 bg-blue-50 hover:bg-blue-105 dark:bg-zinc-800 text-blue-600 dark:text-blue-400 rounded-xl transition cursor-pointer inline-flex items-center justify-center align-middle"
                            title="Download PDF Invoice Slip"
                          >
                            <FileDown className="w-3.5 h-3.5" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* TAB 4: USER MANAGEMENT */}
          {adminTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b dark:border-zinc-800">
                <span className="font-extrabold text-sm uppercase tracking-wider">User Directory ({usersList.length})</span>
                
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  <div className="flex items-center gap-2">
                    <Button 
                      onClick={handleExportUsersCSV} 
                      variant="outline"
                      className="rounded-xl text-xs font-bold px-3 py-1.5 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer border-[#e5e8e1] dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-9"
                    >
                      Export CSV
                    </Button>
                    <Button 
                      onClick={handleExportUsersPDF} 
                      variant="outline"
                      className="rounded-xl text-xs font-bold px-3 py-1.5 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer border-[#e5e8e1] dark:border-zinc-800 text-gray-700 dark:text-zinc-300 h-9"
                    >
                      Export PDF
                    </Button>
                  </div>
                  {/* Search box */}
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search User Email..."
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      className="bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl py-2 pl-3 pr-8 text-xs font-semibold focus:outline-none focus:border-gray-400 text-gray-800 dark:text-gray-200 w-full sm:w-60"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-3" />
                  </div>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b dark:border-zinc-800">
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">User ID</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Email Address</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Joined Date</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Access Level Role</TableHead>
                      <TableHead className="font-bold text-xs uppercase text-gray-500 text-right whitespace-nowrap">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredUsers.map((usr) => (
                      <TableRow key={usr.id} className="border-b dark:border-zinc-800/50 hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                        <TableCell className="font-extrabold text-xs">#{usr.id}</TableCell>
                        <TableCell className="text-xs font-bold">{usr.email}</TableCell>
                        <TableCell className="text-xs font-semibold">
                          {new Date(usr.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-xs font-bold">
                          <select
                            value={usr.role}
                            onChange={(e) => handleUpdateUserRole(usr.id, e.target.value)}
                            className="bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-lg px-2.5 py-1 text-xs font-bold focus:outline-none cursor-pointer"
                          >
                            <option value="customer">Customer</option>
                            <option value="admin">Administrator</option>
                          </select>
                        </TableCell>
                        <TableCell className="text-right">
                          <button 
                            onClick={() => handleDeleteUser(usr.id)} 
                            className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition cursor-pointer"
                            title="Delete User Account"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {/* TAB 5: HOT PRODUCT */}
          {adminTab === 'hotProduct' && (
            <div className="space-y-8">
              {/* Form */}
              <form onSubmit={handleHotProductSubmit} className="space-y-4 bg-gray-50 dark:bg-zinc-950 p-6 rounded-2xl border dark:border-zinc-800">
                <h3 className="font-extrabold text-sm uppercase tracking-wider border-b dark:border-zinc-800 pb-3">Set Today's Hot Product</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Product ID *</label>
                    <select
                      value={hpProductId}
                      onChange={(e) => setHpProductId(e.target.value)}
                      required
                      className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer"
                    >
                      <option value="">Select a product...</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Tagline *</label>
                    <Input
                      placeholder="e.g. Deal of the Day!"
                      value={hpTagline}
                      onChange={(e) => setHpTagline(e.target.value)}
                      required
                      className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Expires At *</label>
                    <Input
                      type="datetime-local"
                      value={hpExpiresAt}
                      onChange={(e) => setHpExpiresAt(e.target.value)}
                      required
                      className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={hpLoading} className="bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-xs font-extrabold px-6">
                    {hpLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Flame className="w-3.5 h-3.5 mr-1.5" />Set Hot Product</>}
                  </Button>
                </div>
              </form>

              {/* Active Hot Products */}
              <div className="space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Active Hot Products ({hotProducts.length})</h3>
                {hotProducts.length === 0 ? (
                  <p className="text-xs text-gray-400 dark:text-gray-500 py-4">No hot products set. Add one above.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-b dark:border-zinc-800">
                          <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Product ID</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Tagline</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Expires</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-500 whitespace-nowrap">Active</TableHead>
                          <TableHead className="font-bold text-xs uppercase text-gray-500 text-right whitespace-nowrap">Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {hotProducts.map((hp) => (
                          <TableRow key={hp.id} className="border-b dark:border-zinc-800/50 hover:bg-gray-50/50 dark:hover:bg-zinc-800/20 transition-colors">
                            <TableCell className="font-bold text-xs">#{hp.productId}</TableCell>
                            <TableCell className="text-xs font-semibold">{hp.tagline}</TableCell>
                            <TableCell className="text-xs text-gray-500">{hp.expiresAt ? new Date(hp.expiresAt).toLocaleString() : 'No expiry'}</TableCell>
                            <TableCell>
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded ${hp.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                {hp.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </TableCell>
                            <TableCell className="text-right">
                              <button onClick={() => handleDeleteHotProduct(hp.id)} className="p-2 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl transition cursor-pointer">
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 6: SPECIAL EVENTS */}
          {adminTab === 'specialEvent' && (
            <div className="space-y-8">
              {/* Form */}
              <form onSubmit={handleSpecialEventSubmit} className="space-y-4 bg-gray-50 dark:bg-zinc-950 p-6 rounded-2xl border dark:border-zinc-800">
                <h3 className="font-extrabold text-sm uppercase tracking-wider border-b dark:border-zinc-800 pb-3">Create Special Event Sale</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Event Title *</label>
                    <Input placeholder="e.g. Mega Summer Sale" value={seTitle} onChange={(e) => setSeTitle(e.target.value)} required className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Event Subtitle *</label>
                    <Input placeholder="e.g. Exclusive Flash Event" value={seSubtitle} onChange={(e) => setSeSubtitle(e.target.value)} required className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Badge Label *</label>
                    <Input placeholder="e.g. 15% OFF COUPON" value={seBadge} onChange={(e) => setSeBadge(e.target.value)} required className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Description *</label>
                  <Textarea placeholder="Describe the event offer..." value={seDesc} onChange={(e) => setSeDesc(e.target.value)} required className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs min-h-[70px]" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Banner Image URL *</label>
                    <Input placeholder="https://..." value={seImageUrl} onChange={(e) => setSeImageUrl(e.target.value)} required className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Discount Code</label>
                    <Input placeholder="e.g. SAVE20" value={seCode} onChange={(e) => setSeCode(e.target.value)} className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Redirect URL *</label>
                    <Input placeholder="/shop" value={seRedirectUrl} onChange={(e) => setSeRedirectUrl(e.target.value)} required className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Starts At</label>
                    <Input type="datetime-local" value={seStartsAt} onChange={(e) => setSeStartsAt(e.target.value)} className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-400">Ends At</label>
                    <Input type="datetime-local" value={seEndsAt} onChange={(e) => setSeEndsAt(e.target.value)} className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs" />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button type="submit" disabled={seLoading} className="bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-extrabold px-6">
                    {seLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Zap className="w-3.5 h-3.5 mr-1.5" />Create Event</>}
                  </Button>
                </div>
              </form>

              {/* Events List */}
              <div className="space-y-3">
                <h3 className="font-extrabold text-sm uppercase tracking-wider">Special Events ({specialEvents.length})</h3>
                {specialEvents.length === 0 ? (
                  <p className="text-xs text-gray-400 dark:text-gray-500 py-4">No events created yet. Add one above.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {specialEvents.map((ev) => (
                      <div key={ev.id} className="border dark:border-zinc-800 rounded-2xl overflow-hidden relative group">
                        {ev.imageUrl && <img src={ev.imageUrl} alt={ev.title} className="w-full h-32 object-cover" />}
                        <div className="p-4 space-y-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">{ev.title}</h4>
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded ${ev.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{ev.isActive ? 'Active' : 'Off'}</span>
                          </div>
                          {ev.subtitle && <p className="text-xs font-bold text-gray-600 dark:text-zinc-400">{ev.subtitle}</p>}
                          {ev.badgeText && <span className="inline-block text-[9px] font-black bg-purple-100 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 px-2 py-0.5 rounded uppercase">{ev.badgeText}</span>}
                          <p className="text-[11px] text-gray-500 dark:text-gray-400">{ev.description}</p>
                          {ev.discountCode && <p className="text-xs font-bold text-orange-600">Code: {ev.discountCode}</p>}
                          <div className="flex items-center justify-between pt-2 border-t dark:border-zinc-800">
                            <span className="text-[10px] text-gray-400">{ev.endsAt ? `Ends: ${new Date(ev.endsAt).toLocaleString()}` : 'No end date'}</span>
                            <button onClick={() => handleDeleteSpecialEvent(ev.id)} className="p-1.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-lg transition cursor-pointer">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 7: SETTINGS */}
          {adminTab === 'settings' && (
            <div className="space-y-6">
              <div className="border-b dark:border-zinc-800 pb-4">
                <span className="font-extrabold text-sm uppercase tracking-wider text-gray-950 dark:text-white">Store Settings & Preferences</span>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 font-semibold">Configure global store preferences, payment integrations, and system defaults.</p>
              </div>

              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-3xl transition-colors duration-300">
                  <div className="space-y-1">
                    <h3 className="font-black text-sm text-gray-900 dark:text-white">Enable Cash on Delivery (COD)</h3>
                    <p className="text-xs text-[#6b7280] dark:text-[#a1a1aa] font-semibold leading-relaxed">
                      Toggle Cash on Delivery checkout availability globally. If disabled, all checkouts will require card/online payments.
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-3 font-semibold">
                    {settingsLoading && <Loader2 className="w-4 h-4 animate-spin text-blue-600 dark:text-blue-400" />}
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={globalCod}
                        disabled={settingsLoading}
                        onChange={(e) => handleToggleGlobalCod(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer dark:bg-zinc-800 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-zinc-600 peer-checked:bg-blue-600"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

      {/* B. PROMO BANNER DIALOG FORM MODAL */}
      <Dialog open={bannerModalOpen} onOpenChange={setBannerModalOpen}>
        <DialogContent className="max-w-md bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl transition-colors duration-300">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-gray-950 dark:text-white">Add Hero Promo Banner</DialogTitle>
            <DialogDescription className="text-xs text-gray-500 dark:text-gray-400">
              Inject custom banners inside sliding homepage showcases.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleBannerSubmit} className="space-y-4 text-left">
            {bError && (
              <div className="bg-red-50 text-red-600 text-xs font-semibold p-3 rounded-xl border border-red-100 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{bError}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300">Banner Title *</label>
              <Input
                placeholder="iPhone 16 Pro Max Deals"
                value={bTitle}
                onChange={(e) => setBTitle(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300">Banner Subtitle *</label>
              <Input
                placeholder="Experience extraordinary visuals"
                value={bSubtitle}
                onChange={(e) => setBSubtitle(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300">Background Image URL *</label>
                <div className="relative cursor-pointer">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleBannerImageUpload}
                    className="absolute inset-0 opacity-0 cursor-pointer w-20"
                  />
                  <span className="text-[9px] font-black text-blue-600 hover:underline flex items-center gap-0.5">
                    {bannerUploading ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Upload className="w-2.5 h-2.5" />}
                    Upload File
                  </span>
                </div>
              </div>
              <Input
                placeholder="https://image-banner.jpg"
                value={bImageUrl}
                onChange={(e) => setBImageUrl(e.target.value)}
                required
                className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
              />

              {bannerUploading && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between text-[9px] font-bold text-gray-500 dark:text-zinc-400">
                    <span>Uploading banner...</span>
                    <span>{bannerUploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-zinc-800 h-1 rounded-full overflow-hidden">
                    <div 
                      className="bg-blue-600 h-1 rounded-full transition-all duration-150"
                      style={{ width: `${bannerUploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300">Link directly to a Product (Optional)</label>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    setBLinkUrl(`/products/${e.target.value}`);
                  }
                }}
                className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer h-10"
              >
                <option value="">Choose a product...</option>
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} (#{p.id})</option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300">Redirect Route URL *</label>
                <Input
                  placeholder="/products/4"
                  value={bLinkUrl}
                  onChange={(e) => setBLinkUrl(e.target.value)}
                  required
                  className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black uppercase text-gray-500 dark:text-gray-300">Order Priority Index *</label>
                <Input
                  type="number"
                  value={bOrderIndex}
                  onChange={(e) => setBOrderIndex(e.target.value)}
                  required
                  className="rounded-xl border-gray-200 dark:border-zinc-800 text-xs"
                />
              </div>
            </div>

            <div className="pt-2 flex justify-end space-x-2 border-t dark:border-zinc-800">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setBannerModalOpen(false)}
                className="rounded-xl px-5 text-xs border-gray-200"
              >
                Close
              </Button>
              <Button 
                type="submit" 
                disabled={bLoading}
                className="rounded-xl px-6 text-xs font-extrabold bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-black"
              >
                {bLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Save Banner'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* C. REAL ORDER DETAIL MODAL DIALOG */}
      <Dialog open={orderModalOpen} onOpenChange={setOrderModalOpen}>
        <DialogContent className="max-w-lg bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl transition-colors duration-300 max-h-[90vh] overflow-y-auto">
          {viewOrder && (
            <div className="space-y-6 text-left">
              
              <DialogHeader className="border-b dark:border-zinc-800 pb-3 flex flex-row justify-between items-start">
                <div>
                  <DialogTitle className="text-lg font-black text-gray-900 dark:text-white">Order Receipt: #{viewOrder.id}</DialogTitle>
                  <DialogDescription className="text-[10px] text-gray-500 dark:text-gray-400 font-semibold mt-0.5">
                    Fulfillment and payment processing console
                  </DialogDescription>
                </div>
                <span className="text-[10px] font-black uppercase bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-lg">
                  {viewOrder.paymentMethod}
                </span>
              </DialogHeader>

              {/* Status Toggles Panel */}
              <div className="bg-gray-50 dark:bg-zinc-950 p-4 rounded-2xl border dark:border-zinc-800 grid grid-cols-2 gap-4 text-xs font-semibold">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-gray-400 block">Fulfillment state</label>
                  <Select 
                    value={viewOrder.status} 
                    onValueChange={(val) => handleUpdateOrderStatus(viewOrder.id, val)}
                  >
                    <SelectTrigger className="bg-white dark:bg-zinc-900 border text-xs h-9 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-zinc-950 text-xs">
                      {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(st => (
                        <SelectItem key={st} value={st} className="text-xs uppercase font-bold py-2 cursor-pointer">{st}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-black uppercase text-gray-400 block">Payment state</label>
                  <Select 
                    value={viewOrder.paymentStatus} 
                    onValueChange={(val) => handleUpdateOrderPaymentStatus(viewOrder.id, val)}
                  >
                    <SelectTrigger className="bg-white dark:bg-zinc-900 border text-xs h-9 rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-white dark:bg-zinc-950 text-xs">
                      {['pending', 'paid', 'failed'].map(st => (
                        <SelectItem key={st} value={st} className="text-xs uppercase font-bold py-2 cursor-pointer">{st}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Shipping Metadata */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-gray-500 dark:text-gray-400 border-b dark:border-zinc-800 pb-4">
                <div className="space-y-1">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 block">Recipient Billing</span>
                  <p className="text-gray-900 dark:text-white font-extrabold">{viewOrder.fullName}</p>
                  <p>{viewOrder.email}</p>
                  <p>Ph: {viewOrder.phone}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[9px] uppercase tracking-wider text-gray-400 block">Shipping Location</span>
                  <p className="text-gray-900 dark:text-white font-extrabold">{viewOrder.fullName}</p>
                  <p>{viewOrder.shippingAddress}</p>
                  <p>{viewOrder.city}, {viewOrder.postalCode}</p>
                </div>
              </div>

              {/* Line items list */}
              <div className="space-y-2">
                <span className="text-[10px] font-black uppercase text-gray-400 tracking-wider block">Items Purchased</span>
                <div className="divide-y divide-gray-100 dark:divide-zinc-800 max-h-40 overflow-y-auto">
                  {viewOrder.items.map((it) => (
                    <div key={it.id} className="py-2.5 flex items-center justify-between text-xs font-semibold">
                      <div className="flex items-center space-x-2.5">
                        {it.image && (
                          <img src={it.image} alt={it.productName} className="w-9 h-9 object-cover rounded-lg border bg-white" />
                        )}
                        <div>
                          <h5 className="font-extrabold text-gray-950 dark:text-white">{it.productName}</h5>
                          <p className="text-[10px] text-gray-400">Qty: {it.quantity} x ${parseFloat(it.price).toFixed(2)}</p>
                        </div>
                      </div>
                      <span className="font-black text-gray-950 dark:text-white">${(parseFloat(it.price) * it.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Total calculations */}
              <div className="flex justify-between items-center pt-4 border-t dark:border-zinc-800 text-xs font-bold text-gray-500">
                <div className="text-[10px] text-gray-400 font-bold">
                  Ordered: {new Date(viewOrder.createdAt).toLocaleString()}
                </div>
                <div className="flex items-baseline space-x-1.5 text-gray-950 dark:text-white">
                  <span>Grand Total:</span>
                  <span className="text-base font-black">${parseFloat(viewOrder.totalAmount).toFixed(2)}</span>
                </div>
              </div>

              {viewOrder.orderNotes && (
                <div className="bg-gray-50 dark:bg-zinc-950 border dark:border-zinc-800 rounded-xl p-3.5 text-xs">
                  <span className="text-[9px] font-black uppercase text-gray-400 block">Notes</span>
                  <p className="text-gray-700 dark:text-gray-300 font-semibold mt-0.5">{viewOrder.orderNotes}</p>
                </div>
              )}

              {/* PDF button shortcut */}
              <div className="pt-2 border-t dark:border-zinc-800 flex justify-end gap-2.5">
                <Button 
                  onClick={() => handleDownloadAdminSlip(viewOrder)}
                  className="rounded-xl px-5 text-xs font-black bg-blue-600 hover:bg-blue-500 text-white shadow-sm flex items-center gap-1.5 cursor-pointer border-transparent"
                >
                  <FileDown className="w-3.5 h-3.5" />
                  Download Packing Slip (PDF)
                </Button>
                <Button 
                  onClick={() => setOrderModalOpen(false)}
                  className="rounded-xl px-5 text-xs font-bold border border-gray-200 dark:border-zinc-800 bg-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 cursor-pointer text-gray-700 dark:text-zinc-300"
                  variant="outline"
                >
                  Close
                </Button>
              </div>

            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
