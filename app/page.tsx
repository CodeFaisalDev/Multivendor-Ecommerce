'use client';

import React, { useEffect, useState } from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';
import { useApp } from '@/app/context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUpRight,
  Star,
  Heart,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles,
  ShieldCheck,
  Truck,
  PhoneCall,
  ChevronRight,
  Send,
  MessageSquare,
  Zap,
  HelpCircle,
  ShoppingBag,
  Award,
  Tag
} from 'lucide-react';
import Link from 'next/link';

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

interface HotProduct {
  id: number;
  productId: number;
  tagline: string;
  isActive: boolean;
  expiresAt: string | null;
  product?: Product;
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

function calculateTimeRemaining(targetDateStr: string | null) {
  if (!targetDateStr) return null;
  const target = new Date(targetDateStr).getTime();
  const now = new Date().getTime();
  const diff = target - now;

  if (diff <= 0) return { expired: true, days: 0, hours: 0, minutes: 0, seconds: 0 };

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  return { expired: false, days, hours, minutes, seconds };
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="bg-white dark:bg-zinc-900 border border-[#e5e8e1]/60 dark:border-zinc-800 rounded-2xl overflow-hidden transition-colors duration-200">
      <button
        onClick={() => setOpen(!open)}
        className="w-full px-6 py-4 flex items-center justify-between font-extrabold text-sm text-gray-900 dark:text-gray-100 hover:bg-gray-50/50 dark:hover:bg-zinc-800/50 cursor-pointer select-none text-left"
      >
        <span>{question}</span>
        <ChevronRight className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${open ? 'rotate-90' : ''}`} />
      </button>
      {open && (
        <div className="px-6 pb-4 pt-1 text-xs text-gray-500 dark:text-gray-400 leading-relaxed font-semibold text-left">
          {answer}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const { cartOpen, addToCart } = useApp();
  const [products, setProducts] = useState<Product[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [hotProductData, setHotProductData] = useState<HotProduct | null>(null);
  const [hotProductItem, setHotProductItem] = useState<Product | null>(null);
  const [specialEventData, setSpecialEventData] = useState<SpecialEvent | null>(null);
  const [hotProductCountdown, setHotProductCountdown] = useState<{ days: number; hours: number; minutes: number; seconds: number; expired: boolean } | null>(null);
  const [specialEventCountdown, setSpecialEventCountdown] = useState<{ days: number; hours: number; minutes: number; seconds: number; expired: boolean } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [revealCode, setRevealCode] = useState(false);
  const [loading, setLoading] = useState(true);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [discountScrollIdx, setDiscountScrollIdx] = useState(0);
  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Simulated countdown values
  const [timeLeft, setTimeLeft] = useState({ hours: 4, minutes: 34, seconds: 12 });

  useEffect(() => {
    async function fetchData() {
      try {
        const [prodRes, banRes, hotRes, eventRes] = await Promise.all([
          fetch('/api/products'),
          fetch('/api/banners'),
          fetch('/api/hot-product'),
          fetch('/api/special-events')
        ]);
        const prodData = await prodRes.json();
        const banData = await banRes.json();
        const hotData = await hotRes.json();
        const eventData = await eventRes.json();

        if (prodData.products) setProducts(prodData.products);
        if (banData.banners) setBanners(banData.banners);
        if (eventData.specialEvent) setSpecialEventData(eventData.specialEvent);
        if (hotData.hotProducts && hotData.hotProducts.length > 0) {
          const hp = hotData.hotProducts[0];
          setHotProductData(hp);
          // Find matching product from catalog
          if (prodData.products) {
            const match = prodData.products.find((p: Product) => p.id === hp.productId);
            if (match) setHotProductItem(match);
          }
        }
      } catch (err) {
        console.error('Error loading data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();

    // Countdown Timer logic
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 4, minutes: 0, seconds: 0 };
      });
    }, 1000);

    const timeUpdater = setInterval(() => {
      // Calculate Hot Product Time Left
      setHotProductData(currHotData => {
        if (currHotData && currHotData.expiresAt) {
          const res = calculateTimeRemaining(currHotData.expiresAt);
          setHotProductCountdown(res);
        }
        return currHotData;
      });

      // Calculate Special Event Time Left
      setSpecialEventData(currEventData => {
        if (currEventData && currEventData.endsAt) {
          const res = calculateTimeRemaining(currEventData.endsAt);
          setSpecialEventCountdown(res);
        }
        return currEventData;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      clearInterval(timeUpdater);
    };
  }, []);

  const nextBanner = () => {
    if (banners.length > 0) {
      setActiveBannerIdx((prev) => (prev + 1) % banners.length);
    }
  };

  const prevBanner = () => {
    if (banners.length > 0) {
      setActiveBannerIdx((prev) => (prev - 1 + banners.length) % banners.length);
    }
  };

  const featuredProducts = products.filter(p => p.isFeatured).slice(0, 8);
  const discountedProducts = products.filter(p => p.discountPercent > 0).slice(0, 6);

  const defaultBanners = [
    {
      title: 'Sequoia Inspiring Musico.',
      subtitle: 'Music is Classic',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products/1'
    },
    {
      title: 'iPhone 16 Pro Max',
      subtitle: 'Extraordinary Visual power',
      imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?q=80&w=1200&auto=format&fit=crop',
      linkUrl: '/products/4'
    }
  ];

  const currentBanner = banners.length > 0 ? banners[activeBannerIdx] : defaultBanners[activeBannerIdx % defaultBanners.length];

  const categories = [
    { name: 'Headphones', bg: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?q=80&w=400&auto=format&fit=crop', link: '/shop?category=Headphones' },
    { name: 'Earbuds', bg: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?q=80&w=400&auto=format&fit=crop', link: '/shop?category=Earbuds' },
    { name: 'Mobile', bg: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=400&auto=format&fit=crop', link: '/shop?category=Mobile' },
    { name: 'Smartwatch', bg: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=400&auto=format&fit=crop', link: '/shop?category=Smartwatch' },
    { name: 'VR Gear', bg: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?q=80&w=400&auto=format&fit=crop', link: '/shop?category=VR%20Gear' },
    { name: 'Smart Wearables', bg: 'https://images.unsplash.com/photo-1613483187141-d552ca45f634?q=80&w=400&auto=format&fit=crop', link: '/shop?category=Smart%20Wearables' }
  ];

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (emailInput.trim()) {
      setSubscribed(true);
      setEmailInput('');
      setTimeout(() => setSubscribed(false), 5000);
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      {/* Navigation Header */}
      <Header />

      {/* Cart Drawer */}
      <CartSheet />

      {/* Main Landing Content */}
      <main className="flex-1 max-w-[1440px] mx-auto w-full px-4 sm:px-6 py-6 space-y-24">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
            <p className="text-gray-500 dark:text-gray-400 font-semibold">Configuring your premium store...</p>
          </div>
        ) : (
          <>
            {/* 1. Dynamic Hero Carousel Slider Banner */}
            <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-6 sm:p-12 relative overflow-hidden flex flex-col justify-between min-h-[520px] shadow-sm border border-[#e5e8e1]/60 dark:border-zinc-800 group transition-colors duration-300">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-100/20 dark:bg-blue-900/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute bottom-0 left-0 w-80 h-80 bg-lime-100/10 dark:bg-lime-900/5 rounded-full blur-3xl pointer-events-none"></div>

              {/* Slider Top Indicators */}
              <div className="flex justify-between items-start z-10">
                <span className="bg-[#f0f2eb] dark:bg-zinc-950 text-[#6d7560] dark:text-zinc-400 font-bold text-xs px-3.5 py-1.5 rounded-full flex items-center space-x-1.5 border border-[#e0e3db]/60 dark:border-zinc-800">
                  <Sparkles className="w-3.5 h-3.5 text-yellow-600 dark:text-yellow-400 animate-pulse" />
                  <span>{currentBanner.subtitle || 'Premium Gadget Release'}</span>
                </span>

                <span className="text-4xl font-extrabold text-gray-200 dark:text-zinc-800 select-none">
                  {String(activeBannerIdx + 1).padStart(2, '0')}
                </span>
              </div>

              {/* Slider Main Layout */}
              <div className="flex flex-col-reverse md:grid md:grid-cols-12 items-center gap-8 z-10 flex-1 my-6">
                <div className="md:col-span-7 space-y-5 text-center md:text-left mt-6 md:mt-0">
                  <motion.h1
                    key={activeBannerIdx}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-gray-900 dark:text-white leading-[1.05]"
                  >
                    {currentBanner.title}
                  </motion.h1>
                  <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 max-w-md mx-auto md:mx-0">
                    Experience state-of-the-art design, premium sound reproduction, and ultimate structural build. Available for immediate shipping.
                  </p>
                  <div className="pt-2">
                    <Link
                      href={currentBanner.linkUrl || '/shop'}
                      className="inline-flex items-center space-x-3 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-black font-bold px-7 py-4 rounded-full transition shadow-md hover:shadow-lg hover:-translate-y-0.5"
                    >
                      <span>Explore Deal Now</span>
                      <span className="bg-[#bffd30] dark:bg-black text-black dark:text-white rounded-full p-1.5">
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </Link>
                  </div>
                </div>

                {/* Slider Image Showcase */}
                <div className="md:col-span-5 flex justify-center relative w-full pt-4 md:pt-0">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeBannerIdx}
                      initial={{ opacity: 0, scale: 0.85, rotate: -4 }}
                      animate={{ opacity: 1, scale: 1, rotate: 0 }}
                      exit={{ opacity: 0, scale: 0.9, rotate: 4 }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                      src={currentBanner.imageUrl}
                      alt={currentBanner.title}
                      className="w-56 h-56 sm:w-80 sm:h-80 object-cover rounded-2xl filter drop-shadow-[0_20px_35px_rgba(0,0,0,0.25)] md:group-hover:scale-105 transition-transform duration-500"
                    />
                  </AnimatePresence>
                </div>
              </div>

              {/* Slider Bottom Navigation */}
              <div className="flex items-center justify-between z-10 mt-4 border-t border-gray-100 dark:border-zinc-800 pt-4">
                <div className="flex space-x-3 text-xs text-gray-400 dark:text-gray-500 font-bold">
                  <span className="text-gray-900 dark:text-white border-b-2 border-gray-900 dark:border-white pb-1">Catalog Releases</span>
                  <span className="hover:text-gray-900 dark:hover:text-white transition cursor-pointer">Official Warranty</span>
                  <span className="hover:text-gray-900 dark:hover:text-white transition cursor-pointer">Free Shipping</span>
                </div>

                <div className="flex items-center space-x-2 bg-gray-50 dark:bg-zinc-950 p-1 rounded-full border border-gray-200 dark:border-zinc-800 shadow-sm">
                  <button onClick={prevBanner} className="p-2 hover:bg-white dark:hover:bg-zinc-900 text-gray-700 dark:text-gray-300 rounded-full transition cursor-pointer">
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <div className="w-px h-4 bg-gray-200 dark:bg-zinc-800"></div>
                  <button onClick={nextBanner} className="p-2 hover:bg-white dark:hover:bg-zinc-900 text-gray-700 dark:text-gray-300 rounded-full transition cursor-pointer">
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* 2. Premium Grid Category Browser */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 text-left">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Browse Collections</h2>
                  <p className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mt-0.5">Premium Categorized Filters</p>
                </div>
                <Link href="/shop" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 transition">
                  <span>Explore Shop</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {categories.map((cat, idx) => (
                  <Link
                    key={idx}
                    href={cat.link}
                    className="bg-white rounded-3xl p-4 border border-[#e5e8e1]/60 dark:border-zinc-800 flex flex-col justify-between group transition hover:border-blue-400 hover:shadow-md h-[200px] text-left relative overflow-hidden"
                  >
                    {/* Background Subtle Gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent z-10"></div>
                    <img
                      src={cat.bg}
                      alt={cat.name}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-115"
                    />

                    <div className="z-20 self-end w-full flex justify-between items-end">
                      <div className="text-white">
                        <h3 className="font-extrabold text-sm tracking-tight">{cat.name}</h3>
                        <p className="text-[10px] text-gray-300 font-semibold">Shop Collection</p>
                      </div>
                      <span className="bg-[#bffd30] dark:bg-white text-gray-955 rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition duration-300 shadow">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Today's Hot Product Spotlight */}
            {hotProductItem && hotProductData && (
              <div className="relative rounded-[32px] overflow-hidden border border-orange-200 dark:border-zinc-800 shadow-2xl animate-fade-in">
                {/* Warm amber gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-900"></div>
                <div className="absolute -top-20 -right-20 w-72 h-72 bg-orange-300/25 dark:bg-orange-900/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-12 -left-12 w-52 h-52 bg-yellow-300/15 dark:bg-yellow-900/10 rounded-full blur-3xl"></div>

                <div className="relative z-10 p-8 sm:p-12 flex flex-col-reverse md:grid md:grid-cols-12 gap-8 items-center">
                  {/* Left: text info */}
                  <div className="md:col-span-7 space-y-5 text-center md:text-left mt-6 md:mt-0 w-full">
                    <div className="inline-flex items-center space-x-2 bg-orange-500 text-white text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full shadow mx-auto md:mx-0">
                      <Zap className="w-3.5 h-3.5 animate-pulse" />
                      <span>Today&apos;s Hot Product</span>
                    </div>

                    <div>
                      <div className="text-[11px] font-black uppercase tracking-widest text-orange-600 dark:text-orange-400">
                        {hotProductItem.brand || hotProductItem.category}
                      </div>
                      <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white mt-1 leading-tight">
                        {hotProductItem.name}
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-semibold mt-3 max-w-md leading-relaxed mx-auto md:mx-0">
                        {hotProductItem.description}
                      </p>
                    </div>

                    {/* Tagline badge */}
                    <div className="inline-flex items-center justify-center space-x-2 bg-white dark:bg-zinc-800 border border-orange-200 dark:border-zinc-700 rounded-xl px-4 py-2 text-xs font-bold text-orange-700 dark:text-orange-400 shadow-sm mx-auto md:mx-0">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{hotProductData.tagline}</span>
                    </div>

                    {/* Pricing */}
                    <div className="flex items-baseline justify-center md:justify-start space-x-3">
                      <span className="text-4xl font-black text-gray-900 dark:text-white">${hotProductItem.price}</span>
                      {hotProductItem.compareAtPrice && (
                        <span className="text-lg text-gray-400 line-through">${hotProductItem.compareAtPrice}</span>
                      )}
                      {hotProductItem.discountPercent > 0 && (
                        <span className="bg-red-500 text-white text-xs font-black px-2.5 py-0.5 rounded-full">
                          -{hotProductItem.discountPercent}% OFF
                        </span>
                      )}
                    </div>

                    {/* Deal expiry / Countdown */}
                    {hotProductData.expiresAt && (
                      <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3 text-xs font-bold text-gray-600 dark:text-gray-400">
                        <span className="text-[10px] font-black uppercase tracking-wider text-orange-700 dark:text-orange-400">Ends In:</span>
                        {hotProductCountdown && hotProductCountdown.expired ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-lg">Deal Expired</span>
                        ) : (
                          <div className="flex space-x-1.5 font-black text-sm text-orange-800 dark:text-orange-300">
                            {hotProductCountdown && hotProductCountdown.days > 0 && (
                              <>
                                <span className="bg-white/80 dark:bg-zinc-800 px-2 py-1 rounded-lg shadow-sm">{hotProductCountdown.days}d</span>
                                <span>:</span>
                              </>
                            )}
                            <span className="bg-white/80 dark:bg-zinc-800 px-2 py-1 rounded-lg shadow-sm">{String(hotProductCountdown?.hours || 0).padStart(2, '0')}h</span>
                            <span>:</span>
                            <span className="bg-white/80 dark:bg-zinc-800 px-2 py-1 rounded-lg shadow-sm">{String(hotProductCountdown?.minutes || 0).padStart(2, '0')}m</span>
                            <span>:</span>
                            <span className="bg-white/80 dark:bg-zinc-800 px-2 py-1 rounded-lg shadow-sm text-red-500 animate-pulse">{String(hotProductCountdown?.seconds || 0).padStart(2, '0')}s</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start space-y-3 sm:space-y-0 sm:space-x-3 pt-2">
                      <button
                        onClick={() => addToCart(hotProductItem, 1, hotProductItem.colors[0] || '#000')}
                        disabled={hotProductCountdown?.expired}
                        className="inline-flex items-center justify-center space-x-2 w-full sm:w-auto bg-orange-500 hover:bg-orange-600 text-white font-extrabold px-7 py-3.5 rounded-full transition shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>Add to Cart</span>
                      </button>
                      <Link
                        href={`/products/${hotProductItem.id}`}
                        className="inline-flex items-center justify-center space-x-2 w-full sm:w-auto bg-white dark:bg-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-700 text-gray-900 dark:text-white font-bold px-6 py-3.5 rounded-full border border-gray-200 dark:border-zinc-700 transition shadow-sm text-sm"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Right: product image */}
                  <div className="md:col-span-5 flex justify-center items-center relative w-full pt-4 md:pt-0">
                    <div className="relative">
                      <div className="absolute -top-3 -right-3 z-10 bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow animate-bounce">
                        {hotProductItem.stock <= 10 ? `Only ${hotProductItem.stock} Left!` : 'In Stock'}
                      </div>
                      <img
                        src={hotProductItem.images[0]}
                        alt={hotProductItem.name}
                        className="relative z-10 w-56 h-56 sm:w-80 sm:h-80 object-cover rounded-3xl shadow-2xl shadow-orange-300/30 dark:shadow-orange-900/20"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 3. Featured Products Grid (8 Items, Cover Images & Hover Zoom) */}
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 text-left">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">Featured Gear</h2>
                  <p className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider mt-0.5">Top Handpicked Gadgets</p>
                </div>
                <Link href="/shop" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-1 transition">
                  <span>View Full Catalog</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {featuredProducts.map((product) => {
                  const hasDiscount = product.discountPercent > 0;
                  return (
                    <div
                      key={product.id}
                      className="bg-white dark:bg-zinc-900 rounded-3xl p-4 border border-[#e5e8e1]/60 dark:border-zinc-800 hover:shadow-lg transition duration-300 flex flex-col justify-between relative text-left group"
                    >
                      {/* Top Badges */}
                      <div className="absolute top-6 left-6 z-10 flex flex-col space-y-1">
                        {hasDiscount && (
                          <span className="text-[9px] font-black bg-red-500 text-white px-2 py-0.5 rounded-md shadow">
                            -{product.discountPercent}% OFF
                          </span>
                        )}
                        {product.badge && (
                          <span className="text-[8px] font-black uppercase tracking-wider bg-gray-900 dark:bg-zinc-100 text-[#bffd30] dark:text-zinc-950 px-2 py-0.5 rounded-md shadow">
                            {product.badge}
                          </span>
                        )}
                      </div>

                      {/* Image Wrap */}
                      <Link
                        href={`/products/${product.id}`}
                        className="block overflow-hidden rounded-2xl bg-gray-50/50 dark:bg-zinc-950/20 mb-4 h-48 relative flex items-center justify-center"
                      >
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          className="w-full h-full object-cover transition duration-500 md:group-hover:scale-110"
                        />
                      </Link>

                      {/* Info & Cart Buttons */}
                      <div className="space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                            {product.brand || product.category}
                          </div>
                          <Link href={`/products/${product.id}`}>
                            <h3 className="font-extrabold text-sm text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition mt-0.5 line-clamp-1">
                              {product.name}
                            </h3>
                          </Link>
                          <p className="text-xs text-gray-400 dark:text-gray-400 line-clamp-2 font-medium mt-1">
                            {product.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800 mt-3 flex flex-col gap-2.5">
                          <div className="flex items-baseline space-x-2">
                            <span className="font-black text-base text-gray-950 dark:text-white">${product.price}</span>
                            {hasDiscount && product.compareAtPrice && (
                              <span className="text-xs text-gray-400 line-through">${product.compareAtPrice}</span>
                            )}
                          </div>

                          <button
                            onClick={() => addToCart(product, 1, product.colors[0] || '#000')}
                            className="w-full py-2 rounded-xl bg-gray-900 hover:bg-blue-700 dark:bg-white dark:hover:bg-blue-700 text-white dark:text-zinc-950 dark:hover:text-white text-xs font-extrabold transition flex items-center justify-center space-x-1.5 cursor-pointer"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            <span>Add to Cart</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Special Event Sale full-width countdown banner */}
            {specialEventData && (
              <div className="relative rounded-[32px] overflow-hidden border border-purple-500/20 dark:border-zinc-800 shadow-2xl">
                {/* Purple to pink premium gradient background */}
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-purple-900 to-pink-900"></div>
                <div className="absolute -top-20 -left-20 w-80 h-80 bg-pink-500/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-12 -right-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl"></div>

                <div className="relative z-10 p-8 sm:p-12 flex flex-col-reverse md:grid md:grid-cols-12 gap-8 items-center text-white">
                  {/* Left: Event Details */}
                  <div className="md:col-span-7 space-y-6 text-center md:text-left mt-6 md:mt-0 w-full">
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
                      <span className="bg-purple-500/20 text-purple-300 text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border border-purple-400/30">
                        {specialEventData.badgeText || 'Limited Event'}
                      </span>
                      {specialEventCountdown && !specialEventCountdown.expired && (
                        <span className="bg-red-500 text-white text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-full shadow flex items-center gap-1 animate-pulse">
                          <Zap className="w-3 h-3" />
                          <span>Active Event Sale</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-2">
                      <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-none text-white">
                        {specialEventData.title}
                      </h2>
                      <p className="text-sm text-purple-200/90 font-medium max-w-lg leading-relaxed mx-auto md:mx-0">
                        {specialEventData.description}
                      </p>
                    </div>

                    {/* Countdown clock */}
                    {specialEventData.endsAt && (
                      <div className="flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-3 text-xs font-bold">
                        <span className="text-[10px] font-black uppercase tracking-wider text-purple-300">Time Remaining:</span>
                        {specialEventCountdown && specialEventCountdown.expired ? (
                          <span className="bg-red-500/20 text-red-300 border border-red-500/30 px-3 py-1 rounded-lg">Event Expired</span>
                        ) : (
                          <div className="flex space-x-1.5 font-black text-sm text-white">
                            {specialEventCountdown && specialEventCountdown.days > 0 && (
                              <>
                                <span className="bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10">{specialEventCountdown.days}d</span>
                                <span>:</span>
                              </>
                            )}
                            <span className="bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10">{String(specialEventCountdown?.hours || 0).padStart(2, '0')}h</span>
                            <span>:</span>
                            <span className="bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10">{String(specialEventCountdown?.minutes || 0).padStart(2, '0')}m</span>
                            <span>:</span>
                            <span className="bg-white/10 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10 text-yellow-300">{String(specialEventCountdown?.seconds || 0).padStart(2, '0')}s</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Reveal Promo Coupon Interaction */}
                    <div className="flex flex-col sm:flex-row items-center justify-center md:justify-start gap-4 pt-2">
                      {specialEventData.discountCode && (
                        <div className="relative w-full sm:w-auto">
                          {!revealCode ? (
                            <button
                              type="button"
                              onClick={() => setRevealCode(true)}
                              className="inline-flex items-center justify-center space-x-2 w-full sm:w-auto bg-[#bffd30] hover:bg-[#aee624] text-gray-950 font-extrabold px-6 py-3.5 rounded-full transition shadow-lg cursor-pointer text-xs uppercase"
                            >
                              <Tag className="w-4 h-4" />
                              <span>Reveal Coupon Code</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(specialEventData.discountCode || '');
                                setCopiedCode(true);
                                setTimeout(() => setCopiedCode(false), 3000);
                              }}
                              className="inline-flex items-center justify-center space-x-2 w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white font-extrabold px-6 py-3.5 rounded-full border border-white/20 transition shadow-inner cursor-pointer text-xs"
                            >
                              <span className="bg-[#bffd30] text-gray-950 px-2.5 py-1 rounded-md font-black select-all tracking-wider">
                                {specialEventData.discountCode}
                              </span>
                              <span>— {copiedCode ? 'Copied!' : 'Click to Copy'}</span>
                            </button>
                          )}
                        </div>
                      )}

                      <Link
                        href={specialEventData.linkUrl || '/shop'}
                        className="inline-flex items-center justify-center space-x-2 w-full sm:w-auto bg-transparent hover:bg-white/10 text-white font-bold px-6 py-3.5 rounded-full border border-white/30 transition text-xs"
                      >
                        <span>Shop Event Catalog</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>

                  {/* Right: Large Event Image banner */}
                  <div className="md:col-span-5 flex justify-center items-center relative w-full pt-4 md:pt-0">
                    <img
                      src={specialEventData.imageUrl}
                      alt={specialEventData.title}
                      className="relative z-10 w-full max-w-[240px] sm:max-w-[340px] aspect-[4/3] sm:aspect-square object-cover rounded-3xl shadow-2xl shadow-purple-500/20"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 5. Active Discount Deals Strip (Flash Sale) */}
            {discountedProducts.length > 0 && (
              <div className="bg-gradient-to-br from-red-600 via-red-500 to-orange-500 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-950 rounded-[32px] p-8 border border-red-400/30 dark:border-zinc-800 space-y-6 text-left relative overflow-hidden shadow-xl">
                {/* Decorative blobs */}
                <div className="absolute -top-24 -right-24 w-80 h-80 bg-white/10 dark:bg-white/5 rounded-full blur-3xl pointer-events-none"></div>
                <div className="absolute -bottom-16 -left-16 w-60 h-60 bg-orange-300/10 dark:bg-orange-900/10 rounded-full blur-3xl pointer-events-none"></div>

                {/* Header row */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-1.5 text-center md:text-left">
                    <span className="inline-flex items-center space-x-1.5 text-[10px] font-black tracking-widest bg-white/20 text-white px-3 py-1 rounded-full uppercase">
                      <Zap className="w-3 h-3" />
                      <span>Flash Sale Active</span>
                    </span>
                    <h2 className="text-3xl font-black tracking-tight text-white mt-1">Hot Discount Deals</h2>
                    <p className="text-xs text-white/80 dark:text-zinc-400 max-w-sm font-semibold mx-auto md:mx-0">
                      Get premium gear at unmatched prices. Limited stocks available for immediate ordering.
                    </p>
                  </div>

                  {/* Countdown Timer */}
                  <div className="flex items-center justify-center space-x-2 bg-black/20 dark:bg-zinc-950/50 p-3.5 rounded-2xl border border-white/20 dark:border-zinc-800/40 shrink-0">
                    <span className="text-[10px] font-black uppercase tracking-wider text-white/70 dark:text-zinc-400 mr-2">Ends In:</span>
                    <div className="flex space-x-1 font-black text-sm text-white">
                      <span className="bg-white/20 dark:bg-white/10 px-2.5 py-1.5 rounded-lg">{String(timeLeft.hours).padStart(2, '0')}</span>
                      <span>:</span>
                      <span className="bg-white/20 dark:bg-white/10 px-2.5 py-1.5 rounded-lg">{String(timeLeft.minutes).padStart(2, '0')}</span>
                      <span>:</span>
                      <span className="bg-white/20 dark:bg-white/10 px-2.5 py-1.5 rounded-lg text-yellow-300">{String(timeLeft.seconds).padStart(2, '0')}</span>
                    </div>
                  </div>
                </div>

                {/* Slider with prev / next buttons */}
                <div className="relative px-0 sm:px-8">
                  <button
                    onClick={() => setDiscountScrollIdx(prev => Math.max(0, prev - 1))}
                    disabled={discountScrollIdx === 0}
                    className="hidden sm:flex absolute left-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-900 dark:text-white rounded-full p-2 shadow-lg transition disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed items-center justify-center"
                    aria-label="Previous"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDiscountScrollIdx(prev => Math.min(discountedProducts.length - 1, prev + 1))}
                    disabled={discountScrollIdx >= discountedProducts.length - 1}
                    className="hidden sm:flex absolute right-0 top-1/2 -translate-y-1/2 z-20 bg-white/90 hover:bg-white dark:bg-zinc-800 dark:hover:bg-zinc-700 text-gray-900 dark:text-white rounded-full p-2 shadow-lg transition disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed items-center justify-center"
                    aria-label="Next"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {/* Clipped sliding window */}
                  <div className="overflow-x-auto sm:overflow-hidden pb-4 sm:pb-0 hide-scrollbar snap-x snap-mandatory">
                    <div
                      className="flex gap-5 transition-transform duration-400 ease-in-out w-max sm:w-auto"
                      style={{ transform: typeof window !== 'undefined' && window.innerWidth >= 640 ? `translateX(-${discountScrollIdx * 285}px)` : 'none' }}
                    >
                      {discountedProducts.map((product) => (
                        <div
                          key={product.id}
                          className="snap-center bg-white dark:bg-zinc-900 text-gray-900 dark:text-zinc-100 rounded-2xl p-4 w-[260px] sm:min-w-[280px] shrink-0 border border-gray-100 dark:border-zinc-800 flex flex-col justify-between relative group shadow-lg"
                        >
                          <span className="absolute top-3 left-3 z-10 text-[9px] font-black bg-red-500 text-white px-2 py-0.5 rounded-md">
                            -{product.discountPercent}% OFF
                          </span>

                          <div className="overflow-hidden rounded-xl h-36 bg-gray-50 dark:bg-zinc-950/20 mb-3 flex items-center justify-center">
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover transition duration-500 group-hover:scale-110"
                            />
                          </div>

                          <div className="space-y-1">
                            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">{product.brand}</span>
                            <h4 className="font-extrabold text-sm truncate text-gray-900 dark:text-white">{product.name}</h4>
                            <div className="flex items-baseline space-x-1.5 pt-1">
                              <span className="font-black text-sm text-gray-900 dark:text-white">${product.price}</span>
                              {product.compareAtPrice && (
                                <span className="text-[10px] text-gray-400 line-through">${product.compareAtPrice}</span>
                              )}
                            </div>
                          </div>

                          <button
                            onClick={() => addToCart(product, 1, product.colors[0] || '#000')}
                            className="w-full mt-3 py-2 bg-gray-900 hover:bg-red-600 dark:bg-zinc-800 dark:hover:bg-red-600 text-white text-[11px] font-bold rounded-lg transition flex items-center justify-center space-x-1 cursor-pointer"
                          >
                            <ShoppingBag className="w-3 h-3" />
                            <span>Add To Cart</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Dot indicators */}
                  <div className="flex justify-center gap-1.5 mt-5">
                    {discountedProducts.map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setDiscountScrollIdx(i)}
                        className={`rounded-full transition-all duration-300 cursor-pointer ${
                          i === discountScrollIdx ? 'bg-white w-5 h-2' : 'bg-white/40 dark:bg-zinc-600 w-2 h-2'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 6. Bento Features Section (Why Choose Us) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-4 bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between text-left h-52 transition-colors">
                <div className="bg-blue-50 dark:bg-blue-950/30 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-900/50">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Worldwide Warranty</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
                    All Nitec purchases include a 2-year international warranty. Backed by local support branches.
                  </p>
                </div>
              </div>

              <div className="md:col-span-4 bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between text-left h-52 transition-colors">
                <div className="bg-lime-50 dark:bg-lime-950/30 w-12 h-12 rounded-2xl flex items-center justify-center text-lime-700 dark:text-lime-400 border border-lime-100 dark:border-lime-900/50">
                  <Truck className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Secure Delivery</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
                    Free shipping on all orders over $150. Tracked delivery guarantees safe arrival to your door.
                  </p>
                </div>
              </div>

              <div className="md:col-span-4 bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between text-left h-52 transition-colors">
                <div className="bg-orange-50 dark:bg-orange-950/30 w-12 h-12 rounded-2xl flex items-center justify-center text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/50">
                  <PhoneCall className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h3 className="font-extrabold text-sm text-gray-900 dark:text-white">Dedicated Team</h3>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed">
                    Have setup concerns? Speak directly with our dedicated expert engineering team operating 24/7.
                  </p>
                </div>
              </div>
            </div>

            {/* 7. Customer Testimonials Section */}
            <div className="space-y-6">
              <div className="text-center space-y-1.5">
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400">Reviews & Feedback</span>
                <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white">Trusted by Tech Enthusiasts</h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 max-w-sm mx-auto">See what our customers have to say about our fast shipping and premium product quality.</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {[
                  {
                    name: "Alex Mercer",
                    role: "Sound Engineer",
                    review: "The Sequoia headphones are a masterpiece. The soundstage is wide, active noise cancelling is top tier, and the battery life genuinely lasts over 40 hours.",
                    rating: 5,
                    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=100&auto=format&fit=crop"
                  },
                  {
                    name: "Sarah Chen",
                    role: "Product Designer",
                    review: "Absolutely in love with the minimalist design aesthetic of this store. Checkout took less than a minute and the iPhone 16 Pro Max was delivered inside secure packaging.",
                    rating: 5,
                    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop"
                  },
                  {
                    name: "Markus Vance",
                    role: "Software Developer",
                    review: "The hot-swappable KeyMech keyboard is stellar. Typing feels incredibly tactile and satisfying, and customization is instant. Recommended 100%.",
                    rating: 5,
                    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=100&auto=format&fit=crop"
                  }
                ].map((t, idx) => (
                  <div key={idx} className="bg-white dark:bg-zinc-900 rounded-3xl p-6 border border-[#e5e8e1]/60 dark:border-zinc-800 flex flex-col justify-between text-left space-y-4 shadow-sm transition-colors">
                    <div className="space-y-3">
                      <div className="flex space-x-0.5 text-yellow-500">
                        {Array.from({ length: t.rating }).map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <p className="text-xs text-gray-600 dark:text-gray-300 italic font-medium leading-relaxed">
                        "{t.review}"
                      </p>
                    </div>

                    <div className="flex items-center space-x-3 pt-4 border-t border-gray-100 dark:border-zinc-800">
                      <img src={t.avatar} alt={t.name} className="w-9 h-9 rounded-full object-cover" />
                      <div>
                        <h4 className="font-extrabold text-xs text-gray-900 dark:text-white">{t.name}</h4>
                        <p className="text-[10px] text-gray-400 font-semibold">{t.role}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. Stats Counter Section (New Feature) */}
            <div className="bg-white dark:bg-zinc-900 rounded-[32px] p-8 sm:p-12 border border-[#e5e8e1]/60 dark:border-zinc-800 shadow-sm transition-colors duration-300">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                <div className="space-y-1">
                  <h3 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">10K+</h3>
                  <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Products Sold</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">99.8%</h3>
                  <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Satisfied Rating</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">24/7</h3>
                  <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Expert Support</p>
                </div>
                <div className="space-y-1">
                  <h3 className="text-3xl sm:text-4xl font-black text-gray-900 dark:text-white">150+</h3>
                  <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 font-black uppercase tracking-widest">Shipped Countries</p>
                </div>
              </div>
            </div>

            {/* 8. Help Center & FAQ */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-5 text-left space-y-4">
                <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 dark:text-blue-400 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4" />
                  <span>Support Center</span>
                </span>
                <h2 className="text-3xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">
                  Frequently Asked Questions
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-semibold leading-relaxed max-w-sm">
                  Find fast answers regarding international shipping, payment methods, returns, and orders.
                </p>
                <div className="pt-2">
                  <Link
                    href="/contact"
                    className="inline-flex items-center space-x-2 text-xs font-black text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    <span>Reach our service staff</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <FAQItem
                  question="Do you accept Cash on Delivery (COD)?"
                  answer="Yes! We support cash on delivery for absolute shopping flexibility. You can select COD on the checkout page and pay directly upon order delivery."
                />
                <FAQItem
                  question="How can I track the live status of my package?"
                  answer="Every order is assigned a unique Order ID. You can enter your Order ID and email address on our tracking lookup page (/track-order) to see live fulfillment updates."
                />
                <FAQItem
                  question="Can I download a copy of my purchase slip?"
                  answer="Yes! Upon placing an order successfully, an automated checkout receipt is loaded. You can click 'Download PDF' to instantly save a formatted offline receipt."
                />
                <FAQItem
                  question="What is your return policy?"
                  answer="We provide a 30-day satisfaction guarantee. If your product has an issue, returns are free and fully eligible for replacement or direct refund."
                />
              </div>
            </div>

            {/* 9. Newsletter Signup */}
            <div className="bg-[#1c1d1a] dark:bg-zinc-900 rounded-[32px] p-8 sm:p-16 text-white text-center relative overflow-hidden space-y-6 transition-colors duration-300">
              <div className="absolute top-0 left-0 w-80 h-80 bg-blue-900/10 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute bottom-0 right-0 w-80 h-80 bg-lime-900/5 rounded-full blur-3xl pointer-events-none"></div>

              <div className="max-w-md mx-auto space-y-3 z-10 relative">
                <span className="text-[10px] font-black uppercase tracking-widest text-[#bffd30] dark:text-emerald-400">
                  Stay updated
                </span>
                <h2 className="text-3xl font-black tracking-tight">
                  Join Nitec Newsletter
                </h2>
                <p className="text-xs text-gray-400 leading-relaxed font-semibold">
                  Subscribe to receive notifications about premium product launches, flash sales, and active discount coupon releases.
                </p>

                <form onSubmit={handleSubscribe} className="pt-4 flex flex-col sm:flex-row gap-2 max-w-sm mx-auto">
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    required
                    className="bg-white/10 dark:bg-zinc-950/40 border border-white/10 dark:border-zinc-800 rounded-full px-5 py-3 text-xs focus:outline-none focus:border-white/30 text-white placeholder-gray-400 flex-1 shadow-inner"
                  />
                  <button
                    type="submit"
                    className="bg-[#bffd30] hover:bg-[#aee624] text-gray-950 font-bold rounded-full px-6 py-3 text-xs transition flex items-center justify-center space-x-1.5 shadow cursor-pointer shrink-0"
                  >
                    <span>Subscribe</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>

                {subscribed && (
                  <motion.p
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-emerald-400 text-xs font-bold pt-2"
                  >
                    Subscribed successfully! Thank you for joining us.
                  </motion.p>
                )}
              </div>
            </div>
          </>
        )}
      </main>

      {/* Styled Simple Footer */}
      <footer className="border-t border-[#e5e8e1]/60 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-12 px-6 text-center text-xs text-gray-500 transition-colors">
        <div className="max-w-[1440px] mx-auto w-full flex flex-col sm:flex-row justify-between items-center gap-4 font-bold">
          <span className="font-bold text-gray-900 dark:text-white text-sm tracking-tight flex items-center">
            <span className="bg-gray-900 dark:bg-white text-white dark:text-black w-6 h-6 rounded flex items-center justify-center font-extrabold mr-1.5">N</span>
            nitec.
          </span>
          <div className="flex space-x-6 text-gray-500 dark:text-gray-400">
            <Link href="/" className="hover:text-gray-900 dark:hover:text-white transition">Home</Link>
            <Link href="/services" className="hover:text-gray-900 dark:hover:text-white transition">Services</Link>
            <Link href="/about" className="hover:text-gray-900 dark:hover:text-white transition">About</Link>
            <Link href="/terms" className="hover:text-gray-900 dark:hover:text-white transition">Terms</Link>
            <Link href="/contact" className="hover:text-gray-900 dark:hover:text-white transition">Contact</Link>
          </div>
          <p>© 2026 Nitec. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
