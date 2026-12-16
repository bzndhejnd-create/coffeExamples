import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Coffee, MapPin } from 'lucide-react';
import { usePreferences } from '../context/PreferencesContext';

export const AboutSection: React.FC = () => {
  const { t } = usePreferences();

  const brandCards = [
    {
      icon: Flame,
      tag: t('Ростерия', 'Қуыру цехы'),
      title: t('Зёрна собственной обжарки', 'Өз қуырымымыздағы кофе дәндері'),
      description: t(
        'Мы сами контролируем профиль обжарки, чтобы эспрессо, капучино и авторские рафы сохраняли стабильный вкус во всех филиалах сети.',
        'Эспрессо, капучино және авторлық рафтар барлық филиалдарда тұрақты әрі қанық дәмін сақтауы үшін қуыру процесін өзіміз бақылаймыз.'
      ),
      image:
        'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=80',
    },
    {
      icon: Coffee,
      tag: t('Бар и десерты', 'Бар және десерттер'),
      title: t('Сделано с любовью', 'Сүйіспеншілікпен жасалған'),
      description: t(
        'Линейка авторских напитков 400 мл, свежие лимонады, марокканский и ташкентский чай, а также десерты со скидкой 10% после 20:00.',
        '400 мл авторлық сусындар, сергіткіш лимонадтар, Марокко мен Ташкент шайы және 20:00-ден кейін 10% жеңілдікпен берілетін десерттер.'
      ),
      image:
        'https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=900&q=80',
    },
    {
      icon: MapPin,
      tag: t('Сеть в Семее', 'Семейдегі желі'),
      title: t('8 кофеен по всему городу', 'Қала бойынша 8 кофейня'),
      description: t(
        'Удобный формат как для быстрой утренней чашки кофе навынос, так и для уютных встреч, учёбы или работы за ноутбуком.',
        'Таңғы кофені өзіңізбен алып кетуге де, достармен жайлы кездесуге, оқуға немесе ноутбукпен жұмыс істеуге де ыңғайлы кеңістік.'
      ),
      image:
        'https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=900&q=80',
    },
  ];

  return (
    <section
      id="about"
      className="py-16 sm:py-24 bg-white dark:bg-[#131B1A] border-y border-[#111817]/6 dark:border-white/8 transition-colors"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#0A665C] dark:text-[#6EE7C8]">
              {t('О компании', 'Біз туралы')}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#111817] dark:text-white mt-1">
              {t('Философия MONACO COFFEE', 'MONACO COFFEE философиясы')}
            </h2>
          </div>
          <p className="text-sm text-[#111817]/65 dark:text-white/65 max-w-md">
            {t(
              'Современная сеть кофеен в Семее, объединяющая собственную обжарку, доступные цены и высокий сервис.',
              'Өз қуырымын, қолжетімді бағалар мен жоғары сервисті біріктіретін Семейдегі заманауи кофейнялар желісі.'
            )}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {brandCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="group rounded-3xl overflow-hidden bg-[#F8F8F6] dark:bg-[#16201E] border border-[#111817]/8 dark:border-white/10 flex flex-col transition-colors"
              >
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 bg-[#111817]/85 backdrop-blur-md text-[#6EE7C8] text-xs font-bold px-3 py-1 rounded-full">
                    <Icon className="w-3.5 h-3.5" />
                    {card.tag}
                  </span>
                </div>
                <div className="p-6 space-y-2 flex-1">
                  <h3 className="text-xl font-extrabold text-[#111817] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="text-sm text-[#111817]/70 dark:text-white/70 leading-relaxed">
                    {card.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
