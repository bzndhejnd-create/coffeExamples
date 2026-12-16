import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Minus, Search, PlusCircle, Check } from 'lucide-react';
import {
  CATEGORY_KZ_MAP,
  MENU_ADDONS,
  MENU_CATEGORIES,
  MENU_ITEMS,
  formatPrice,
} from '../data/menuData';
import { MenuAddon, MenuCategory, MenuItem, MenuVariant } from '../types/menu';
import { buildCartKey, useCart } from '../context/CartContext';
import { usePreferences } from '../context/PreferencesContext';

interface MenuSectionProps {
  activeCategory: MenuCategory | 'Все';
  onCategoryChange: (category: MenuCategory | 'Все') => void;
}

const AddonSvgIcon: React.FC<{ id: MenuAddon['id']; className?: string }> = ({
  id,
  className = 'w-7 h-7',
}) => {
  if (id === 'milk') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path
          d="M11 5h10M12 5v4l-3 5v12a2 2 0 002 2h10a2 2 0 002-2V14l-3-5V5"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M9 17h14" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (id === 'alt-milk') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path
          d="M9 12l4-6h6l4 6v14a2 2 0 01-2 2H11a2 2 0 01-2-2V12z"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M9 12h14M16 6v6M19 6l3-2"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (id === 'extra-shot') {
    return (
      <svg viewBox="0 0 32 32" fill="none" className={className}>
        <path
          d="M7 16h13v5a6 6 0 01-6 6h-1a6 6 0 01-6-6v-5z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M20 18h2.5a2.5 2.5 0 010 5H20M6 27h15"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <ellipse cx="12" cy="9" rx="2.2" ry="3.2" fill="currentColor" />
        <ellipse cx="17" cy="8" rx="2.2" ry="3.2" fill="currentColor" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className}>
      <path
        d="M16 5c0 0-8 10.2-8 16a8 8 0 0016 0c0-5.8-8-16-8-16z"
        fill="currentColor"
      />
    </svg>
  );
};

