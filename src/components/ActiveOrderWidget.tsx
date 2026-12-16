import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BellRing, ChefHat, Clock, CheckCircle2, X } from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { usePreferences } from '../context/PreferencesContext';
import { OrderStatus } from '../types/menu';

export const ActiveOrderWidget: React.FC = () => {
  const { activeCustomerOrder, dismissActiveCustomerOrder } = useOrders();
  const { t } = usePreferences();

  if (!activeCustomerOrder) return null;

  const statusMeta: Record<
    OrderStatus,
    { label: string; sub: string; bg: string; text: string; icon: typeof Clock }
  > = {
    new: {
      label: t('Заказ отправлен на кассу', 'Тапсырыс кассаға жіберілді'),
      sub: t('Ожидает подтверждения бариста', 'Баристаның растауын күтуде'),
      bg: 'bg-[#111817]',
      text: 'text-white',
      icon: Clock,
    },
    preparing: {
      label: t('Бариста готовит ваш заказ', 'Бариста тапсырысыңызды дайындауда'),
      sub: t('Свежий помол и приготовление', 'Жаңа тартылған кофе дайындалуда'),
      bg: 'bg-[#0A665C]',
      text: 'text-white',
      icon: ChefHat,
    },
    ready: {
      label: t('Ваш заказ готов!', 'Тапсырысыңыз дайын!'),
      sub: t('Можно забирать на стойке выдачи', 'Кассадан алып кетуге болады'),
      bg: 'bg-[#E5A91D]',
      text: 'text-[#111817]',
      icon: BellRing,
    },
    completed: {
      label: t('Заказ выдан', 'Тапсырыс берілді'),
      sub: t('Приятного кофепития!', 'Ас болсын!'),
      bg: 'bg-[#074E46]',
      text: 'text-white',
      icon: CheckCircle2,
    },
    cancelled: {
      label: t('Заказ отменён', 'Тапсырыс тоқтатылды'),
      sub: t('Свяжитесь с кофейней при необходимости', 'Қажет болса, кофейняға хабарласыңыз'),
      bg: 'bg-red-600',
      text: 'text-white',
      icon: X,
    },
  };

  const meta = statusMeta[activeCustomerOrder.status];
  const Icon = meta.icon;

  return (
    <AnimatePresence>
      <motion.div
        key={activeCustomerOrder.id + activeCustomerOrder.status}
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24 }}
        className={`fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-40 rounded-2xl p-4 shadow-2xl border border-white/15 ${meta.bg} ${meta.text}`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider opacity-80">
                  {activeCustomerOrder.orderNumber}
                </span>
                <span className="text-[11px] opacity-75">
                  • {activeCustomerOrder.branch}
                </span>
              </div>
              <p className="text-sm font-extrabold leading-snug mt-0.5">{meta.label}</p>
              <p className="text-xs opacity-80">{meta.sub}</p>
            </div>
          </div>

          <button
            onClick={dismissActiveCustomerOrder}
            aria-label="Скрыть"
            className="p-1.5 rounded-lg hover:bg-black/15 opacity-70 hover:opacity-100 transition-opacity cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {activeCustomerOrder.status !== 'cancelled' && (
          <div className="grid grid-cols-3 gap-1.5 mt-3">
            {(['new', 'preparing', 'ready'] as const).map((stepKey, idx) => {
              const orderRank =
                activeCustomerOrder.status === 'new'
                  ? 0
                  : activeCustomerOrder.status === 'preparing'
                  ? 1
                  : 2;
              const reached = idx <= orderRank;
              return (
                <div
                  key={stepKey}
                  className={`h-1.5 rounded-full transition-all ${
                    reached
                      ? activeCustomerOrder.status === 'ready'
                        ? 'bg-[#111817]'
                        : 'bg-[#6EE7C8]'
                      : 'bg-white/20'
                  }`}
                />
              );
            })}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
