import React, { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Volume2,
  VolumeX,
  Plus,
  Store,
  Truck,
  Phone,
  MessageCircle,
  Clock,
  CheckCircle2,
  ChefHat,
  BellRing,
  Bot,
  ArrowLeft,
  XCircle,
  Sparkles,
  Trash2,
  CreditCard,
} from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { SEMEY_BRANCHES, formatPrice } from '../data/menuData';
import { Order, OrderStatus, PaymentMethod, TelegramConfig } from '../types/menu';
import { getTelegramConfig, playOrderChime } from '../services/telegramService';
import { TelegramSettingsModal } from './TelegramSettingsModal';

interface BaristaDashboardProps {
  onBackToStorefront: () => void;
}

const PAYMENT_BADGES: Record<PaymentMethod, string> = {
  kaspi: 'Kaspi QR',
  card: 'Картой',
  cash: 'Наличными',
};

const formatOrderTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

const buildWhatsAppLink = (order: Order): string => {
  const digits = order.customerPhone.replace(/\D/g, '');
  const normalized =
    digits.startsWith('8') && digits.length === 11
      ? `7${digits.slice(1)}`
      : digits.startsWith('7')
      ? digits
      : `7${digits}`;

  const msg =
    order.status === 'ready'
      ? `Здравствуйте, ${order.customerName}! Ваш заказ ${order.orderNumber} в MONACO COFFEE (${order.branch}) готов и ждёт вас ☕`
      : `Здравствуйте, ${order.customerName}! Ваш заказ ${order.orderNumber} в MONACO COFFEE принят в работу ☕`;

  return `https://wa.me/${normalized}?text=${encodeURIComponent(msg)}`;
};

