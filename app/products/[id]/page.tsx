'use client';

import React, { useEffect, useState, use } from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';
import { useApp } from '@/app/context/AppContext';
import { Star, MessageSquare, ArrowLeft, Loader2, ShoppingCart, Check, Minus, Plus, Calendar, Send, Zap, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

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

interface Review {
  author: string;
  rating: number;
  date: string;
  content: string;
}

export default function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { addToCart, theme } = useApp();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedStorage, setSelectedStorage] = useState('256 GB');
  const [quantity, setQuantity] = useState(1);

  // Tab State: overview, specs, reviews, shipping
  const [activeTab, setActiveTab] = useState<'overview' | 'specs' | 'reviews' | 'shipping'>('overview');

  // Customer Reviews State
  const [reviewsList, setReviewsList] = useState<Review[]>([]);
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewContent, setNewReviewContent] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  // Hover Magnifier Zoom state
  const [zoomStyle, setZoomStyle] = useState({ display: 'none', backgroundPosition: '0% 0%' });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      display: 'block',
      backgroundPosition: `${x}% ${y}%`
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({ display: 'none', backgroundPosition: '0% 0%' });
  };

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        
        if (data.product) {
          const prod = data.product;
          setProduct(prod);
          setActiveImage(prod.images[0]);
          setSelectedColor(prod.colors[0] || '');
          
          // Seed initial mock reviews
          setReviewsList([
            { author: 'Kofi A.', rating: 5, date: 'May 12, 2026', content: `Absolutely outstanding build quality. The battery life on the ${prod.name} exceeds expectations, and noise canceling is extremely high-grade!` },
            { author: 'Sarah M.', rating: 4, date: 'June 01, 2026', content: 'Very comfortable to wear for hours. Sound quality is rich and detailed, though I wish they included a hard-shell protective travel pouch.' },
            { author: 'Jared T.', rating: 5, date: 'June 10, 2026', content: 'Incredible speed and premium build. This gadget is a total game changer for my work setup. Highly recommended!' }
          ]);

          // Load related products
          const listRes = await fetch(`/api/products?category=${prod.category}`);
          const listData = await listRes.json();
          if (listData.products) {
            setRelatedProducts(listData.products.filter((p: Product) => p.id !== prod.id));
          }
        }
      } catch (err) {
        console.error('Failed to load product details:', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) {
      loadData();
    }
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col transition-colors duration-300">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
          <p className="text-gray-500 dark:text-gray-400 font-semibold">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col transition-colors duration-300">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
          <h2 className="text-xl font-bold text-gray-800 dark:text-white">Product Not Found</h2>
          <p className="text-gray-500 dark:text-gray-400">The product you are looking for does not exist or has been removed.</p>
          <Link href="/" className="bg-gray-900 dark:bg-white text-white dark:text-black px-6 py-2.5 rounded-full font-semibold">
            Return to Home
          </Link>
        </div>
      </div>
    );
  }

  const encodedMsg = encodeURIComponent(
    `Hi! I'm interested in buying the *${product.name}* (ID: ${product.id}). Is it currently available?`
  );
  const whatsappUrl = `https://wa.me/8801304236026?text=${encodedMsg}`;

  const getTechnicalSpecs = () => {
    if (product.category === 'Mobile') {
      return [
        { name: 'Display Matrix', value: '6.9" Super Retina XDR AMOLED, 120Hz LTPO Refresh' },
        { name: 'Processor', value: 'Qualcomm Snapdragon 8 Gen 3 / Apple A18 Pro (3nm)' },
        { name: 'Storage capacity', value: `${selectedStorage} NVMe flash storage` },
        { name: 'Battery capacity', value: '4,685 mAh Li-Ion, fast wireless support' },
        { name: 'Build Materials', value: 'Grade-5 Aerospace Titanium framework, Ceramic Shield glass' },
        { name: 'Water Resistance', value: 'IP68 Certified (submersion up to 6 meters for 30 minutes)' },
        { name: 'Worldwide Warranty', value: '24-Month Official Brand Warranty' }
      ];
    }
    if (product.category === 'Headphones' || product.category === 'Audio') {
      return [
        { name: 'Transducer Type', value: '40mm custom dynamic drivers with neodymium magnets' },
        { name: 'Active Noise Cancellation', value: 'Adaptive Hybrid ANC (Up to 45dB Ambient reduction)' },
        { name: 'Connectivity', value: 'Bluetooth 5.4 Low Energy, AAC, aptX Adaptive, 3.5mm Aux' },
        { name: 'Battery capacity', value: '800 mAh, up to 45 hours playback' },
        { name: 'Charging Protocol', value: 'USB-C fast charge (10 mins provides 5 hours playback)' },
        { name: 'Control Interface', value: 'Capacitive side touch controls and dial' },
        { name: 'Warranty coverage', value: '24-Month Brand Insurance' }
      ];
    }
    return [
      { name: 'Product Class', value: 'Premium Consumer Grade A-Spec' },
      { name: 'Connectivity protocols', value: 'Bluetooth 5.3 Low Energy, Auto-sync pairing' },
      { name: 'Power Source', value: 'Rechargeable Lithium-Ion battery with fast charge support' },
      { name: 'Material composition', value: 'Aero-grade aluminum structure, premium textured polymer' },
      { name: 'Water protection', value: 'IPX4 Splash and sweat-proof certified' },
      { name: 'Warranty duration', value: '24-Month Brand Insurance' }
    ];
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewAuthor.trim() || !newReviewContent.trim()) return;

    const newReview: Review = {
      author: newReviewAuthor.trim(),
      rating: newReviewRating,
      date: new Date().toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' }),
      content: newReviewContent.trim()
    };

    setReviewsList([newReview, ...reviewsList]);
    setNewReviewAuthor('');
    setNewReviewContent('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 5000);
  };

  const totalReviews = reviewsList.length;
  const countStars = (stars: number) => reviewsList.filter(r => r.rating === stars).length;
  const starPercentages = [5, 4, 3, 2, 1].map(stars => ({
    stars,
    percentage: totalReviews > 0 ? Math.round((countStars(stars) / totalReviews) * 100) : 0,
    count: countStars(stars)
  }));

  const averageRating = totalReviews > 0 
    ? (reviewsList.reduce((acc, r) => acc + r.rating, 0) / totalReviews).toFixed(1)
    : product.rating;

  const hasDiscount = product.discountPercent > 0;

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      <Header />
      <CartSheet />

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8 space-y-12">
        
        {/* Back Link */}
        <div className="flex">
          <Link href="/shop" className="inline-flex items-center space-x-2 text-xs text-gray-500 hover:text-gray-900 dark:hover:text-white font-bold transition">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Store Catalog</span>
          </Link>
        </div>

        {/* Product Details Header Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-10 border border-[#e5e8e1]/60 dark:border-zinc-800 shadow-sm text-left transition-colors duration-300">
          
          {/* 1. Left Image Gallery */}
          <div className="lg:col-span-7 flex flex-col space-y-4">
            {/* Active Image Frame with Hover Zoom Magnifier */}
            <div 
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="bg-gray-50 dark:bg-zinc-950/20 rounded-2xl relative flex items-center justify-center h-[340px] sm:h-[480px] border border-gray-200 dark:border-zinc-800 overflow-hidden group cursor-zoom-in"
            >
              <img
                src={activeImage}
                alt={product.name}
                className="w-full h-full object-cover transition duration-300 group-hover:opacity-0"
              />

              {/* Magnified Panel */}
              <div 
                className="absolute inset-0 bg-no-repeat pointer-events-none transition-opacity duration-300 opacity-0 group-hover:opacity-100"
                style={{
                  backgroundImage: `url(${activeImage})`,
                  backgroundSize: '200%',
                  ...zoomStyle
                }}
              />

              {/* Stock Status Badge */}
              <div className="absolute top-4 left-4 z-10 flex flex-col space-y-1.5">
                {hasDiscount && (
                  <span className="bg-red-500 text-white font-black text-[10px] px-3.5 py-1 rounded-md shadow">
                    -{product.discountPercent}% OFF
                  </span>
                )}
                {product.badge && (
                  <span className="bg-gray-900 dark:bg-zinc-100 text-[#bffd30] dark:text-zinc-950 font-black text-[9px] uppercase tracking-wider px-3.5 py-0.5 rounded-md shadow">
                    {product.badge}
                  </span>
                )}
                <span className={`font-bold text-[10px] px-3.5 py-1 rounded-full border shadow-sm ${
                  product.stock === 0 
                    ? 'bg-red-100 dark:bg-red-950/20 text-red-600 border-red-200' 
                    : product.stock <= 4 
                      ? 'bg-orange-100 dark:bg-orange-950/20 text-orange-600 border-orange-200 animate-pulse'
                      : 'bg-green-100 dark:bg-green-950/20 text-green-600 border-green-200'
                }`}>
                  {product.stock === 0 ? 'Out of Stock' : product.stock <= 4 ? `Only ${product.stock} left` : 'In Stock'}
                </span>
              </div>
            </div>

            {/* Thumbnail Selection */}
            {product.images.length > 1 && (
              <div className="flex items-center space-x-3.5 overflow-x-auto py-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(img)}
                    className={`w-20 h-20 rounded-xl bg-gray-50 dark:bg-zinc-950/20 border p-2 flex items-center justify-center shrink-0 transition cursor-pointer ${
                      activeImage === img
                        ? 'border-gray-900 dark:border-white ring-2 ring-gray-900/10 dark:ring-white/10'
                        : 'border-gray-200 dark:border-zinc-800 hover:border-gray-400'
                    }`}
                  >
                    <img src={img} alt="thumbnail" className="max-h-full max-w-full object-cover rounded-lg" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 2. Right Quick Configuration */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            
            {/* Title Block */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-black text-gray-500 uppercase tracking-widest">
                <span>{product.brand || product.category}</span>
                
                {/* Rating summary */}
                <div className="flex items-center space-x-1 text-yellow-500">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span className="text-gray-900 dark:text-white font-black">{averageRating}</span>
                  <span className="text-gray-400">({totalReviews})</span>
                </div>
              </div>

              <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                {product.name}
              </h1>

              {/* Price Details */}
              <div className="flex items-baseline space-x-3 pt-1">
                <span className="text-3xl font-black text-gray-900 dark:text-white">${product.price}</span>
                {hasDiscount && product.compareAtPrice && (
                  <span className="text-sm font-semibold text-gray-400 line-through">${product.compareAtPrice}</span>
                )}
              </div>
            </div>

            {/* Configuration options */}
            <div className="space-y-4 border-t border-gray-100 dark:border-zinc-800 pt-4">
              {/* Color selections */}
              {product.colors.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Select Color</span>
                  <div className="flex items-center space-x-3">
                    {product.colors.map((color, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedColor(color)}
                        className={`w-9 h-9 rounded-full border-2 block cursor-pointer transition relative ${
                          selectedColor === color
                            ? 'border-gray-900 dark:border-white scale-105 shadow-md ring-2 ring-gray-300 dark:ring-zinc-700'
                            : 'border-white dark:border-zinc-900 hover:border-gray-200'
                        }`}
                        style={{ backgroundColor: color }}
                      >
                        {selectedColor === color && (
                          <span className="absolute inset-0 flex items-center justify-center text-white mix-blend-difference">
                            <Check className="w-4 h-4" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Storage Sizes for Mobile devices */}
              {product.category === 'Mobile' && (
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Storage Capacity</span>
                  <div className="flex items-center space-x-3">
                    {['256 GB', '512 GB', '1 TB'].map((size) => (
                      <button
                        key={size}
                        onClick={() => setSelectedStorage(size)}
                        className={`rounded-full px-5 py-2 text-xs font-bold border transition cursor-pointer ${
                          selectedStorage === size
                            ? 'bg-gray-900 dark:bg-white text-white dark:text-black border-gray-900 dark:border-white shadow-sm'
                            : 'bg-white dark:bg-zinc-950 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-zinc-800 hover:bg-gray-50'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Purchasing quantity and sticky action buttons */}
            <div className="border-t border-gray-100 dark:border-zinc-800 pt-6 space-y-4">
              {/* Quantity selector */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Quantity</span>
                <div className="flex items-center bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-full px-2 py-1 shadow-sm">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="p-1.5 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-white dark:hover:bg-zinc-900 rounded-full transition cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-sm font-semibold px-4 w-10 text-center select-none text-gray-800 dark:text-gray-200">
                    {quantity}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="p-1.5 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white hover:bg-white dark:hover:bg-zinc-900 rounded-full transition cursor-pointer"
                    disabled={quantity >= product.stock}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Checkout buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => addToCart(product, quantity, selectedColor)}
                  disabled={product.stock === 0}
                  className="flex-1 bg-gray-900 hover:bg-blue-600 dark:bg-white dark:hover:bg-blue-600 text-white dark:text-black dark:hover:text-white rounded-2xl py-4 font-bold flex items-center justify-center space-x-2 transition shadow disabled:bg-gray-300 cursor-pointer"
                >
                  <ShoppingCart className="w-4 h-4" />
                  <span>Add To Cart</span>
                </button>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl py-4 font-bold flex items-center justify-center space-x-2 transition shadow-md cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 fill-white text-emerald-600" />
                  <span>Order on WhatsApp</span>
                </a>
              </div>
            </div>

          </div>
        </div>

        {/* Tabbed Content Section */}
        <div className="bg-white dark:bg-zinc-900 rounded-3xl p-6 sm:p-10 border border-[#e5e8e1]/60 dark:border-zinc-800 shadow-sm text-left space-y-8 transition-colors duration-300">
          
          {/* Tab Navigation */}
          <div className="flex space-x-6 border-b border-gray-200 dark:border-zinc-800 pb-3 overflow-x-auto scrollbar-none">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'specs', label: 'Specifications' },
              { id: 'reviews', label: 'Customer Reviews' },
              { id: 'shipping', label: 'Shipping & Returns' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`text-xs sm:text-sm font-bold uppercase tracking-wider pb-2 border-b-2 transition cursor-pointer select-none whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-gray-900 dark:border-white text-gray-950 dark:text-white'
                    : 'border-transparent text-gray-400 hover:text-gray-600 dark:hover:text-gray-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Display */}
          <div className="min-h-[220px]">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Product Marketing Overview</h3>
                  <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">
                    {product.description}
                  </p>
                </div>
                
                {/* Highlights grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-4">
                  <div className="bg-gray-50/50 dark:bg-zinc-950/20 border dark:border-zinc-800 rounded-2xl p-4 flex items-start space-x-3 text-left">
                    <div className="bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400 p-2 rounded-xl border dark:border-zinc-800 shrink-0">
                      <Zap className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-gray-950 dark:text-white">Peak Performance</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Optimized hardware components for lag-free execution speed.</p>
                    </div>
                  </div>

                  <div className="bg-gray-50/50 dark:bg-zinc-950/20 border dark:border-zinc-800 rounded-2xl p-4 flex items-start space-x-3 text-left">
                    <div className="bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 p-2 rounded-xl border dark:border-zinc-800 shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-gray-950 dark:text-white">Genuine Quality</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">100% authentic device with sealed factory serial numbers.</p>
                    </div>
                  </div>

                  <div className="bg-gray-50/50 dark:bg-zinc-950/20 border dark:border-zinc-800 rounded-2xl p-4 flex items-start space-x-3 text-left">
                    <div className="bg-orange-50 dark:bg-orange-950/30 text-orange-600 dark:text-orange-400 p-2 rounded-xl border dark:border-zinc-800 shrink-0">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-gray-950 dark:text-white">Extended Warranty</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Automatic 2-Year official warranty coverage setup.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'specs' && (
              <div className="space-y-4">
                <h3 className="text-lg font-black text-gray-900 dark:text-white">Technical Specifications</h3>
                <div className="border border-gray-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-inner bg-gray-50/20 dark:bg-zinc-950/20 max-w-2xl">
                  <table className="w-full text-xs text-left">
                    <tbody>
                      {getTechnicalSpecs().map((spec, idx) => (
                        <tr key={idx} className="border-b last:border-0 border-gray-200 dark:border-zinc-800 hover:bg-gray-50/30 dark:hover:bg-zinc-800/20 transition-colors">
                          <td className="px-5 py-3.5 font-bold text-gray-400 uppercase tracking-wide w-1/3 border-r border-gray-200 dark:border-zinc-800">{spec.name}</td>
                          <td className="px-5 py-3.5 font-bold text-gray-900 dark:text-white">{spec.value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Rating summary */}
                <div className="lg:col-span-4 space-y-4 bg-gray-50/30 dark:bg-zinc-950/20 border dark:border-zinc-800 rounded-2xl p-6 h-fit">
                  <div className="text-center space-y-1">
                    <h3 className="text-4xl font-black text-gray-950 dark:text-white">{averageRating}</h3>
                    <div className="flex justify-center text-yellow-500 pb-1">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Based on {totalReviews} reviews</p>
                  </div>

                  <div className="space-y-2 pt-2">
                    {starPercentages.map((item) => (
                      <div key={item.stars} className="flex items-center space-x-2 text-xs font-semibold text-gray-500">
                        <span className="w-3 text-right">{item.stars}</span>
                        <Star className="w-3.5 h-3.5 fill-current text-yellow-500" />
                        <div className="flex-1 h-2 bg-gray-200 dark:bg-zinc-950 rounded-full overflow-hidden">
                          <div className="h-full bg-yellow-500" style={{ width: `${item.percentage}%` }}></div>
                        </div>
                        <span className="w-8 text-right font-bold text-gray-400">{item.percentage}%</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Feed & Submission */}
                <div className="lg:col-span-8 space-y-8">
                  <form onSubmit={handleReviewSubmit} className="bg-gray-50/50 dark:bg-zinc-950/20 border dark:border-zinc-800 rounded-2xl p-6 space-y-4">
                    <h4 className="font-extrabold text-sm text-gray-950 dark:text-white uppercase tracking-wide border-b dark:border-zinc-800 pb-2">Write a Customer Review</h4>
                    
                    {reviewSubmitted && (
                      <div className="bg-green-50 dark:bg-green-950/20 text-green-700 dark:text-green-400 text-xs font-bold px-4 py-2.5 rounded-xl border border-green-100 dark:border-green-900/50 flex items-center space-x-1.5 animate-pulse">
                        <Check className="w-4 h-4" />
                        <span>Review posted successfully! Thank you for sharing your feedback.</span>
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Your Full Name</label>
                        <input
                          type="text"
                          placeholder="e.g. John Doe"
                          value={newReviewAuthor}
                          onChange={(e) => setNewReviewAuthor(e.target.value)}
                          className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-gray-400"
                          required
                        />
                      </div>
                      
                      <div className="space-y-1.5">
                        <label className="text-[10px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Star Rating</label>
                        <select
                          value={newReviewRating}
                          onChange={(e) => setNewReviewRating(parseInt(e.target.value))}
                          className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-gray-400 cursor-pointer"
                        >
                          <option value="5">5 Stars (Excellent)</option>
                          <option value="4">4 Stars (Good)</option>
                          <option value="3">3 Stars (Average)</option>
                          <option value="2">2 Stars (Poor)</option>
                          <option value="1">1 Star (Terrible)</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Review Comments</label>
                      <textarea
                        placeholder="Write your review comments here..."
                        value={newReviewContent}
                        onChange={(e) => setNewReviewContent(e.target.value)}
                        className="w-full min-h-[80px] bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl px-3.5 py-2 text-xs font-semibold text-gray-800 dark:text-gray-200 focus:outline-none focus:border-gray-400"
                        required
                      />
                    </div>

                    <button 
                      type="submit" 
                      className="bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-200 text-white dark:text-black rounded-xl px-5 py-2.5 font-bold text-xs flex items-center space-x-1.5 cursor-pointer transition shadow"
                    >
                      <span>Submit Review</span>
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>

                  {/* Reviews Feed */}
                  <div className="space-y-4">
                    <h4 className="font-extrabold text-sm text-gray-950 dark:text-white uppercase tracking-wide">Review Feed ({totalReviews})</h4>
                    <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2">
                      {reviewsList.map((review, idx) => (
                        <div key={idx} className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-2xl p-4.5 space-y-2 shadow-sm text-xs font-semibold">
                          <div className="flex justify-between items-center">
                            <div className="space-y-0.5">
                              <div className="font-extrabold text-gray-950 dark:text-white">{review.author}</div>
                              <div className="text-[10px] text-gray-400">{review.date}</div>
                            </div>
                            
                            <div className="flex text-yellow-500">
                              {Array.from({ length: review.rating }).map((_, i) => (
                                <Star key={i} className="w-3.5 h-3.5 fill-current" />
                              ))}
                            </div>
                          </div>
                          <p className="text-gray-500 dark:text-gray-400 leading-relaxed font-semibold">{review.content}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="space-y-6 max-w-2xl text-xs sm:text-sm font-semibold text-gray-500 dark:text-gray-400 leading-relaxed">
                <div className="space-y-2">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Delivery Information</h3>
                  <p>We provide global express shipping to over 150 countries. Orders are packed securely in double-walled shockproof packaging matrices to guarantee perfect hardware protection.</p>
                  <ul className="list-disc list-inside space-y-1 pl-2 font-bold text-gray-700 dark:text-gray-300">
                    <li>Worldwide Express: 2 to 5 business days (Free over $150).</li>
                    <li>Standard Air Shipping: 7 to 10 business days.</li>
                    <li>Ships within 24 hours of payment authorization.</li>
                  </ul>
                </div>

                <div className="space-y-2 border-t dark:border-zinc-800 pt-4">
                  <h3 className="text-lg font-black text-gray-900 dark:text-white">Returns & Replacement Policy</h3>
                  <p>We stand behind our products. If you are not entirely satisfied, we support a 30-day hassle-free return window.</p>
                  <ul className="list-disc list-inside space-y-1 pl-2 font-bold text-gray-700 dark:text-gray-300">
                    <li>Items must be returned in original packaging.</li>
                    <li>Return shipping labels are generated automatically on request.</li>
                    <li>Refunds are processed back to the billing account within 5 business days.</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Related Products catalog row */}
        {relatedProducts.length > 0 && (
          <div className="space-y-6 pt-6 text-left border-t border-gray-200 dark:border-zinc-800">
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">Related Products</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
              {relatedProducts.slice(0, 4).map((p) => {
                const productHasDiscount = p.discountPercent > 0;
                return (
                  <div
                    key={p.id}
                    className="bg-white dark:bg-zinc-900 rounded-3xl p-4 border border-[#e5e8e1]/60 dark:border-zinc-800 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-lg transition duration-300 flex flex-col justify-between group relative"
                  >
                    {/* Badge */}
                    <div className="absolute top-4 left-4 z-10 flex flex-col space-y-1">
                      {productHasDiscount && (
                        <span className="text-[9px] font-black bg-red-500 text-white px-2 py-0.5 rounded shadow">
                          -{p.discountPercent}% OFF
                        </span>
                      )}
                    </div>

                    {/* Image Frame */}
                    <Link href={`/products/${p.id}`} className="block overflow-hidden rounded-2xl bg-gray-50/50 dark:bg-zinc-950/20 mb-4 relative flex items-center justify-center h-40">
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover transition duration-500 group-hover:scale-110" />
                    </Link>

                    <div className="space-y-1.5">
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">{p.brand || p.category}</span>
                      <Link href={`/products/${p.id}`}>
                        <h3 className="font-extrabold text-sm text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition truncate">{p.name}</h3>
                      </Link>

                      <div className="flex flex-col gap-2 pt-2 border-t border-gray-100 dark:border-zinc-800 mt-2">
                        <div className="flex items-baseline space-x-1.5">
                          <span className="font-black text-sm text-gray-950 dark:text-white">${p.price}</span>
                          {productHasDiscount && p.compareAtPrice && (
                            <span className="text-[10px] text-gray-400 line-through">${p.compareAtPrice}</span>
                          )}
                        </div>

                        <button
                          onClick={() => addToCart(p, 1, p.colors[0] || '#000')}
                          className="w-full py-2 bg-gray-900 hover:bg-blue-600 dark:bg-white dark:hover:bg-blue-600 text-white dark:text-zinc-950 dark:hover:text-white text-[11px] font-bold rounded-xl transition flex items-center justify-center space-x-1 cursor-pointer"
                        >
                          <ShoppingCart className="w-3.5 h-3.5" />
                          <span>Add to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-[#e5e8e1]/60 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-12 px-6 mt-12 text-center text-xs text-gray-400 transition-colors">
        <div className="max-w-[1440px] mx-auto w-full flex flex-col sm:flex-row justify-between items-center gap-4 font-bold">
          <span className="font-bold text-gray-900 dark:text-white text-sm tracking-tight flex items-center">
            <span className="bg-gray-900 dark:bg-white text-white dark:text-black w-6 h-6 rounded flex items-center justify-center font-extrabold mr-1.5">N</span>
            nitec.
          </span>
          <div className="flex space-x-6 text-gray-500 dark:text-gray-400">
            <Link href="/" className="hover:text-gray-900 dark:hover:text-white transition">Home</Link>
            <Link href="/shop" className="hover:text-gray-900 dark:hover:text-white transition">Shop</Link>
            <Link href="/services" className="hover:text-gray-900 dark:hover:text-white transition">Services</Link>
            <Link href="/about" className="hover:text-gray-900 dark:hover:text-white transition">About</Link>
            <Link href="/terms" className="hover:text-gray-900 dark:hover:text-white transition">Terms</Link>
          </div>
          <p>© 2026 Nitec. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
