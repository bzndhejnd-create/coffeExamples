import React from 'react';
import { Monitor } from 'lucide-react';
import { SEMEY_BRANCHES } from '../data/menuData';

interface FooterProps {
  onOpenBarista: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenBarista }) => {
  return (
    <footer className="bg-[#111817] text-white/80 pt-14 pb-10">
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
              Самый лучший кофе в городе. Зёрна собственной обжарки, авторские напитки
              и десерты. Сделано с любовью в Семее.
            </p>
            <button
              onClick={onOpenBarista}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-[#0A665C] text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5 text-[#6EE7C8]" />
              Вход для персонала (MONACO POS)
            </button>
          </div>

          {/* Navigation */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Навигация
            </h4>
            <ul className="space-y-2 text-sm text-white/70">
              <li>
                <a href="#menu" className="hover:text-[#6EE7C8] transition-colors">
                  Онлайн-меню
                </a>
              </li>
              <li>
                <a href="#promo" className="hover:text-[#6EE7C8] transition-colors">
                  Акция -10% после 20:00
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-[#6EE7C8] transition-colors">
                  О компании
                </a>
              </li>
              <li>
                <a href="#contacts" className="hover:text-[#6EE7C8] transition-colors">
                  Кофейни на карте
                </a>
              </li>
            </ul>
          </div>

          {/* Addresses */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Адреса в Семее
            </h4>
            <ul className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-xs text-white/65">
              {SEMEY_BRANCHES.map((branch) => (
                <li key={branch.id}>{branch.label}</li>
              ))}
            </ul>
          </div>

          {/* Contacts */}
          <div className="space-y-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              Контакты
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
              <li className="text-xs text-white/50">Ежедневно: 08:00 – 24:00</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/45">
          <p>© {new Date().getFullYear()} MONACO COFFEE • г. Семей</p>
          <p>Зёрна собственной обжарки • Сделано с любовью</p>
        </div>
      </div>
    </footer>
  );
};