const OrderTicketCard: React.FC<{
  order: Order;
  onUpdateStatus: (id: string, status: OrderStatus) => void;
}> = ({ order, onUpdateStatus }) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={`rounded-2xl bg-white border p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4 ${
        order.status === 'new'
          ? 'border-[#E5A91D] ring-2 ring-[#E5A91D]/20'
          : order.status === 'ready'
          ? 'border-[#0A665C]/40'
          : 'border-[#111817]/10'
      }`}
    >
      {/* Top Meta */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-base font-extrabold text-[#111817]">
              {order.orderNumber}
            </span>
            {order.status === 'new' && (
              <span className="px-2 py-0.5 rounded-full bg-[#E5A91D] text-[#111817] text-[10px] font-extrabold uppercase tracking-wider">
                Новый
              </span>
            )}
            {order.telegramSent && (
              <span
                title="Отправлено в Telegram"
                className="px-2 py-0.5 rounded-full bg-[#0A665C]/10 text-[#0A665C] text-[10px] font-extrabold"
              >
                TG ✓
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111817]/55">
            <Clock className="w-3.5 h-3.5" />
            {formatOrderTime(order.createdAt)}
          </span>
        </div>

        {/* Badges: Branch + Delivery/Pickup + Payment */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold ${
              order.deliveryMethod === 'delivery'
                ? 'bg-indigo-50 text-indigo-700'
                : 'bg-[#0A665C]/10 text-[#0A665C]'
            }`}
          >
            {order.deliveryMethod === 'delivery' ? (
              <>
                <Truck className="w-3.5 h-3.5" />
                Доставка
              </>
            ) : (
              <>
                <Store className="w-3.5 h-3.5" />
                Самовывоз
              </>
            )}
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8F8F6] text-[#111817]/80 text-xs font-semibold border border-[#111817]/8">
            {order.branch}
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8F8F6] text-[#111817]/75 text-xs font-semibold border border-[#111817]/8">
            <CreditCard className="w-3 h-3 text-[#0A665C]" />
            {PAYMENT_BADGES[order.paymentMethod]}
          </span>
        </div>

        {/* Items List */}
        <div className="bg-[#F8F8F6] rounded-xl p-3 space-y-2 border border-[#111817]/6">
          {order.items.map((item) => (
            <div
              key={item.cartKey}
              className="flex items-start justify-between gap-2 text-xs sm:text-sm"
            >
              <div className="leading-snug">
                <span className="font-bold text-[#111817]">{item.name}</span>
                {item.volume && (
                  <span className="text-[#111817]/55 ml-1">({item.volume})</span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`px-2 py-0.5 rounded-md text-xs font-extrabold ${
                    item.quantity > 1
                      ? 'bg-[#111817] text-[#6EE7C8]'
                      : 'bg-white text-[#111817]/80 border border-[#111817]/10'
                  }`}
                >
                  ×{item.quantity}
                </span>
                <span className="font-semibold text-[#111817]/75 min-w-[62px] text-right">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Comment / Address */}
        {order.comment && (
          <div className="bg-[#E5A91D]/15 border border-[#E5A91D]/40 rounded-xl px-3 py-2 text-xs text-[#111817]">
            <span className="font-extrabold">Комментарий: </span>
            {order.comment}
          </div>
        )}

        {/* Customer Info + Quick Call & WhatsApp */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div>
            <p className="text-xs font-extrabold text-[#111817]">{order.customerName}</p>
            <a
              href={`tel:${order.customerPhone}`}
              className="text-xs text-[#0A665C] font-semibold hover:underline"
            >
              {order.customerPhone}
            </a>
          </div>
          <div className="flex items-center gap-1.5">
            <a
              href={`tel:${order.customerPhone}`}
              title="Позвонить гостю"
              className="p-2 rounded-xl bg-[#F8F8F6] hover:bg-[#0A665C]/10 text-[#111817] border border-[#111817]/8 transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
            </a>
            <a
              href={buildWhatsAppLink(order)}
              target="_blank"
              rel="noreferrer"
              title="Написать гостю в WhatsApp"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Total + Action Buttons */}
      <div className="pt-3 border-t border-[#111817]/8 space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs text-[#111817]/60">
            {order.discount > 0 ? (
              <span className="inline-flex items-center gap-1 text-[#0A665C] font-bold">
                <Sparkles className="w-3 h-3" />
                Скидка -10%: -{formatPrice(order.discount)}
              </span>
            ) : (
              'Итого к оплате'
            )}
          </div>
          <span className="text-lg font-extrabold text-[#111817]">
            {formatPrice(order.total)}
          </span>
        </div>

        {order.status === 'new' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onUpdateStatus(order.id, 'preparing')}
              className="flex-1 py-2.5 px-4 rounded-xl bg-[#0A665C] hover:bg-[#074E46] text-white text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ChefHat className="w-4 h-4 text-[#6EE7C8]" />
              Принять в работу
            </button>
            <button
              onClick={() => onUpdateStatus(order.id, 'cancelled')}
              title="Отменить заказ"
              className="p-2.5 rounded-xl bg-[#F8F8F6] hover:bg-red-50 text-[#111817]/50 hover:text-red-600 border border-[#111817]/10 transition-colors cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        )}

        {order.status === 'preparing' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'ready')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#E5A91D] hover:bg-[#d49a15] text-[#111817] text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <BellRing className="w-4 h-4" />
            Готов к выдаче
          </button>
        )}

        {order.status === 'ready' && (
          <button
            onClick={() => onUpdateStatus(order.id, 'completed')}
            className="w-full py-2.5 px-4 rounded-xl bg-[#111817] hover:bg-[#0A665C] text-white text-xs sm:text-sm font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-[#6EE7C8]" />
            Выдан гостю (Завершить)
          </button>
        )}

        {(order.status === 'completed' || order.status === 'cancelled') && (
          <div
            className={`text-center py-1.5 rounded-lg text-xs font-bold ${
              order.status === 'completed'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {order.status === 'completed' ? 'Заказ выдан' : 'Заказ отменён'}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export const BaristaDashboard: React.FC<BaristaDashboardProps> = ({
  onBackToStorefront,
}) => {
  const {
    orders,
    soundEnabled,
    setSoundEnabled,
    updateOrderStatus,
    createTestOrder,
    clearCompletedOrders,
  } = useOrders();

  const [selectedBranch, setSelectedBranch] = useState<string>('ALL');
  const [activeTab, setActiveTab] = useState<'board' | 'history'>('board');
  const [mobileStatusFilter, setMobileStatusFilter] = useState<
    'new' | 'preparing' | 'ready'
  >('new');
  const [tgModalOpen, setTgModalOpen] = useState(false);
  const [tgConfig, setTgConfig] = useState<TelegramConfig>(() => getTelegramConfig());

  const branchOrders = useMemo(() => {
    if (selectedBranch === 'ALL') return orders;
    return orders.filter((o) => o.branch === selectedBranch);
  }, [orders, selectedBranch]);

  const newOrders = branchOrders.filter((o) => o.status === 'new');
  const preparingOrders = branchOrders.filter((o) => o.status === 'preparing');
  const readyOrders = branchOrders.filter((o) => o.status === 'ready');
  const historyOrders = branchOrders.filter(
    (o) => o.status === 'completed' || o.status === 'cancelled'
  );

  const shiftRevenue = branchOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.total, 0);

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    if (next) {
      playOrderChime();
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F3F1] text-[#111817] flex flex-col">
      {/* Top POS Bar */}
      <header className="sticky top-0 z-40 bg-[#111817] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand + Live Status */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToStorefront}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#6EE7C8]" />
              Витрина
            </button>

            <div className="h-9 w-9 rounded-xl bg-black overflow-hidden border border-[#6EE7C8]/30 shrink-0 hidden sm:block">
              <img
                src="/images/monaco-logo.png"
                alt="MONACO POS"
                className="h-full w-full object-cover scale-110"
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-wider uppercase">
                  MONACO POS
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#0A665C] text-[#6EE7C8] text-[11px] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#6EE7C8] animate-pulse" />
                  Онлайн
                </span>
              </div>
              <p className="text-[11px] text-white/55 hidden sm:block">
                Панель приёма заказов кофейни • обновление в реальном времени
              </p>
            </div>
          </div>

          {/* Right Controls: Branch Filter, Telegram, Sound, Test Order */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Фильтр филиала"
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white/10 border border-white/15 text-xs font-bold text-white focus:outline-none focus:border-[#6EE7C8] cursor-pointer"
            >
              <option value="ALL" className="text-[#111817]">
                Все филиалы (8)
              </option>
              {SEMEY_BRANCHES.map((b) => (
                <option key={b.id} value={b.address} className="text-[#111817]">
                  {b.label}
                </option>
              ))}
            </select>

            <button
              onClick={() => setTgModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold transition-colors cursor-pointer"
            >
              <Bot className="w-4 h-4 text-[#6EE7C8]" />
              <span className="hidden sm:inline">Telegram-бот</span>
              <span
                className={`w-2 h-2 rounded-full ${
                  tgConfig.enabled ? 'bg-[#6EE7C8]' : 'bg-white/30'
                }`}
              />
            </button>

            <button
              onClick={handleToggleSound}
              title={soundEnabled ? 'Звук новых заказов включён' : 'Звук выключен'}
              className={`p-2 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-[#0A665C] border-[#6EE7C8]/40 text-[#6EE7C8]'
                  : 'bg-white/10 border-white/15 text-white/50'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => createTestOrder(selectedBranch)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6EE7C8] hover:bg-[#5adbb9] text-[#111817] text-xs font-extrabold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Тест-заказ
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-[#111817]/8 shadow-sm">
            <span className="text-xs font-bold text-[#111817]/55">Новые заказы</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl sm:text-3xl font-extrabold text-[#111817]">
                {newOrders.length}
              </span>
              {newOrders.length > 0 && (
                <span className="text-xs font-extrabold px-2 py-0.5 rounded-full bg-[#E5A91D] text-[#111817]">
                  Ждут приёма
                </span>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#111817]/8 shadow-sm">
            <span className="text-xs font-bold text-[#111817]/55">Готовятся на баре</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#0A665C] mt-1">
              {preparingOrders.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#111817]/8 shadow-sm">
            <span className="text-xs font-bold text-[#111817]/55">Готовы к выдаче</span>
            <p className="text-2xl sm:text-3xl font-extrabold text-[#111817] mt-1">
              {readyOrders.length}
            </p>
          </div>

          <div className="bg-[#074E46] text-white rounded-2xl p-4 shadow-sm">
            <span className="text-xs font-bold text-[#6EE7C8]">Сумма заказов смены</span>
            <p className="text-2xl sm:text-3xl font-extrabold mt-1">
              {formatPrice(shiftRevenue)}
            </p>
          </div>
        </div>

        {/* Board vs Archive Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#111817]/8">
            <button
              onClick={() => setActiveTab('board')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                activeTab === 'board'
                  ? 'bg-[#111817] text-white'
                  : 'text-[#111817]/65 hover:text-[#111817]'
              }`}
            >
              Активные на баре ({newOrders.length + preparingOrders.length + readyOrders.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-[#111817] text-white'
                  : 'text-[#111817]/65 hover:text-[#111817]'
              }`}
            >
              История / Архив ({historyOrders.length})
            </button>
          </div>

          {activeTab === 'history' && historyOrders.length > 0 && (
            <button
              onClick={clearCompletedOrders}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#111817]/10 text-xs font-bold text-[#111817]/70 hover:text-red-600 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Очистить историю
            </button>
          )}
        </div>

        {activeTab === 'board' ? (
          <>
            {/* Mobile Status Filter Pills */}
            <div className="grid grid-cols-3 gap-2 lg:hidden">
              <button
                onClick={() => setMobileStatusFilter('new')}
                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  mobileStatusFilter === 'new'
                    ? 'bg-[#E5A91D] text-[#111817] border-[#E5A91D]'
                    : 'bg-white text-[#111817]/70 border-[#111817]/10'
                }`}
              >
                Новые ({newOrders.length})
              </button>
              <button
                onClick={() => setMobileStatusFilter('preparing')}
                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  mobileStatusFilter === 'preparing'
                    ? 'bg-[#0A665C] text-white border-[#0A665C]'
                    : 'bg-white text-[#111817]/70 border-[#111817]/10'
                }`}
              >
                Готовятся ({preparingOrders.length})
              </button>
              <button
                onClick={() => setMobileStatusFilter('ready')}
                className={`py-2.5 px-3 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  mobileStatusFilter === 'ready'
                    ? 'bg-[#111817] text-white border-[#111817]'
                    : 'bg-white text-[#111817]/70 border-[#111817]/10'
                }`}
              >
                Готовы ({readyOrders.length})
              </button>
            </div>

            {/* 3-Column Kanban on Desktop */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
              {/* Column 1: New */}
              <div
                className={`space-y-3 ${
                  mobileStatusFilter !== 'new' ? 'hidden lg:block' : ''
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E5A91D]" />
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#111817]">
                      Новые заказы
                    </h3>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#111817]/10">
                    {newOrders.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <AnimatePresence>
                    {newOrders.map((order) => (
                      <OrderTicketCard
                        key={order.id}
                        order={order}
                        onUpdateStatus={updateOrderStatus}
                      />
                    ))}
                  </AnimatePresence>
                  {newOrders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#111817]/15 p-8 text-center text-xs text-[#111817]/45">
                      Новых заказов пока нет. Оформите заказ на витрине или нажмите «Тест-заказ».
                    </div>
                  )}
                </div>
              </div>

              {/* Column 2: Preparing */}
              <div
                className={`space-y-3 ${
                  mobileStatusFilter !== 'preparing' ? 'hidden lg:block' : ''
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0A665C]" />
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#111817]">
                      Готовятся
                    </h3>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#111817]/10">
                    {preparingOrders.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <AnimatePresence>
                    {preparingOrders.map((order) => (
                      <OrderTicketCard
                        key={order.id}
                        order={order}
                        onUpdateStatus={updateOrderStatus}
                      />
                    ))}
                  </AnimatePresence>
                  {preparingOrders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#111817]/15 p-8 text-center text-xs text-[#111817]/45">
                      Нет напитков в приготовлении
                    </div>
                  )}
                </div>
              </div>

              {/* Column 3: Ready */}
              <div
                className={`space-y-3 ${
                  mobileStatusFilter !== 'ready' ? 'hidden lg:block' : ''
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h3 className="text-sm font-extrabold uppercase tracking-wider text-[#111817]">
                      Готовы к выдаче
                    </h3>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#111817]/10">
                    {readyOrders.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <AnimatePresence>
                    {readyOrders.map((order) => (
                      <OrderTicketCard
                        key={order.id}
                        order={order}
                        onUpdateStatus={updateOrderStatus}
                      />
                    ))}
                  </AnimatePresence>
                  {readyOrders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#111817]/15 p-8 text-center text-xs text-[#111817]/45">
                      Нет заказов на выдаче
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {historyOrders.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl p-10 text-center border border-[#111817]/8 text-sm text-[#111817]/55">
                Архив завершённых заказов пуст
              </div>
            ) : (
              historyOrders.map((order) => (
                <OrderTicketCard
                  key={order.id}
                  order={order}
                  onUpdateStatus={updateOrderStatus}
                />
              ))
            )}
          </div>
        )}
      </main>

      {/* Telegram Config Modal */}
      <TelegramSettingsModal
        isOpen={tgModalOpen}
        onClose={() => setTgModalOpen(false)}
        onConfigSaved={(updated) => setTgConfig(updated)}
      />
    </div>
  );
};
