'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useApp } from '@/app/context/AppContext';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { 
  Package, 
  Image as ImageIcon, 
  ShoppingBag, 
  Users, 
  Flame, 
  Zap, 
  TrendingUp, 
  Clock, 
  Globe, 
  Sun, 
  Moon, 
  LogOut, 
  Shield, 
  Loader2,
  Lock,
  Menu,
  X,
  Settings
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
        <p className="text-gray-500 dark:text-gray-400 font-semibold">Loading Nitec Control...</p>
      </div>
    }>
      <AdminLayoutContent>{children}</AdminLayoutContent>
    </Suspense>
  );
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { user, fetchUser, theme, toggleTheme, setUser } = useApp();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTabParam = searchParams.get('tab') || 'products';

  const [authChecking, setAuthChecking] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Counts for sidebar badges
  const [counts, setCounts] = useState({
    products: 0,
    banners: 0,
    orders: 0,
    users: 0,
    hotProduct: 0,
    specialEvent: 0
  });

  const isAuthPage = pathname === '/admin/login' || pathname === '/admin/signup';

  // Perform security checks on mount
  useEffect(() => {
    async function checkAuth() {
      await fetchUser();
      setAuthChecking(false);
    }
    checkAuth();
  }, [pathname]);

  // Load badge counts dynamically if user is admin
  useEffect(() => {
    if (user && user.role === 'admin' && !isAuthPage) {
      async function loadCounts() {
        try {
          const [prodRes, banRes, ordRes, usrRes, hotRes, evtRes] = await Promise.all([
            fetch('/api/products'),
            fetch('/api/banners'),
            fetch('/api/admin/orders'),
            fetch('/api/admin/users'),
            fetch('/api/hot-product'),
            fetch('/api/special-events')
          ]);
          
          const prodData = await prodRes.json();
          const banData = await banRes.json();
          const ordData = await ordRes.json();
          const usrData = await usrRes.json();
          const hotData = await hotRes.json();
          const evtData = await evtRes.json();

          setCounts({
            products: prodData.products?.length || 0,
            banners: banData.banners?.length || 0,
            orders: ordData.orders?.length || 0,
            users: usrData.users?.length || 0,
            hotProduct: hotData.hotProducts?.length || 0,
            specialEvent: evtData.specialEvents?.length || 0
          });
        } catch (err) {
          console.error('Failed to fetch admin dashboard counts:', err);
        }
      }
      loadCounts();
    }
  }, [user, pathname, searchParams]);

  // Handle administrator logout POST request
  const handleLogout = async () => {
    if (!confirm('Log out from administrator portal?')) return;
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        setUser(null);
        router.push('/');
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
        <p className="text-gray-500 dark:text-gray-400 font-semibold">Authorizing Nitec Control...</p>
      </div>
    );
  }

  // Not logged in or role !== admin
  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col items-center justify-center px-6 py-12 text-center">
        <div className="bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl p-8 max-w-sm w-full space-y-6 shadow-md">
          <div className="mx-auto bg-amber-50 dark:bg-amber-950/20 w-14 h-14 rounded-full flex items-center justify-center text-amber-600 border border-amber-100 dark:border-amber-900/50">
            <Lock className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="font-black text-lg text-gray-900 dark:text-white">Admin Privileges Required</h2>
            <p className="text-xs text-gray-500 dark:text-gray-450 font-semibold leading-relaxed">
              You must log in with an administrator account to view backoffice analytics and manage resources.
            </p>
          </div>
          
          <div className="pt-2 flex flex-col space-y-2">
            <Link 
              href="/admin/login"
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white text-xs font-black rounded-xl transition cursor-pointer shadow block text-center uppercase tracking-wider"
            >
              Log In to Admin Portal
            </Link>
            <Link href="/" className="text-xs font-bold text-gray-500 hover:text-gray-950 transition block mt-2">
              Return to Shop homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Define sidebar items
  const sidebarItems = [
    { id: 'products', label: 'Products', icon: Package, count: counts.products, path: '/admin?tab=products', matches: () => pathname === '/admin' && activeTabParam === 'products' || pathname.startsWith('/admin/products') },
    { id: 'banners', label: 'Hero Banners', icon: ImageIcon, count: counts.banners, path: '/admin?tab=banners', matches: () => pathname === '/admin' && activeTabParam === 'banners' },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: counts.orders, path: '/admin?tab=orders', matches: () => pathname === '/admin' && activeTabParam === 'orders' },
    { id: 'users', label: 'Users', icon: Users, count: counts.users, path: '/admin?tab=users', matches: () => pathname === '/admin' && activeTabParam === 'users' },
    { id: 'hotProduct', label: 'Hot Product', icon: Flame, count: counts.hotProduct, path: '/admin?tab=hotProduct', matches: () => pathname === '/admin' && activeTabParam === 'hotProduct' },
    { id: 'specialEvent', label: 'Special Event', icon: Zap, count: counts.specialEvent, path: '/admin?tab=specialEvent', matches: () => pathname === '/admin' && activeTabParam === 'specialEvent' },
    { id: 'business', label: 'Business Management', icon: TrendingUp, path: '/admin/business', matches: () => pathname.startsWith('/admin/business') },
    { id: 'history', label: 'Monthly History', icon: Clock, path: '/admin/history', matches: () => pathname.startsWith('/admin/history') },
    { id: 'settings', label: 'Settings', icon: Settings, path: '/admin?tab=settings', matches: () => pathname === '/admin' && activeTabParam === 'settings' }
  ];

  return (
    <div className="min-h-screen bg-[#f7f8f5] dark:bg-zinc-950 flex flex-col lg:flex-row text-[#1c1d1a] dark:text-zinc-100 transition-colors duration-300">
      
      {/* Mobile Top Header (only visible on small viewports) */}
      <header className="lg:hidden sticky top-0 w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-[#e5e8e1]/60 dark:border-zinc-800 px-6 py-4 flex items-center justify-between z-30 transition-colors duration-300">
        <div className="flex items-center space-x-2.5">
          <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          <span className="font-extrabold text-sm tracking-tight text-gray-900 dark:text-white uppercase">Nitec Admin</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 bg-gray-50 dark:bg-zinc-800 rounded-xl border border-gray-200 dark:border-zinc-700 text-gray-600 dark:text-gray-300"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Mobile Slideout Navigation Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)}>
          <div 
            className="w-[280px] h-full bg-white dark:bg-zinc-900 p-6 flex flex-col space-y-6 animate-in slide-in-from-left duration-250 border-r dark:border-zinc-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-3 pb-5 border-b border-[#e5e8e1]/60 dark:border-zinc-800">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span className="text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-md">
                  Admin Control
                </span>
              </div>
              <h2 className="text-base font-black tracking-tight text-gray-900 dark:text-white">Admin Console</h2>
              <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-semibold truncate">{user.email}</p>
            </div>

            <nav className="flex-1 flex flex-col space-y-1">
              {sidebarItems.map((item) => {
                const IconComp = item.icon;
                const isActive = item.matches();
                return (
                  <Link
                    key={item.id}
                    href={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3.5 py-2.5 text-xs font-bold rounded-xl flex items-center justify-between transition-all duration-200 ${
                      isActive
                        ? 'bg-blue-600 text-white font-black shadow-sm'
                        : 'text-gray-500 dark:text-zinc-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <div className="flex items-center space-x-2.5">
                      <IconComp className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.count !== undefined && (
                      <span className={`text-[9px] px-1.5 py-0.5 rounded-md font-extrabold ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-zinc-800'}`}>
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}
            </nav>

            <div className="pt-5 border-t border-[#e5e8e1]/60 dark:border-zinc-800 flex flex-col space-y-2">
              <button 
                onClick={toggleTheme} 
                className="w-full flex items-center justify-center gap-2 rounded-xl text-xs font-extrabold py-3 border border-[#e5e8e1]/80 dark:border-zinc-800 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 hover:text-gray-950 dark:hover:text-white transition duration-200 h-10 cursor-pointer"
              >
                {theme === 'dark' ? (
                  <>
                    <Sun className="w-4 h-4 text-amber-500" />
                    <span>Light Theme</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-indigo-500" />
                    <span>Dark Theme</span>
                  </>
                )}
              </button>
              <Link href="/" onClick={() => setMobileMenuOpen(false)} className="w-full">
                <button 
                  className="w-full flex items-center justify-center gap-2 rounded-xl text-xs font-extrabold py-3 border border-[#e5e8e1]/80 dark:border-zinc-800 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 hover:text-gray-955 dark:hover:text-white transition duration-200 h-10 cursor-pointer"
                >
                  <Globe className="w-4 h-4" />
                  <span>Go to Website</span>
                </button>
              </Link>
              <button 
                onClick={handleLogout} 
                className="w-full bg-red-50 hover:bg-red-100 dark:bg-red-955/20 dark:hover:bg-red-955/40 text-red-600 dark:text-red-400 rounded-xl text-xs font-extrabold py-3 border border-transparent flex items-center justify-center gap-2 transition duration-200 h-10 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Desktop Left Sidebar (visible on large screen viewports) */}
      <aside className="hidden lg:flex lg:w-[290px] xl:w-[320px] shrink-0 border-r border-[#e5e8e1]/60 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex-col h-screen sticky top-0 p-6 z-10 transition-colors duration-300 overflow-y-auto scrollbar-none">
        
        {/* Profile/Identity details */}
        <div className="space-y-3 pb-6 border-b border-[#e5e8e1]/60 dark:border-zinc-800 text-left">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            <span className="text-[10px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-600 dark:text-blue-400 px-2.5 py-1 rounded-md">
              Admin Terminal
            </span>
          </div>
          <div className="text-left">
            <h2 className="text-xl font-black tracking-tight text-gray-900 dark:text-white">Nitec Control</h2>
            <p className="text-[10px] text-gray-400 dark:text-zinc-500 font-semibold truncate" title={user.email}>
              {user.email}
            </p>
          </div>
        </div>

        {/* Tab navigators link buttons */}
        <nav className="flex-1 flex flex-col space-y-1.5 pt-6 text-left">
          {sidebarItems.map((item) => {
            const IconComp = item.icon;
            const isActive = item.matches();
            return (
              <Link
                key={item.id}
                href={item.path}
                className={`px-4 py-3 text-xs font-bold rounded-xl flex items-center justify-between transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/10 font-black'
                    : 'text-gray-500 dark:text-zinc-400 hover:text-gray-950 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <IconComp className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400 dark:text-zinc-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.count !== undefined && (
                  <span className={`text-[10px] px-2 py-0.5 rounded-md font-black ${isActive ? 'bg-white/20 text-white' : 'bg-gray-100 dark:bg-zinc-800 text-gray-500 dark:text-zinc-400'}`}>
                    {item.count}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar utility block */}
        <div className="pt-6 border-t border-[#e5e8e1]/60 dark:border-zinc-800 flex flex-col space-y-2">
          
          {/* Theme Switcher Button */}
          <button 
            onClick={toggleTheme} 
            className="w-full flex items-center justify-center gap-2 rounded-xl text-xs font-extrabold py-3 border border-[#e5e8e1]/80 dark:border-zinc-800 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 hover:text-gray-955 dark:hover:text-white transition duration-200 h-10 cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-500" />
                <span>Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-indigo-500" />
                <span>Dark Mode</span>
              </>
            )}
          </button>

          {/* Go to Website Home */}
          <Link href="/" className="w-full">
            <button 
              className="w-full flex items-center justify-center gap-2 rounded-xl text-xs font-extrabold py-3 border border-[#e5e8e1]/80 dark:border-zinc-800 bg-transparent hover:bg-gray-50 dark:hover:bg-zinc-800 text-gray-700 dark:text-zinc-300 hover:text-gray-955 dark:hover:text-white transition duration-200 h-10 cursor-pointer"
            >
              <Globe className="w-4 h-4" />
              <span>Go to Website</span>
            </button>
          </Link>

          {/* Logout Button */}
          <button 
            onClick={handleLogout} 
            className="w-full bg-red-50 hover:bg-red-105 dark:bg-red-955/20 dark:hover:bg-red-955/45 text-red-600 dark:text-red-400 rounded-xl text-xs font-extrabold py-3 border border-transparent flex items-center justify-center gap-2 transition duration-200 h-10 cursor-pointer"
          >
            <LogOut className="w-4 h-4 animate-pulse" />
            <span>Sign Out Control</span>
          </button>
        </div>

      </aside>

      {/* Main Administrative viewport panel right-side content */}
      <main className="flex-1 w-full p-6 lg:p-8 overflow-x-hidden min-h-screen flex flex-col">
        <Suspense fallback={
          <div className="flex flex-col items-center justify-center space-y-4 py-20 flex-1">
            <Loader2 className="w-10 h-10 animate-spin text-gray-800 dark:text-white" />
          </div>
        }>
          {children}
        </Suspense>
      </main>

    </div>
  );
}
