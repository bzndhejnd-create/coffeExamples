import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Menu, X, MapPin, Sun, Moon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';
import { formatPrice } from '../data/menuData';

export const Navbar: React.FC = () => {
  const { totalItems, totalPrice, openCart } = useCart();
  const { lang, setLang, theme, toggleTheme, t } = usePreferences();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { label: t('Меню', 'Мәзір'), href: '#menu' },
    { label: t('Акция -10%', 'Науқан -10%'), href: '#promo' },
    { label: t('О сети', 'Біз туралы'), href: '#about' },
    { label: t('Кофейни на карте', 'Филиалдар картасы'), href: '#contacts' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#131B1A]/95 backdrop-blur-md border-b border-[#111817]/8 dark:border-white/10 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-3">
        {/* Left: Logo & City Pill */}
        <a href="#hero" className="flex items-center gap-2.5 shrink-0">
          <div className="h-10 w-10 sm:h-11 sm:w-11 rounded-xl bg-black overflow-hidden border border-[#6EE7C8]/40 shrink-0">
            <img
              src="/images/monaco-logo.png"
              alt="MONACO COFFEE"
              className="h-full w-full object-cover scale-110"
            />
          </div>
          <div className="leading-tight">
            <span className="block text-sm sm:text-base font-extrabold tracking-wider text-[#111817] dark:text-white uppercase">
              MONACO COFFEE
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-medium text-[#0A665C] dark:text-[#6EE7C8]">
              <MapPin className="w-3 h-3" />
              {t('г. Семей • 8 филиалов', 'Семей қ. • 8 филиал')}
            </span>
          </div>
        </a>

        {/* Center: Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-[#111817]/75 dark:text-white/75 hover:text-[#0A665C] dark:hover:text-[#6EE7C8] transition-colors"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Right: Language RU/KZ + Theme Light/Dark + Cart */}
        <div className="flex items-center gap-2">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center bg-[#F8F8F6] dark:bg-white/10 p-1 rounded-xl border border-[#111817]/8 dark:border-white/10"
          >
            <button
              type="button"
              onClick={() => setLang('ru')}
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                lang === 'ru'
                  ? 'bg-[#111817] dark:bg-[#6EE7C8] text-white dark:text-[#111817]'
                  : 'text-[#111817]/65 dark:text-white/70 hover:text-[#111817] dark:hover:text-white'
              }`}
            >
              RU
            </button>
            <button
              type="button"
              onClick={() => setLang('kz')}
              className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition-colors cursor-pointer ${
                lang === 'kz'
                  ? 'bg-[#111817] dark:bg-[#6EE7C8] text-white dark:text-[#111817]'
                  : 'text-[#111817]/65 dark:text-white/70 hover:text-[#111817] dark:hover:text-white'
              }`}
            >
              KZ
            </button>
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            title={
              theme === 'light'
                ? t('Включить тёмную тему', 'Қараңғы тақырып')
                : t('Включить светлую тему', 'Жарық тақырып')
            }
            aria-label="Переключить тему"
            className="p-2.5 rounded-xl bg-[#F8F8F6] dark:bg-white/10 text-[#111817] dark:text-[#6EE7C8] border border-[#111817]/8 dark:border-white/10 hover:border-[#0A665C] transition-colors cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-4 h-4" />
            ) : (
              <Sun className="w-4 h-4" />
            )}
          </button>

          {/* Cart Button */}
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={openCart}
            aria-label={t('Открыть корзину', 'Себетті ашу')}
            className="flex items-center gap-2 bg-[#0A665C] text-white px-3.5 sm:px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-[#074E46] transition-colors shadow-sm cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-[#6EE7C8]" />
            <span className="hidden sm:inline">
              {totalItems > 0 ? formatPrice(totalPrice) : t('Корзина', 'Себет')}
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
            className="lg:hidden p-2 rounded-xl text-[#111817] dark:text-white hover:bg-[#F8F8F6] dark:hover:bg-white/10 transition-colors cursor-pointer"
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
            className="lg:hidden overflow-hidden bg-white dark:bg-[#131B1A] border-t border-[#111817]/8 dark:border-white/10"
          >
            <nav className="flex flex-col px-5 py-4 gap-3">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="text-base font-semibold text-[#111817] dark:text-white hover:text-[#0A665C] dark:hover:text-[#6EE7C8] py-1.5"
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
