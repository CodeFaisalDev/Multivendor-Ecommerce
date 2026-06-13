'use client';

import React from 'react';
import { useApp } from '@/app/context/AppContext';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export default function CartSheet() {
  const { cart, cartOpen, setCartOpen, updateQuantity, removeFromCart } = useApp();

  const subtotal = cart.reduce((acc, item) => acc + parseFloat(item.price) * item.quantity, 0);
  const tax = subtotal * 0.08; // 8% sales tax
  const total = subtotal + tax;

  const handleCheckoutClick = () => {
    setCartOpen(false);
  };

  return (
    <Sheet open={cartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-md bg-white dark:bg-zinc-900 border-l border-gray-200 dark:border-zinc-800 flex flex-col h-full p-0 shadow-2xl transition-colors duration-300">
        <SheetHeader className="px-6 py-5 border-b border-gray-100 dark:border-zinc-800 flex flex-row items-center justify-between">
          <SheetTitle className="text-xl font-bold flex items-center space-x-2 text-gray-900 dark:text-white">
            <ShoppingBag className="w-5 h-5 text-gray-700 dark:text-gray-300" />
            <span>Your Cart</span>
          </SheetTitle>
        </SheetHeader>

        {cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="bg-gray-50 dark:bg-zinc-950 p-6 rounded-full">
              <ShoppingBag className="w-12 h-12 text-gray-300 dark:text-zinc-700" />
            </div>
            <h3 className="font-semibold text-lg text-gray-800 dark:text-zinc-200">Your cart is empty</h3>
            <p className="text-sm text-gray-400 dark:text-zinc-500 max-w-[250px]">
              Add products from our catalog to get started.
            </p>
            <Button onClick={() => setCartOpen(false)} className="rounded-full bg-gray-900 hover:bg-gray-800 dark:bg-white dark:hover:bg-gray-100 text-white dark:text-black px-6 cursor-pointer">
              Start Shopping
            </Button>
          </div>
        ) : (
          <>
            {/* Cart Items List */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.map((item) => (
                <div key={`${item.id}-${item.color}`} className="flex items-center space-x-4 bg-gray-50/50 dark:bg-zinc-950/20 p-3.5 rounded-2xl border border-gray-100 dark:border-zinc-800 transition hover:shadow-sm">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-16 h-16 rounded-xl object-cover border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900"
                  />
                  <div className="flex-1 min-w-0 text-left">
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white truncate">{item.name}</h4>
                    <div className="flex items-center space-x-2 mt-1">
                      <span
                        className="w-3 h-3 rounded-full border border-gray-300 block shadow-inner"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-[10px] text-gray-500 dark:text-gray-400 capitalize font-bold">Color selected</span>
                    </div>
                    <p className="font-black text-xs text-blue-600 dark:text-blue-400 mt-1.5">${item.price}</p>
                  </div>

                  <div className="flex flex-col items-end space-y-2">
                    <button
                      onClick={() => removeFromCart(item.id, item.color)}
                      className="text-gray-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 transition p-1 cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>

                    <div className="flex items-center bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-full px-1 py-0.5 shadow-sm">
                      <button
                        onClick={() => updateQuantity(item.id, item.color, item.quantity - 1)}
                        className="p-1 text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-full transition cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-black px-2 w-6 text-center select-none text-gray-800 dark:text-gray-200">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQuantity(item.id, item.color, item.quantity + 1)}
                        className="p-1 text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white hover:bg-gray-50 dark:hover:bg-zinc-800 rounded-full transition cursor-pointer"
                        disabled={item.quantity >= item.stock}
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Bottom Summary block */}
            <div className="border-t border-gray-100 dark:border-zinc-800 bg-[#fafbfa] dark:bg-zinc-900/40 p-6 space-y-4 shadow-[0_-8px_30px_rgb(0,0,0,0.02)] transition-colors">
              <div className="space-y-2 text-sm border-b border-gray-200/60 dark:border-zinc-800 pb-4 text-left text-gray-500 dark:text-gray-400 font-semibold">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="text-gray-900 dark:text-white font-extrabold">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Sales Tax (8%)</span>
                  <span className="text-gray-900 dark:text-white font-extrabold">${tax.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-gray-900 dark:text-white pt-2 text-base font-black">
                  <span>Total</span>
                  <span className="text-lg font-black">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Checkout CTAs */}
              <div className="space-y-2.5">
                <Link
                  href="/checkout"
                  onClick={handleCheckoutClick}
                  className="w-full bg-gray-900 hover:bg-blue-600 dark:bg-white dark:hover:bg-blue-600 text-white dark:text-zinc-950 dark:hover:text-white rounded-xl py-3.5 font-bold flex items-center justify-center space-x-2 transition shadow-lg group cursor-pointer text-sm"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4 transition group-hover:translate-x-1" />
                </Link>

                <Link
                  href="/cart"
                  onClick={() => setCartOpen(false)}
                  className="w-full bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-800 hover:bg-gray-50 dark:hover:bg-zinc-700 text-gray-700 dark:text-gray-300 rounded-xl py-3 font-semibold flex items-center justify-center transition cursor-pointer text-xs"
                >
                  <span>View Full Cart</span>
                </Link>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
