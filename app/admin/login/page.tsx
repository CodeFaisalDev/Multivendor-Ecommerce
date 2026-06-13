'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import { useApp } from '@/app/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eye, EyeOff, Loader2, ArrowLeft, Terminal, Shield, KeyRound, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const { user, setUser, fetchUser } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // SEO Page Title
  useEffect(() => {
    document.title = 'Admin Control Portal Login | Nitec';
  }, []);

  // Redirect if already logged in as admin
  useEffect(() => {
    if (user && user.role === 'admin') {
      router.push('/admin');
    }
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      if (data.user.role !== 'admin') {
        throw new Error('Access denied. Administrator privileges required.');
      }

      setUser(data.user);
      await fetchUser();
      router.push('/admin');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col text-slate-100 transition-colors duration-300">
      <Header />

      <main className="flex-1 flex items-center justify-center px-6 py-16 relative overflow-hidden bg-radial from-indigo-950 via-slate-950 to-slate-950">
        {/* Glow Effects */}
        <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-1/3 right-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -z-10"></div>

        <div className="w-full max-w-[440px] bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl transition-all duration-300">
          <div className="space-y-6">
            {/* Header */}
            <div className="space-y-2 text-left">
              <Link href="/" className="inline-flex items-center text-xs font-bold text-slate-400 hover:text-white transition gap-1.5 mb-2 cursor-pointer">
                <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
              </Link>
              <div className="flex items-center space-x-2 text-blue-500">
                <Shield className="w-6 h-6" />
                <span className="text-[10px] font-black uppercase tracking-widest bg-blue-500/10 px-2.5 py-1 rounded-md">
                  Security Gateway
                </span>
              </div>
              <h1 className="text-3xl font-black tracking-tight text-white mt-1">Admin Portal</h1>
              <p className="text-xs text-slate-400 font-semibold leading-relaxed">
                Enter your administrative credentials to access backoffice controls, analytics, and inventories.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-950/20 text-red-400 text-xs font-bold p-3.5 rounded-xl border border-red-950/50 flex items-center gap-2 text-left">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4 text-left">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Admin Email</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <Terminal className="w-4 h-4" />
                  </span>
                  <Input
                    type="email"
                    required
                    placeholder="admin@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 rounded-xl border-slate-800 text-xs bg-slate-950 text-slate-100 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Secret Password</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                    <KeyRound className="w-4 h-4" />
                  </span>
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 pr-10 rounded-xl border-slate-800 text-xs bg-slate-950 text-slate-100 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-500 hover:text-white transition cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-500 text-white py-6 rounded-xl text-xs font-black shadow-lg shadow-blue-500/10 transition cursor-pointer uppercase tracking-widest mt-2"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                ) : (
                  'Authorize Account'
                )}
              </Button>
            </form>

            {/* Footer switcher */}
            <div className="border-t border-slate-800 pt-5 text-center">
              <p className="text-xs text-slate-400 font-semibold">
                Need admin rights?{' '}
                <Link href="/admin/signup" className="text-blue-400 hover:text-blue-300 font-bold underline transition">
                  Create Admin User
                </Link>
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
