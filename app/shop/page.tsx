'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Header from '@/components/Header';
import CartSheet from '@/components/CartSheet';
import { useApp } from '@/app/context/AppContext';
import { useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Star, 
  Heart, 
  Loader2, 
  SlidersHorizontal,
  ChevronDown,
  ShoppingBag,
  RotateCcw,
  Search,
  Grid3X3,
  Grid2X2,
  List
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

function ShopContent() {
  const searchParams = useSearchParams();
  const { addToCart } = useApp();
  
  // URL Params initialization
  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  
  // View mode switcher: grid4 (4 columns), grid3 (3 columns), list (horizontal list)
  const [viewMode, setViewMode] = useState<'grid4' | 'grid3' | 'list'>('grid3');

  // Filter States
  const [searchVal, setSearchVal] = useState(initialSearch);
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [minRating, setMinRating] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState('featured');

  // Load params when url changes
  useEffect(() => {
    setSearchVal(searchParams.get('search') || '');
    setCategoryFilter(searchParams.get('category') || 'All');
  }, [searchParams]);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch('/api/products');
        const data = await res.json();
        if (data.products) setProducts(data.products);
      } catch (err) {
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, []);

  const brands = ['Apple', 'Sony', 'Samsung', 'Sequoia', 'CyberWear', 'KeyMech', 'Nitec', 'Bose', 'VRX'];
  const ratingThresholds = [
    { label: '4.5 & Above', value: 4.5 },
    { label: '4.0 & Above', value: 4.0 },
    { label: '3.5 & Above', value: 3.5 }
  ];

  const handleBrandToggle = (brand: string) => {
    setSelectedBrands((prev) => 
      prev.includes(brand) ? prev.filter((b) => b !== brand) : [...prev, brand]
    );
  };

  // Filter computation
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(searchVal.toLowerCase()) ||
                          p.category.toLowerCase().includes(searchVal.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchVal.toLowerCase()) ||
                          (p.brand && p.brand.toLowerCase().includes(searchVal.toLowerCase()));
    
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    const matchesPrice = parseFloat(p.price) <= maxPrice;
    const matchesStock = !inStockOnly || p.stock > 0;
    
    // Brand filtering
    const matchesBrand = selectedBrands.length === 0 || (p.brand && selectedBrands.includes(p.brand));

    // Rating filtering
    const matchesRating = minRating === null || parseFloat(p.rating) >= minRating;

    return matchesSearch && matchesCategory && matchesPrice && matchesStock && matchesBrand && matchesRating;
  });

  // Sort computation
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'priceLow') return parseFloat(a.price) - parseFloat(b.price);
    if (sortBy === 'priceHigh') return parseFloat(b.price) - parseFloat(a.price);
    if (sortBy === 'rating') return parseFloat(b.rating) - parseFloat(a.rating);
    // 'featured' sorting
    if (sortBy === 'featured') {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
    }
    return b.id - a.id;
  });

  const categories = ['All', 'Headphones', 'Earbuds', 'Mobile', 'Smartwatch', 'VR Gear', 'Smart Wearables', 'Accessories', 'Audio'];

  const resetFilters = () => {
    setSearchVal('');
    setCategoryFilter('All');
    setMaxPrice(2000);
    setInStockOnly(false);
    setSelectedBrands([]);
    setMinRating(null);
    setSortBy('featured');
  };

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      {/* Top Navbar Header */}
      <Header />

      {/* Cart Drawer */}
      <CartSheet />

      <main className="flex-1 max-w-[1440px] mx-auto w-full px-6 py-8">
        
        {/* Breadcrumb & Intro */}
        <div className="space-y-2 mb-8">
          <div className="text-[10px] font-black uppercase tracking-widest text-gray-400">
            Store / Catalog
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Explore Premium Gear
          </h1>
          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium max-w-xl leading-relaxed">
            Upgrade your lifestyle with state-of-the-art visual, acoustic, and wearable electronics engineered for absolute performance.
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-32 space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-gray-900 dark:text-white" />
            <p className="text-sm text-gray-500 dark:text-gray-400 font-bold uppercase tracking-widest">
              Fetching catalog...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* 1. Left Filters Panel */}
            <div className="lg:col-span-3 bg-white dark:bg-zinc-900 border border-[#e5e8e1]/65 dark:border-zinc-800 rounded-3xl p-6 space-y-6 shadow-sm transition-colors duration-300">
              
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-zinc-800 pb-3">
                <span className="font-extrabold text-sm uppercase tracking-wider flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-gray-500" />
                  Filters
                </span>
                <button 
                  onClick={resetFilters} 
                  className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400 hover:underline"
                >
                  Reset All
                </button>
              </div>

              <div className="space-y-5">
                {/* Filter 1: Search Field */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Keywords</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search items..."
                      value={searchVal}
                      onChange={(e) => setSearchVal(e.target.value)}
                      className="w-full bg-gray-50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl py-2 pl-3 pr-8 text-xs font-medium focus:outline-none focus:border-gray-400 dark:focus:border-zinc-500"
                    />
                    <Search className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-3" />
                  </div>
                </div>

                {/* Filter 2: Categories List */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Category</label>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategoryFilter(cat)}
                        className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition ${
                          categoryFilter === cat
                            ? 'bg-gray-950 dark:bg-white text-white dark:text-black border-gray-950 dark:border-white shadow-sm'
                            : 'bg-white dark:bg-zinc-950 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-300 border-gray-200 dark:border-zinc-800'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Filter 2.5: Brand List (New Database Filter) */}
                <div className="space-y-2 border-t border-gray-100 dark:border-zinc-800 pt-4">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Brands</label>
                  <div className="grid grid-cols-2 gap-2">
                    {brands.map((brand) => {
                      const isChecked = selectedBrands.includes(brand);
                      return (
                        <button
                          key={brand}
                          type="button"
                          onClick={() => handleBrandToggle(brand)}
                          className={`text-left text-[11px] font-semibold px-2.5 py-1.5 rounded-lg border transition truncate ${
                            isChecked
                              ? 'bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-900/50'
                              : 'bg-white dark:bg-zinc-950 hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-500 dark:text-zinc-300 border-gray-200 dark:border-zinc-800'
                          }`}
                        >
                          {brand}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Filter 3: Price Range Slider */}
                <div className="space-y-3 border-t border-gray-100 dark:border-zinc-800 pt-4">
                  <div className="flex justify-between items-center text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
                    <span>Price Cap</span>
                    <span className="text-gray-950 dark:text-white font-black">${maxPrice}</span>
                  </div>
                  <input
                    type="range"
                    min="20"
                    max="2000"
                    step="10"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                    className="w-full h-1.5 bg-gray-200 dark:bg-zinc-950 rounded-lg appearance-none cursor-pointer accent-gray-900 dark:accent-white"
                  />
                  <div className="flex justify-between items-center text-[10px] font-bold text-gray-400">
                    <span>$20</span>
                    <span>$2,000</span>
                  </div>
                </div>

                {/* Filter 3.5: Ratings Selector */}
                <div className="space-y-2 border-t border-gray-100 dark:border-zinc-800 pt-4">
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider">Customer Rating</label>
                  <div className="space-y-1.5">
                    {ratingThresholds.map((threshold) => (
                      <div key={threshold.value} className="flex items-center space-x-2">
                        <input
                          type="radio"
                          id={`rating-${threshold.value}`}
                          name="rating-filter"
                          checked={minRating === threshold.value}
                          onChange={() => setMinRating(threshold.value)}
                          className="w-4 h-4 text-blue-600 border-gray-300 dark:border-zinc-800 focus:ring-blue-500 cursor-pointer"
                        />
                        <label htmlFor={`rating-${threshold.value}`} className="text-xs font-semibold text-gray-500 dark:text-zinc-300 flex items-center space-x-1 cursor-pointer select-none">
                          <Star className="w-3.5 h-3.5 fill-current text-yellow-500" />
                          <span>{threshold.label}</span>
                        </label>
                      </div>
                    ))}
                    {minRating !== null && (
                      <button 
                        type="button" 
                        onClick={() => setMinRating(null)}
                        className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                      >
                        Clear rating filter
                      </button>
                    )}
                  </div>
                </div>

                {/* Filter 4: In stock only switch */}
                <div className="flex items-center space-x-2 pt-4 border-t border-gray-100 dark:border-zinc-800">
                  <input
                    type="checkbox"
                    id="stockFilter"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 dark:border-zinc-800 rounded focus:ring-blue-500 cursor-pointer"
                  />
                  <label htmlFor="stockFilter" className="text-xs font-bold text-gray-700 dark:text-gray-300 cursor-pointer select-none">
                    In Stock Only
                  </label>
                </div>

              </div>
            </div>

            {/* 2. Right Catalog Grid Display */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* Sort selector, Layout toggle & Count header */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-gray-200 dark:border-zinc-800 pb-4">
                <div className="text-xs text-gray-400 font-bold uppercase tracking-wider">
                  Showing {sortedProducts.length} of {products.length} products
                </div>

                <div className="flex items-center space-x-4">
                  {/* View Switcher Toggles */}
                  <div className="hidden sm:flex items-center space-x-1.5 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 p-1 rounded-xl shadow-sm">
                    <button
                      onClick={() => setViewMode('grid3')}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        viewMode === 'grid3' ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700'
                      }`}
                      title="3 Columns Grid"
                    >
                      <Grid2X2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('grid4')}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        viewMode === 'grid4' ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700'
                      }`}
                      title="4 Columns Grid"
                    >
                      <Grid3X3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                        viewMode === 'list' ? 'bg-gray-100 dark:bg-zinc-800 text-gray-900 dark:text-white' : 'text-gray-400 hover:text-gray-700'
                      }`}
                      title="Horizontal List"
                    >
                      <List className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Sort by</span>
                    <div className="relative">
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                        className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl px-4 py-2 text-xs font-bold text-gray-800 dark:text-gray-200 pr-8 focus:outline-none focus:border-gray-400 appearance-none shadow-sm cursor-pointer"
                      >
                        <option value="featured">Featured / Popular</option>
                        <option value="priceLow">Price: Low to High</option>
                        <option value="priceHigh">Price: High to Low</option>
                        <option value="rating">Top Customer Rated</option>
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 text-gray-400 absolute right-3 top-2.5 pointer-events-none" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Product list catalog */}
              {sortedProducts.length === 0 ? (
                <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-[28px] p-16 text-center text-gray-400 space-y-4 transition-colors">
                  <p className="font-semibold text-lg text-gray-800 dark:text-gray-200">No matching gadgets found</p>
                  <p className="text-xs text-gray-400 dark:text-gray-400 max-w-xs mx-auto leading-relaxed">
                    We couldn't find any products matching your specific filters. Try loosening your price threshold or clearing filters.
                  </p>
                  <button 
                    onClick={resetFilters} 
                    className="inline-flex items-center space-x-2 bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-zinc-800 text-white dark:text-black rounded-full px-5 py-2.5 font-bold text-xs shadow-md transition cursor-pointer"
                  >
                    <span>Clear Search Filters</span>
                  </button>
                </div>
              ) : (
                <motion.div 
                  layout 
                  className={
                    viewMode === 'grid4' 
                      ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6' 
                      : viewMode === 'grid3'
                        ? 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6'
                        : 'flex flex-col space-y-6'
                  }
                >
                  <AnimatePresence mode="popLayout">
                    {sortedProducts.map((product) => {
                      const hasDiscount = product.discountPercent > 0;
                      return (
                        <motion.div
                          layout
                          key={product.id}
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          transition={{ duration: 0.3 }}
                          className={`bg-white dark:bg-zinc-900 rounded-3xl p-4 border border-gray-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-600 hover:shadow-lg transition duration-300 flex relative text-left ${
                            viewMode === 'list' 
                              ? 'flex-col sm:flex-row sm:items-center gap-6 justify-between' 
                              : 'flex-col justify-between group'
                          }`}
                        >
                          {/* Top Badges */}
                          <div className="absolute top-4 left-4 z-10 flex flex-col space-y-1.5">
                            {hasDiscount && (
                              <span className="text-[10px] font-black bg-red-500 text-white px-2 py-0.5 rounded-md shadow-sm">
                                -{product.discountPercent}% OFF
                              </span>
                            )}
                            {product.badge && (
                              <span className="text-[9px] font-bold uppercase tracking-wider bg-gray-900 dark:bg-zinc-100 text-[#bffd30] dark:text-zinc-950 px-2 py-0.5 rounded-md flex items-center shadow-sm">
                                {product.badge}
                              </span>
                            )}
                          </div>

                          {/* Rating Tag */}
                          <span className="absolute top-4 right-4 z-10 text-[9px] font-bold uppercase tracking-wider bg-gray-900/80 dark:bg-zinc-950/80 backdrop-blur-sm text-yellow-400 px-2 py-0.5 rounded-md flex items-center shadow-sm">
                            <Star className="w-2.5 h-2.5 fill-current mr-0.5" />
                            {product.rating}
                          </span>

                          {/* Product Image Frame */}
                          <Link 
                            href={`/products/${product.id}`} 
                            className={`block overflow-hidden rounded-2xl bg-gray-50/50 dark:bg-zinc-950/30 mb-4 relative flex items-center justify-center shrink-0 ${
                              viewMode === 'list' ? 'h-44 w-full sm:w-48 mb-0' : 'h-48 w-full'
                            }`}
                          >
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-full h-full object-cover transition duration-500 md:group-hover:scale-110"
                            />
                            {product.stock <= 4 && (
                              <span className="absolute bottom-2 left-2 text-[8px] font-bold uppercase tracking-wider bg-orange-100 dark:bg-orange-950/35 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full">
                                {product.stock === 0 ? 'Out of Stock' : `Only ${product.stock} left`}
                              </span>
                            )}
                          </Link>

                          {/* Info segment */}
                          <div className={`flex-1 flex flex-col justify-between ${viewMode === 'list' ? 'py-2' : ''}`}>
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-widest">
                                <span>{product.brand || product.category}</span>
                              </div>
                              
                              <Link href={`/products/${product.id}`}>
                                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition line-clamp-1">
                                  {product.name}
                                </h3>
                              </Link>

                              <p className="text-xs text-gray-400 dark:text-gray-400 line-clamp-2 h-8 font-medium max-w-xl">
                                {product.description}
                              </p>
                            </div>

                            <div className={`flex flex-col gap-3 pt-3 border-t border-gray-100 dark:border-zinc-800 mt-3 ${viewMode === 'list' ? 'max-w-xs' : ''}`}>
                              <div className="flex items-baseline space-x-2">
                                <span className="font-black text-lg text-gray-950 dark:text-white">${product.price}</span>
                                {hasDiscount && product.compareAtPrice && (
                                  <span className="text-xs text-gray-400 line-through">${product.compareAtPrice}</span>
                                )}
                              </div>
                              
                              <button
                                onClick={() => addToCart(product, 1, product.colors[0] || '#000')}
                                disabled={product.stock === 0}
                                className={`w-full py-2.5 rounded-xl transition cursor-pointer text-xs font-extrabold flex items-center justify-center space-x-1.5 ${
                                  product.stock === 0
                                    ? 'bg-gray-100 dark:bg-zinc-800 text-gray-400 dark:text-gray-500 pointer-events-none'
                                    : 'bg-gray-900 hover:bg-blue-600 dark:bg-white dark:hover:bg-blue-600 text-white dark:text-black dark:hover:text-white'
                                }`}
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>Add to Cart</span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              )}
            </div>

          </div>
        )}

      </main>

      {/* Styled Simple Footer */}
      <footer className="border-t border-[#e5e8e1]/60 dark:border-zinc-800 bg-white dark:bg-zinc-950 py-12 px-6 mt-16 text-center text-xs text-gray-400 transition-colors">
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

export default function ShopPage() {
  return (
    <Suspense fallback={
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 bg-[#f7f8f5] dark:bg-zinc-950 text-gray-900 dark:text-white transition-colors duration-300">
        <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
        <p className="text-gray-500 dark:text-gray-400 font-semibold">Loading Catalog...</p>
      </div>
    }>
      <ShopContent />
    </Suspense>
  );
}
