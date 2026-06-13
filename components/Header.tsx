'use client';

import React, { useState } from 'react';
import { useApp } from '@/app/context/AppContext';
import { Search, Heart, ShoppingBag, User, LogOut, Settings, ChevronDown, Sun, Moon, MapPin, Menu } from 'lucide-react';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetClose } from '@/components/ui/sheet';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';

export default function Header() {
  const { user, setUser, cart, setCartOpen, searchQuery, setSearchQuery, theme, toggleTheme } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const [announcementClosed, setAnnouncementClosed] = useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const cartItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  return (
    <>
      {!announcementClosed && (
        <div className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-emerald-600 text-white transition-all duration-300">
          <div className="max-w-[1440px] mx-auto px-6 py-2 text-center text-xs font-bold relative flex items-center justify-center gap-2 w-full">
            <span>🎉 Summer Flash Tech Sale: 15% OFF with coupon <span className="bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded text-[#bffd30] border border-white/10 font-extrabold select-all cursor-pointer transition-colors" title="Click to Copy" onClick={() => {
              navigator.clipboard.writeText('TECHSUMMER15');
              alert('Promo code TECHSUMMER15 copied to clipboard!');
            }}>TECHSUMMER15</span></span>
            <button 
              onClick={() => setAnnouncementClosed(true)} 
              className="absolute right-4 top-1/2 -translate-y-1/2 hover:text-white/80 transition p-1 cursor-pointer font-black text-sm"
              aria-label="Close Announcement"
            >
              &times;
            </button>
          </div>
        </div>
      )}
      <header className="sticky top-0 z-40 w-full bg-[#f7f8f5]/95 dark:bg-zinc-950/95 backdrop-blur-md border-b border-[#e5e8e1]/40 dark:border-zinc-800/40 transition-colors duration-300">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex items-center justify-between w-full">
          {/* Brand Logo */}
          <div className="flex items-center space-x-8 shrink-0">
            <Link href="/" className="flex items-center space-x-2">
              <span className="font-bold text-2xl tracking-tight text-gray-900 dark:text-gray-50 flex items-center transition-colors">
                <span className="bg-gray-900 dark:bg-white text-white dark:text-black w-8 h-8 rounded-lg flex items-center justify-center font-extrabold mr-2 shadow-sm">N</span>
                nitec.
              </span>
            </Link>

            {/* Navigation Links */}
            <nav className="hidden md:flex items-center space-x-4 text-xs font-bold text-gray-500 dark:text-gray-400">
              <Link
                href="/"
                className={`transition-all duration-200 px-3.5 py-1.5 rounded-full ${pathname === '/' ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'}`}
              >
                Home
              </Link>

              {/* Categories Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger className={`flex items-center space-x-1 transition-all duration-200 px-3.5 py-1.5 rounded-full text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 cursor-pointer outline-none font-bold`}>
                  <span>Categories</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-48 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl dark:shadow-2xl p-1.5 z-50 transition-colors">
                  {['Headphones', 'Earbuds', 'Mobile', 'Smartwatch', 'VR Gear', 'Smart Wearables', 'Accessories', 'Audio'].map((cat) => (
                    <DropdownMenuItem key={cat} asChild className="rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer focus:bg-gray-50 dark:focus:bg-zinc-800 transition-colors">
                      <Link href={`/shop?category=${encodeURIComponent(cat)}`} className="block w-full px-3 py-2 text-xs text-gray-700 dark:text-gray-300 font-semibold hover:text-gray-950 dark:hover:text-white">
                        {cat}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                href="/shop"
                className={`transition-all duration-200 px-3.5 py-1.5 rounded-full ${pathname === '/shop' ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'}`}
              >
                Shop
              </Link>

              <Link
                href="/services"
                className={`transition-all duration-200 px-3.5 py-1.5 rounded-full ${pathname === '/services' ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'}`}
              >
                Services
              </Link>

              <Link
                href="/about"
                className={`transition-all duration-200 px-3.5 py-1.5 rounded-full ${pathname === '/about' ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'}`}
              >
                About
              </Link>

              <Link
                href="/contact"
                className={`transition-all duration-200 px-3.5 py-1.5 rounded-full ${pathname === '/contact' ? 'bg-gray-900 dark:bg-white text-white dark:text-black shadow-sm' : 'text-gray-500 hover:text-gray-900 dark:hover:text-gray-100'}`}
              >
                Contact
              </Link>

              {user?.role === 'admin' && (
                <Link
                  href="/admin"
                  className={`transition-all duration-200 px-3.5 py-1.5 rounded-full text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/20 font-bold`}
                >
                  Admin Panel
                </Link>
              )}
            </nav>
          </div>

          {/* Search Bar */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-xs lg:max-w-md mx-4 relative hidden sm:block">
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#fcfdfa] dark:bg-zinc-900 border border-[#e5e8e1] dark:border-zinc-800 rounded-full py-2 pl-4 pr-10 text-xs text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-gray-400 dark:focus:border-zinc-600 focus:ring-1 focus:ring-gray-300 dark:focus:ring-zinc-700 transition shadow-inner"
              />
              <button type="submit" className="absolute right-1.5 top-1.5 bg-gray-900 dark:bg-zinc-800 hover:bg-gray-800 dark:hover:bg-zinc-700 text-white rounded-full p-1 transition">
                <Search className="w-3 h-3" />
              </button>
            </div>
          </form>

          {/* Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Theme Toggle Button */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-full hover:bg-white dark:hover:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white transition border border-transparent hover:border-gray-200 dark:hover:border-zinc-800 shadow-sm md:shadow-none"
              aria-label="Toggle Theme"
            >
              {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Wishlist Placeholder */}
            <button className="hidden sm:flex p-2.5 rounded-full hover:bg-white dark:hover:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white transition border border-transparent hover:border-gray-200 dark:hover:border-zinc-800">
              <Heart className="w-5 h-5" />
            </button>

            {/* Cart Icon with Badge */}
            <button
              onClick={() => setCartOpen(true)}
              className="p-2.5 rounded-full hover:bg-white dark:hover:bg-zinc-900 text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white transition border border-transparent hover:border-gray-200 dark:hover:border-zinc-800 relative"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md animate-pulse">
                  {cartItemsCount}
                </span>
              )}
            </button>

            {/* User Account / Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden sm:flex p-2.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white transition border border-gray-200 dark:border-zinc-800 shadow-sm items-center justify-center cursor-pointer">
                  <User className="w-5 h-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl dark:shadow-2xl p-2 transition-colors">
                {user ? (
                  <>
                    <DropdownMenuLabel className="px-3 py-2 text-xs text-gray-500 dark:text-gray-400 font-semibold truncate">
                      Logged in as: <span className="block font-medium text-gray-800 dark:text-gray-200 mt-0.5">{user.email}</span>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-gray-100 dark:bg-zinc-800 my-1" />
                    
                    {user.role === 'admin' && (
                      <DropdownMenuItem asChild className="rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer">
                        <Link href="/admin" className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                          <Settings className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                          Admin Dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    
                    <DropdownMenuItem asChild className="rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer">
                      <Link href="/track-order" className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                        <MapPin className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                        Track Order
                      </Link>
                    </DropdownMenuItem>
                    
                    <DropdownMenuItem
                      onClick={handleLogout}
                      className="rounded-xl text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 focus:bg-red-50 dark:focus:bg-red-950/20 cursor-pointer flex items-center px-3 py-2 text-sm font-medium"
                    >
                      <LogOut className="w-4 h-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </>
                ) : (
                  <>
                    <DropdownMenuLabel className="px-3 py-2 text-sm text-gray-900 dark:text-gray-50 font-bold">Welcome guest</DropdownMenuLabel>
                    <DropdownMenuSeparator className="bg-gray-100 dark:bg-zinc-800 my-1" />
                    <DropdownMenuItem asChild className="rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer">
                      <Link href="/login" className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                        Sign In
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild className="rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer">
                      <Link href="/signup" className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                        Create Account
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator className="bg-gray-100 dark:bg-zinc-800 my-1" />
                    <DropdownMenuItem asChild className="rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 cursor-pointer">
                      <Link href="/track-order" className="flex items-center px-3 py-2 text-sm text-gray-700 dark:text-gray-300 font-medium">
                        <MapPin className="w-4 h-4 mr-2 text-gray-500 dark:text-gray-400" />
                        Track Order
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Menu Toggle */}
            <div className="md:hidden flex items-center">
              <Sheet>
                <SheetTrigger asChild>
                  <button className="p-2.5 rounded-full bg-white dark:bg-zinc-900 hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-700 dark:text-gray-300 hover:text-gray-950 dark:hover:text-white transition border border-gray-200 dark:border-zinc-800 shadow-sm flex items-center justify-center cursor-pointer">
                    <Menu className="w-5 h-5" />
                  </button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[85vw] sm:w-[350px] bg-white dark:bg-zinc-950 border-r border-[#e5e8e1]/60 dark:border-zinc-800 p-0 flex flex-col">
                  <SheetHeader className="p-6 border-b border-[#e5e8e1]/60 dark:border-zinc-800 flex flex-row items-center space-x-2">
                    <span className="bg-gray-900 dark:bg-white text-white dark:text-black w-8 h-8 rounded-lg flex items-center justify-center font-extrabold shadow-sm">N</span>
                    <SheetTitle className="font-bold text-2xl tracking-tight text-gray-900 dark:text-gray-50 m-0">nitec.</SheetTitle>
                  </SheetHeader>
                  
                  <div className="flex-1 overflow-y-auto p-6 space-y-8">
                    {/* Mobile Search */}
                    <form onSubmit={(e) => { handleSearchSubmit(e); document.body.click(); }} className="relative">
                      <input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#fcfdfa] dark:bg-zinc-900 border border-[#e5e8e1] dark:border-zinc-800 rounded-xl py-3 pl-4 pr-10 text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:border-gray-400 focus:ring-1 focus:ring-gray-300 transition"
                      />
                      <button type="submit" className="absolute right-2 top-2 bg-gray-900 dark:bg-zinc-800 text-white rounded-lg p-1.5 transition">
                        <Search className="w-4 h-4" />
                      </button>
                    </form>

                    {/* Mobile Navigation Links */}
                    <nav className="flex flex-col space-y-4">
                      <SheetClose asChild>
                        <Link href="/" className="text-lg font-bold text-gray-900 dark:text-white">Home</Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/shop" className="text-lg font-bold text-gray-900 dark:text-white">Shop</Link>
                      </SheetClose>
                      <div className="pl-4 border-l-2 border-gray-100 dark:border-zinc-800 flex flex-col space-y-3 my-2">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Categories</p>
                        {['Headphones', 'Earbuds', 'Mobile', 'Smartwatch', 'VR Gear', 'Accessories'].map((cat) => (
                          <SheetClose asChild key={cat}>
                            <Link href={`/shop?category=${encodeURIComponent(cat)}`} className="text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white">
                              {cat}
                            </Link>
                          </SheetClose>
                        ))}
                      </div>
                      <SheetClose asChild>
                        <Link href="/services" className="text-lg font-bold text-gray-900 dark:text-white">Services</Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/about" className="text-lg font-bold text-gray-900 dark:text-white">About</Link>
                      </SheetClose>
                      <SheetClose asChild>
                        <Link href="/contact" className="text-lg font-bold text-gray-900 dark:text-white">Contact</Link>
                      </SheetClose>
                    </nav>

                    {/* Mobile Account Section */}
                    <div className="border-t border-[#e5e8e1]/60 dark:border-zinc-800 pt-6">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Account</p>
                      {user ? (
                        <div className="space-y-4">
                          <div className="flex items-center space-x-3 text-sm font-medium text-gray-900 dark:text-white">
                            <User className="w-5 h-5 text-gray-500" />
                            <span className="truncate">{user.email}</span>
                          </div>
                          {user.role === 'admin' && (
                            <SheetClose asChild>
                              <Link href="/admin" className="flex items-center space-x-3 text-sm font-medium text-blue-600 dark:text-blue-400">
                                <Settings className="w-5 h-5" />
                                <span>Admin Dashboard</span>
                              </Link>
                            </SheetClose>
                          )}
                          <SheetClose asChild>
                            <Link href="/track-order" className="flex items-center space-x-3 text-sm font-medium text-gray-700 dark:text-gray-300">
                              <MapPin className="w-5 h-5" />
                              <span>Track Order</span>
                            </Link>
                          </SheetClose>
                          <SheetClose asChild>
                            <button onClick={handleLogout} className="flex items-center space-x-3 text-sm font-medium text-red-600 w-full text-left">
                              <LogOut className="w-5 h-5" />
                              <span>Sign Out</span>
                            </button>
                          </SheetClose>
                        </div>
                      ) : (
                        <div className="flex flex-col space-y-3">
                          <SheetClose asChild>
                            <Link href="/login" className="bg-gray-900 dark:bg-white text-white dark:text-black font-bold py-3 rounded-xl text-center shadow-sm">
                              Sign In
                            </Link>
                          </SheetClose>
                          <SheetClose asChild>
                            <Link href="/signup" className="bg-[#f7f8f5] dark:bg-zinc-900 text-gray-900 dark:text-white border border-gray-200 dark:border-zinc-800 font-bold py-3 rounded-xl text-center">
                              Create Account
                            </Link>
                          </SheetClose>
                        </div>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