const ProductCard: React.FC<{ item: MenuItem }> = ({ item }) => {
  const { addToCart, updateQuantity, getItemQuantity } = useCart();
  const { lang, t } = usePreferences();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedAddonIds, setSelectedAddonIds] = useState<MenuAddon['id'][]>([]);

  const activeVariant: MenuVariant | undefined = item.variants?.[selectedVariantIdx];
  const selectedAddons = MENU_ADDONS.filter((a) => selectedAddonIds.includes(a.id));
  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);

  const basePrice = activeVariant?.price ?? item.price;
  const displayPrice = basePrice + addonsTotal;
  const displayVolume = activeVariant?.label ?? item.volume;

  const qty = getItemQuantity(item.id, displayVolume, selectedAddons);
  const cartKey = buildCartKey(item.id, displayVolume, selectedAddons);

  const toggleAddon = (id: MenuAddon['id']) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const title = lang === 'kz' ? item.nameKz : item.name;
  const desc = lang === 'kz' ? item.descriptionKz : item.description;
  const badgeText = lang === 'kz' ? item.badgeKz || item.badge : item.badge;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group bg-white dark:bg-[#16201E] rounded-2xl overflow-hidden border border-[#111817]/8 dark:border-white/10 hover:border-[#0A665C]/40 dark:hover:border-[#6EE7C8]/40 hover:shadow-lg transition-all flex flex-col"
    >
      {/* Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-[#F8F8F6] dark:bg-[#0D1312]">
        <img
          src={item.image}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        {badgeText && (
          <span
            className={`absolute top-3 left-3 text-[11px] font-extrabold px-2.5 py-1 rounded-lg shadow-sm ${
              badgeText.includes('-10%')
                ? 'bg-[#E5A91D] text-[#111817]'
                : 'bg-[#0A665C] text-[#6EE7C8]'
            }`}
          >
            {badgeText}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div className="space-y-2.5">
          <div>
            <div className="flex items-start justify-between gap-2 mb-1">
              <h3 className="text-lg font-extrabold text-[#111817] dark:text-white leading-snug">
                {title}
              </h3>
              {displayVolume && !item.variants && (
                <span className="text-xs font-semibold text-[#111817]/45 dark:text-white/45 shrink-0 pt-0.5">
                  {displayVolume}
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#111817]/65 dark:text-white/65 leading-relaxed line-clamp-2">
              {desc}
            </p>
          </div>

          {/* Size Variants Selector */}
          {item.variants && item.variants.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {item.variants.map((variant, idx) => {
                const isSelected = idx === selectedVariantIdx;
                return (
                  <button
                    key={variant.label}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#111817] dark:bg-[#6EE7C8] text-white dark:text-[#111817]'
                        : 'bg-[#F8F8F6] dark:bg-white/8 text-[#111817]/70 dark:text-white/70 hover:bg-[#0A665C]/10'
                    }`}
                  >
                    {variant.label}
                  </button>
                );
              })}
            </div>
          )}

          {/* Interactive Drink Add-ons (+200 / +450 / +650 / +150 ₸) */}
          {item.allowAddons !== false && (
            <div className="pt-1">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#111817]/45 dark:text-white/45 mb-1.5">
                + {t('Добавки', 'Қоспалар')}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {MENU_ADDONS.map((addon) => {
                  const active = selectedAddonIds.includes(addon.id);
                  const addonLabel =
                    lang === 'kz' ? addon.shortNameKz : addon.shortName;
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon.id)}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] font-bold flex items-center justify-between gap-1 transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0A665C]/12 dark:bg-[#6EE7C8]/18 border-[#0A665C] dark:border-[#6EE7C8] text-[#0A665C] dark:text-[#6EE7C8]'
                          : 'bg-[#F8F8F6] dark:bg-white/5 border-transparent text-[#111817]/70 dark:text-white/70 hover:border-[#0A665C]/30'
                      }`}
                    >
                      <span className="truncate flex items-center gap-1">
                        {active && <Check className="w-3 h-3 shrink-0" />}
                        {addonLabel}
                      </span>
                      <span className="shrink-0 opacity-85">+{addon.price}₸</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Price + Direct Cart Stepper */}
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#111817]/6 dark:border-white/8">
          <div>
            <span className="text-lg font-extrabold text-[#111817] dark:text-white">
              {formatPrice(displayPrice)}
            </span>
            {addonsTotal > 0 && (
              <span className="block text-[10px] font-bold text-[#0A665C] dark:text-[#6EE7C8]">
                {t('с добавками', 'қоспалармен')} (+{addonsTotal} ₸)
              </span>
            )}
          </div>

          {qty === 0 ? (
            <motion.button
              whileTap={{ scale: 0.96 }}
              onClick={() => addToCart(item, activeVariant, selectedAddons)}
              className="px-4 py-2.5 rounded-xl bg-[#0A665C] text-white text-xs sm:text-sm font-bold flex items-center gap-1.5 hover:bg-[#074E46] transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#6EE7C8]" />
              {t('В корзину', 'Себетке')}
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
  const { lang, t } = usePreferences();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory =
      activeCategory === 'Все' || item.category === activeCategory;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      q === '' ||
      item.name.toLowerCase().includes(q) ||
      item.nameKz.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      item.descriptionKz.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const categoriesWithAll: (MenuCategory | 'Все')[] = ['Все', ...MENU_CATEGORIES];

  return (
    <section id="menu" className="py-10 sm:py-14 bg-[#F8F8F6] dark:bg-[#0D1312] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Storefront Header + Search */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0A665C] dark:text-[#6EE7C8]">
              {t('Онлайн-витрина • NEW MENU', 'Онлайн-мәзір • NEW MENU')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111817] dark:text-white mt-1">
              {t('Меню кофейни', 'Кофейня мәзірі')}
            </h2>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-[#111817]/40 dark:text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t(
                'Найти кофе, раф или десерт...',
                'Кофе, раф немесе десерт іздеу...'
              )}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white dark:bg-[#16201E] border border-[#111817]/10 dark:border-white/10 text-sm text-[#111817] dark:text-white placeholder:text-[#111817]/40 dark:placeholder:text-white/40 focus:outline-none focus:border-[#0A665C] dark:focus:border-[#6EE7C8]"
            />
          </div>
        </div>

        {/* Sticky Category Strip */}
        <div className="sticky top-16 sm:top-20 z-30 bg-[#F8F8F6]/95 dark:bg-[#0D1312]/95 backdrop-blur-md py-3 mb-8 -mx-4 px-4 sm:mx-0 sm:px-0 border-b border-[#111817]/6 dark:border-white/8 transition-colors">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
            {categoriesWithAll.map((category) => {
              const isActive = activeCategory === category;
              const catLabel = lang === 'kz' ? CATEGORY_KZ_MAP[category] : category;
              return (
                <button
                  key={category}
                  onClick={() => onCategoryChange(category)}
                  className={`shrink-0 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                    isActive
                      ? 'bg-[#111817] dark:bg-[#6EE7C8] text-white dark:text-[#111817] shadow-sm'
                      : 'bg-white dark:bg-[#16201E] text-[#111817]/75 dark:text-white/75 border border-[#111817]/8 dark:border-white/10 hover:border-[#0A665C]'
                  }`}
                >
                  {catLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Official ДОБАВКИ / ҚОСПАЛАР Card matching Monaco Coffee menu graphic */}
        <div className="mb-8 rounded-3xl bg-[#F4EFE6] dark:bg-[#16201E] border border-[#111817]/10 dark:border-white/10 p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-center gap-2 mb-5">
            <PlusCircle className="w-5 h-5 text-[#111817] dark:text-white" />
            <h3 className="text-base sm:text-lg font-extrabold uppercase tracking-wider text-[#0A665C] dark:text-[#6EE7C8]">
              {t('Добавки к напиткам', 'Сусындарға қоспалар')}
            </h3>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {MENU_ADDONS.map((addon) => (
              <div
                key={addon.id}
                className="flex items-center gap-3.5 bg-white/80 dark:bg-[#0D1312]/70 rounded-2xl p-3.5 border border-[#111817]/6 dark:border-white/8"
              >
                <div className="w-11 h-11 rounded-xl bg-[#0A665C]/10 dark:bg-[#6EE7C8]/12 text-[#0A665C] dark:text-[#6EE7C8] flex items-center justify-center shrink-0">
                  <AddonSvgIcon id={addon.id} />
                </div>
                <div className="leading-snug">
                  <p className="text-xs sm:text-sm font-bold text-[#111817] dark:text-white">
                    {lang === 'kz' ? addon.nameKz : addon.name}
                  </p>
                  <p className="text-sm font-extrabold text-[#0A665C] dark:text-[#6EE7C8] mt-0.5">
                    +{addon.price} {t('тг', '₸')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        {filteredItems.length === 0 ? (
          <div className="bg-white dark:bg-[#16201E] rounded-2xl p-12 text-center border border-[#111817]/8 dark:border-white/10">
            <p className="text-lg font-bold text-[#111817] dark:text-white">
              {t('Ничего не найдено', 'Ештеңе табылмады')}
            </p>
            <p className="text-sm text-[#111817]/60 dark:text-white/60 mt-1">
              {t(
                'Попробуйте изменить запрос или выберите категорию «Все».',
                'Сұранысты өзгертіп көріңіз немесе «Барлығы» санатын таңдаңыз.'
              )}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredItems.map((item) => (
              <ProductCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
