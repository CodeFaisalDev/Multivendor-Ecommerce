'use client';

import React, { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if intro loader has already been shown in this session
    const introShown = sessionStorage.getItem('nitec_intro_shown');
    if (introShown) {
      setLoading(false);
    } else {
      const timer = setTimeout(() => {
        setLoading(false);
        sessionStorage.setItem('nitec_intro_shown', 'true');
      }, 2400); // Intro lasts 2.4 seconds
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <>
      <AnimatePresence mode="wait">
        {loading && (
          <motion.div
            key="intro-loader"
            initial={{ opacity: 1 }}
            exit={{ 
              y: '-100%', 
              opacity: 0,
              transition: { duration: 0.8, ease: [0.76, 0, 0.24, 1] } 
            }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0f100e] text-white overflow-hidden"
          >
            {/* Ambient Background Glows */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-[120px] animate-pulse" />

            <div className="text-center z-10 flex flex-col items-center">
              {/* Logo Icon Animation */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-16 h-16 bg-white text-black font-extrabold text-4xl rounded-2xl flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(255,255,255,0.15)]"
              >
                N
              </motion.div>

              {/* Title Animation */}
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                className="text-3xl font-extrabold tracking-tight text-white uppercase"
              >
                nitec<span className="text-emerald-400">.</span>
              </motion.h1>

              {/* Subtitle/Status Animation */}
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.6 }}
                transition={{ delay: 0.7, duration: 0.5 }}
                className="text-xs tracking-[0.25em] uppercase text-gray-400 mt-2 font-medium"
              >
                Premium Gadgets Store
              </motion.p>

              {/* Progress Line */}
              <div className="w-40 h-[2px] bg-gray-800 mt-8 rounded-full overflow-hidden relative">
                <motion.div
                  initial={{ left: '-100%' }}
                  animate={{ left: '100%' }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute top-0 bottom-0 w-1/2 bg-gradient-to-r from-blue-500 to-emerald-400"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Content with transition wrapper */}
      <div className="flex-1 flex flex-col min-h-screen">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.215, 0.61, 0.355, 1] }}
          className="flex-1 flex flex-col"
        >
          {children}
        </motion.div>
      </div>
    </>
  );
}
