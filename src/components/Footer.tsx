import React from 'react';
import { SEMEY_BRANCHES } from '../data/menuData';
import { usePreferences } from '../context/PreferencesContext';

export const Footer: React.FC = () => {
  const { lang, t } = usePreferences();

  return (
    <footer className="bg-[#111817] text-white/80 pt-14 pb-10 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 pb-10 border-b border-white/10">
          {/* Brand */}
          <div className="space-y-4">
            <a href="#hero" className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-black overflow-hidden border border-[#6EE7C8]/30 shrink-0">
                <img
                  src="/images/monaco-logo.png"
                  alt="MONACO COFFEE"
                  className="h-full w-full object-cover scale-110"
                />
              </div>
              <span className="text-base font-extrabold tracking-wider uppercase text-[#6EE7C8]">
                MONACO COFFEE
              </span>
            </a>
            <p className="text-xs text-white/60 leading-relaxed">
              {t(
                'Самый лучший кофе в городе. Зёрна собственной обжарки, авторские напитки и десерты. Сделано с любовью в Семее.',
                'Қаладағы ең үздік кофе. Өз қуырымымыздағы кофе дәндері, авторлық сусындар мен десерттер. Семейде сүйіспеншілікпен жасалған.'
              )}
            </p>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              {t('Навигация', 'Навигация')}
            </h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <a href="#menu" className="hover:text-[#6EE7C8] transition-colors">
                  {t('Онлайн-меню', 'Онлайн-мәзір')}
                </a>
              </li>
              <li>
                <a href="#promo" className="hover:text-[#6EE7C8] transition-colors">
                  {t('Акция -10% после 20:00', '20:00 кейін -10% науқаны')}
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#6EE7C8] transition-colors">
                  {t('О компании', 'Компания туралы')}
                </a>
              </li>
              <li>
                <a href="#contacts" className="hover:text-[#6EE7C8] transition-colors">
                  {t('Кофейни на карте', 'Картадағы филиалдар')}
                </a>
              </li>
            </ul>
          </div>

          {/* Addresses */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              {t('Адреса в Семее', 'Семейдегі мекенжайлар')}
            </h4>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-white/65">
              {SEMEY_BRANCHES.map((branch) => (
                <li key={branch.id}>
                  {lang === 'kz' ? branch.addressKz : branch.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              {t('Контакты', 'Байланыс')}
            </h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <a href="tel:+77005785544" className="hover:text-[#6EE7C8] transition-colors">
                  +7 (700) 578-55-44
                </a>
              </li>
              <li>
                <a
                  href="https://instagram.com/monacocoffee.semey"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#6EE7C8] transition-colors"
                >
                  @monacocoffee.semey
                </a>
              </li>
              <li className="text-xs text-white/50">
                {t('Ежедневно: 08:00 – 24:00', 'Күн сайын: 08:00 – 24:00')}
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <p>
            © {new Date().getFullYear()} MONACO COFFEE • {t('г. Семей', 'Семей қ.')}
          </p>
          <p>
            {t(
              'Зёрна собственной обжарки • Сделано с любовью',
              'Өз қуырымымыздағы дәндер • Сүйіспеншілікпен жасалған'
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};
