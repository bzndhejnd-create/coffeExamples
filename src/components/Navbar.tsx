import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, MapPin, User, CheckCircle2 } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice } from '../data/menuData';

const NAV_LINKS = [
  { label: 'Меню', href: '#menu' },
  { label: 'Акция -10%', href: '#promo' },
  { label: 'О сети', href: '#about' },
  { label: 'Кофейни на карте', href: '#contacts' },
];

export const Navbar: React.FC = () => {
  const { totalItems, totalPrice, openCart } = useCart();
  const { user, openAuthModal } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#111817]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Left: Logo & City Pill */}
        <div className="flex items-center gap-4">
          <a href="#hero" className="flex items-center gap-2.5">
            <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-black overflow-hidden border border-[#6EE7C8]/40 shrink-0">
              <img
                src="/images/monaco-logo.png"
                alt="MONACO COFFEE"
                className="h-full w-full object-cover scale-110"
              />
            </div>
            <div className="leading-tight">
              <span className="block text-sm sm:text-base font-extrabold tracking-wider text-[#111817] uppercase">
                MONACO COFFEE
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[#0A665C]">
                <MapPin className="w-3 h-3" />
                г. Семей • 8 филиалов
              </span>
            </div>
          </a>
        </div>

        {/* Center: Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-[#111817]/75 hover:text-[#0A665C] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Account Button + Cart Button */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => openAuthModal(user ? 'profile' : 'register')}
            className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#F8F8F6] hover:bg-[#111817] text-[#111817] hover:text-white border border-[#111817]/10 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
          >
            <User className="w-4 h-4 text-[#0A665C]" />
            <span className="max-w-[100px] truncate">
              {user ? user.name : 'Войти'}
            </span>
            {user?.verified && (
              <CheckCircle2 className="w-3.5 h-3.5 text-[#0A665C] shrink-0" />
            )}
          </button>

          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={openCart}
            aria-label="Открыть корзину"
            className="flex items-center gap-2 bg-[#0A665C] text-white px-4 sm:px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#074E46] transition-colors shadow-sm cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#6EE7C8]" />
            <span className="hidden xs:inline">
              {totalItems > 0 ? formatPrice(totalPrice) : 'Корзина'}
            </span>
            {totalItems > 0 && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#6EE7C8] text-[#111817] text-xs font-extrabold">
                {totalItems}
              </span>
            )}
          </motion.button>

          <button
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Меню навигации"
            className="lg:hidden p-2 rounded-xl text-[#111817] hover:bg-[#F8F8F6] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden bg-white border-t border-[#111817]/8"
          >
            <nav className="flex flex-col px-5 py-4 gap-3">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-semibold text-[#111817] hover:text-[#0A665C] py-1.5"
                >
                  {link.label}
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
