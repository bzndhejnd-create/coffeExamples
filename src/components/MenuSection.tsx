import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Search, Sparkles } from 'lucide-react';
import { MENU_ADDONS, MENU_CATEGORIES, MENU_ITEMS, formatPrice } from '../data/menuData';
import { MenuCategory, MenuItem, MenuVariant } from '../types/menu';
import { buildCartKey, useCart } from '../context/CartContext';

interface MenuSectionProps {
  activeCategory: MenuCategory | 'Все';
  onCategoryChange: (category: MenuCategory | 'Все') => void;
}

const ProductCard: React.FC<{ item: MenuItem }> = ({ item }) => {
  const { addToCart, updateQuantity, getItemQuantity } = useCart();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);

  const activeVariant: MenuVariant | undefined = item.variants?.[selectedVariantIdx];
  const displayPrice = activeVariant?.price ?? item.price;
  const displayVolume = activeVariant?.label ?? item.volume;
  const qty = getItemQuantity(item.id, displayVolume);
  const cartKey = buildCartKey(item.id, displayVolume);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group bg-white rounded-2xl overflow-hidden border border-[#111817]/8 hover:border-[#0A665C]/30 hover:shadow-lg transition-all flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F8F8F6]">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {item.badge && (
          <span
            className={`absolute top-3 left-3 text-[11px] font-extrabold px-2.5 py-1 rounded-lg shadow-sm ${
              item.badge.includes('-10%')
                ? 'bg-[#E5A91D] text-[#111817]'
                : 'bg-[#0A665C] text-[#6EE7C8]'
            }`}
          >
            {item.badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <h3 className="text-lg font-extrabold text-[#111817] leading-snug">
              {item.name}
            </h3>
            {displayVolume && !item.variants && (
              <span className="text-xs font-semibold text-[#111817]/45 shrink-0 pt-0.5">
                {displayVolume}
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-[#111817]/65 leading-relaxed line-clamp-2">
            {item.description}
          </p>

          {/* Size Variants Selector (bbcoffee.kz style) */}
          {item.variants && item.variants.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {item.variants.map((variant, idx) => {
                const isSelected = idx === selectedVariantIdx;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#111817] text-white'
                        : 'bg-[#F8F8F6] text-[#111817]/70 hover:bg-[#0A665C]/10'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Price + Direct Cart Stepper */}
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#111817]/6">
          <span className="text-lg font-extrabold text-[#111817]">
            {formatPrice(displayPrice)}
          </span>

          {qty === 0 ? (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => addToCart(item, activeVariant)}
              className="px-4 py-2.5 rounded-xl bg-[#0A665C] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:bg-[#074E46] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#6EE7C8]" />
              В корзину
            </motion.button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-[#0A665C] text-white rounded-xl p-1">
              <button
                onClick={() => updateQuantity(cartKey, qty - 1)}
                aria-label="Уменьшить количество"
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-extrabold min-w-[18px] text-center">
                {qty}
              </span>
              <button
                onClick={() => updateQuantity(cartKey, qty + 1)}
                aria-label="Увеличить количество"
                className="w-7 h-7 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export const MenuSection: React.FC<MenuSectionProps> = ({
  activeCategory,
  onCategoryChange,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory =
      activeCategory === 'Все' || item.category === activeCategory;
    const matchesSearch =
      searchQuery.trim() === '' ||
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const categoriesWithAll: (MenuCategory | 'Все')[] = ['Все', ...MENU_CATEGORIES];

  return (
    <section id="menu" className="py-10 sm:py-14 bg-[#F8F8F6]">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Storefront Header + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0A665C]">
              Онлайн-витрина • NEW MENU
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111817] mt-1">
              Меню кофейни
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#111817]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Найти кофе, раф или десерт..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#111817]/10 text-sm text-[#111817] placeholder:text-[#111817]/40 focus:outline-none focus:border-[#0A665C]"
            />
          </div>
        </div>

        {/* Sticky Category Strip (bbcoffee.kz style) */}
        <div className="sticky top-16 sm:top-20 z-30 bg-[#F8F8F6]/95 backdrop-blur-md py-3 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-[#111817]/6">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {categoriesWithAll.map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  onClick={() => onCategoryChange(category)}
                  className={`shrink-0 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#111817] text-white shadow-sm'
                      : 'bg-white text-[#111817]/75 border border-[#111817]/8 hover:border-[#0A665C]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-[#111817]/8">
            <p className="text-lg font-bold text-[#111817]">Ничего не найдено</p>
            <p className="text-sm text-[#111817]/60 mt-1">
              Попробуйте изменить запрос или выберите категорию «Все».
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredItems.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}

        {/* Add-ons Bar */}
        <div className="mt-10 bg-white rounded-2xl p-6 border border-[#111817]/8 shadow-sm">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0A665C]/10 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-[#0A665C]" />
              </div>
              <div>
                <h3 className="text-lg font-extrabold text-[#111817]">
                  Добавки к любому напитку
                </h3>
                <p className="text-xs text-[#111817]/60">
                  Укажите пожелания в комментарии при оформлении заказа
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1 md:max-w-2xl">
              {MENU_ADDONS.map((addon) => (
                <div
                  key={addon.id}
                  className="bg-[#F8F8F6] rounded-xl px-4 py-2.5 border border-[#111817]/6 flex items-center justify-between gap-2"
                >
                  <span className="text-xs font-semibold text-[#111817]/80">
                    {addon.name}
                  </span>
                  <span className="text-xs font-extrabold text-[#0A665C] shrink-0">
                    +{formatPrice(addon.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
