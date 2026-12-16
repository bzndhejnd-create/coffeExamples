import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, MapPin, Flame, Clock } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

export const Hero: React.FC = () => {
  const { t } = usePreferences();

  return (
    <section id="hero" className="pt-4 sm:pt-6 pb-8 bg-[#F8F8F6] dark:bg-[#0D1312] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-[#074E46] text-white min-h-[480px] sm:min-h-[540px] flex items-center shadow-xl border border-white/10">
          {/* Background Photo */}
          <img
            src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1600&q=85"
            alt="MONACO COFFEE"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#074E46]/95 via-[#074E46]/75 to-[#074E46]/25" />

          <div className="relative z-10 w-full p-7 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-8 space-y-6"
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-bold uppercase tracking-wider text-[#6EE7C8]">
                <Flame className="w-3.5 h-3.5" />
                {t(
                  'Зёрна собственной обжарки • Сделано с любовью',
                  'Өз қуырымымыздағы дәндер • Сүйіспеншілікпен жасалған'
                )}
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.08] tracking-tight">
                MONACO COFFEE —
                <br />
                <span className="text-[#6EE7C8]">
                  {t('самый лучший кофе', 'қаладағы ең үздік кофе')}
                </span>{' '}
                {t('в городе', '')}
              </h1>

              <p className="text-base sm:text-lg text-white/85 max-w-xl font-normal leading-relaxed">
                {t(
                  'Заказывайте свежий кофе, авторские RAF и BAMBLE, лимонады и десерты с доставкой или быстрым самовывозом в любом из 8 филиалов Семея.',
                  'Семейдегі 8 филиалдың кез келгенінен жаңа қайнатылған кофе, авторлық RAF пен BAMBLE, лимонадтар мен десерттерге жеткізумен немесе өзіңіз алып кетумен тапсырыс беріңіз.'
                )}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1">
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href="#menu"
                  className="inline-flex items-center justify-center gap-2.5 bg-[#6EE7C8] text-[#111817] px-7 py-4 rounded-xl text-sm font-extrabold hover:bg-[#5adbb9] transition-colors shadow-lg"
                >
                  {t('Перейти в меню', 'Мәзірді ашу')}
                  <ArrowRight className="w-4 h-4" />
                </motion.a>

                <a
                  href="#contacts"
                  className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-xl text-sm font-bold text-white bg-white/12 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-colors"
                >
                  <MapPin className="w-4 h-4 text-[#6EE7C8]" />
                  {t('Кофейни на карте (8)', 'Картадағы филиалдар (8)')}
                </a>
              </div>
            </motion.div>

            {/* Right Quick Info Cards */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15 }}
              className="lg:col-span-4 grid grid-cols-2 lg:grid-cols-1 gap-3"
            >
              <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4">
                <div className="flex items-center gap-2 text-[#6EE7C8] text-xs font-bold uppercase tracking-wider">
                  <Clock className="w-4 h-4" />
                  {t('График работы', 'Жұмыс уақыты')}
                </div>
                <p className="text-lg font-extrabold mt-1">08:00 – 24:00</p>
                <p className="text-xs text-white/75 mt-0.5">
                  {t('Ежедневно во всех 8 точках', 'Күн сайын барлық 8 нүктеде')}
                </p>
              </div>

              <div className="bg-[#E5A91D] text-[#111817] rounded-2xl p-4 shadow-lg">
                <span className="text-[11px] font-extrabold uppercase tracking-wider bg-[#111817] text-white px-2.5 py-0.5 rounded-full">
                  {t('Акция', 'Науқан')}
                </span>
                <p className="text-lg font-extrabold mt-2 leading-tight">
                  {t('Скидка 10% после 20:00', '20:00 кейін 10% жеңілдік')}
                </p>
                <p className="text-xs font-semibold text-[#111817]/80 mt-0.5">
                  {t('На все десерты к вашему кофе', 'Кофеге арналған барлық десерттерге')}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
