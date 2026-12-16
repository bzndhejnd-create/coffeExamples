import React from 'react';
import { motion } from 'framer-motion';
import { Clock, ArrowRight, Sparkles } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

interface PromoBannerProps {
  onSelectDesserts: () => void;
}

export const PromoBanner: React.FC<PromoBannerProps> = ({ onSelectDesserts }) => {
  const { t } = usePreferences();

  return (
    <section id="promo" className="pb-8 bg-[#F8F8F6] dark:bg-[#0D1312] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Evening -10% Promo Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:col-span-7 bg-[#E5A91D] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-sm"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#111817]/80">
                <Clock className="w-3.5 h-3.5" />
                {t('Спецпредложение каждый день', 'Күн сайынғы арнайы ұсыныс')}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111817] leading-tight">
                {t(
                  'После 20:00 — скидка 10% на все десерты',
                  '20:00-ден кейін — барлық десерттерге 10% жеңілдік'
                )}
              </h2>
              <p className="text-sm font-medium text-[#111817]/80">
                {t(
                  'Макаронс, моти, чизкейки и свежая выпечка к вечернему кофе.',
                  'Кешкі кофеге макаронс, моти, чизкейк және жаңа піскен тәттілер.'
                )}
              </p>
            </div>

            <a
              href="#menu"
              onClick={onSelectDesserts}
              className="shrink-0 inline-flex items-center justify-center gap-2 bg-[#111817] text-white px-5 py-3.5 rounded-xl text-sm font-bold hover:bg-[#0A665C] transition-colors"
            >
              {t('К десертам', 'Десерттерге')}
              <ArrowRight className="w-4 h-4 text-[#6EE7C8]" />
            </a>
          </motion.div>

          {/* Signature Drinks 400ml Highlight Card */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.05 }}
            className="lg:col-span-5 bg-white dark:bg-[#16201E] rounded-2xl p-6 sm:p-7 border border-[#111817]/8 dark:border-white/10 flex items-center justify-between gap-4 shadow-sm transition-colors"
          >
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A665C] dark:text-[#6EE7C8]">
                <Sparkles className="w-3.5 h-3.5" />
                {t('Хит сезона • 400 мл', 'Маусым хиті • 400 мл')}
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#111817] dark:text-white">
                {t('Авторские напитки — 1 590 ₸', 'Авторлық сусындар — 1 590 ₸')}
              </h3>
              <p className="text-xs sm:text-sm text-[#111817]/65 dark:text-white/65">
                RAF Баунти, RAF Сникерс, BAMBLE Тропик, Ice RAF Печенье, Espresso Tonic.
              </p>
            </div>
            <div className="hidden sm:flex w-16 h-16 rounded-2xl bg-[#0A665C]/10 dark:bg-[#6EE7C8]/10 items-center justify-center shrink-0">
              <span className="text-lg font-extrabold text-[#0A665C] dark:text-[#6EE7C8]">
                400
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
