import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  Settings,
  XCircle,
  Sparkles,
  Trash2,
  CreditCard,
  LogOut,
  BarChart3,
  LayoutGrid,
  History,
  RefreshCw,
} from 'lucide-react';
import {
  Order,
  OrderStatus,
  PaymentMethod,
  SEMEY_BRANCHES,
  StaffSession,
  formatPrice,
} from './types';
import {
  SyncBackendMode,
  clearArchivedOrders,
  createBaristaTestOrder,
  fetchBaristaOrders,
  playBaristaChime,
  sendOrderTelegramAlert,
  subscribeToOrderStream,
  updateBaristaOrderStatus,
} from './services/baristaApi';
import { StaffLogin } from './components/StaffLogin';
import { IntegrationsModal } from './components/IntegrationsModal';

const SESSION_KEY = 'monaco_barista_staff_session_v1';
const SOUND_KEY = 'monaco_barista_sound_enabled_v1';

const PAYMENT_BADGES: Record<PaymentMethod, string> = {
  kaspi: 'Kaspi QR',
  card: 'Картой',
  cash: 'Наличными',
};

const formatTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleTimeString('ru-RU', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
};

const getMinutesElapsed = (iso: string, nowMs: number): number => {
  const diff = Math.max(0, nowMs - new Date(iso).getTime());
  return Math.floor(diff / 60000);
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

const OrderCard: React.FC<{
  order: Order;
  nowMs: number;
  onStatusChange: (id: string, status: OrderStatus) => void;
}> = ({ order, nowMs, onStatusChange }) => {
  const mins = getMinutesElapsed(order.createdAt, nowMs);
  const isUrgent =
    (order.status === 'new' || order.status === 'preparing') && mins >= 12;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      className={`rounded-2xl bg-white border p-4 sm:p-5 shadow-sm flex flex-col justify-between gap-4 ${
        order.status === 'new'
          ? 'border-[#E5A91D] ring-2 ring-[#E5A91D]/25'
          : order.status === 'ready'
          ? 'border-[#0A665C]/45'
          : 'border-[#111817]/10'
      }`}
    >
      <div className="space-y-3">
        {/* Ticket Header */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-lg font-extrabold text-[#111817]">
              {order.orderNumber}
            </span>
            {order.status === 'new' && (
              <span className="px-2 py-0.5 rounded-full bg-[#E5A91D] text-[#111817] text-[10px] font-extrabold uppercase tracking-wider animate-pulse">
                Новый
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-bold ${
                isUrgent
                  ? 'bg-red-100 text-red-700'
                  : 'bg-[#F8F8F6] text-[#111817]/65'
              }`}
            >
              <Clock className="w-3 h-3" />
              {mins === 0 ? 'только что' : `${mins} мин`} ({formatTime(order.createdAt)})
            </span>
          </div>
        </div>

        {/* Fulfillment + Branch + Payment */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-extrabold ${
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

          <span className="px-2.5 py-1 rounded-lg bg-[#F8F8F6] text-[#111817]/85 text-xs font-bold border border-[#111817]/8">
            {order.branch}
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F8F8F6] text-[#111817]/75 text-xs font-semibold border border-[#111817]/8">
            <CreditCard className="w-3 h-3 text-[#0A665C]" />
            {PAYMENT_BADGES[order.paymentMethod] || 'Kaspi QR'}
          </span>
        </div>

        {/* Drink & Food Items */}
        <div className="bg-[#F8F8F6] rounded-xl p-3 space-y-2 border border-[#111817]/6">
          {order.items.map((item) => (
            <div
              key={item.cartKey}
              className="flex items-start justify-between gap-2 text-sm"
            >
              <div className="leading-snug">
                <span className="font-extrabold text-[#111817]">{item.name}</span>
                {item.volume && (
                  <span className="text-xs font-semibold text-[#0A665C] ml-1.5">
                    {item.volume}
                  </span>
                )}
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-lg text-xs font-extrabold shrink-0 ${
                  item.quantity > 1
                    ? 'bg-[#111817] text-[#6EE7C8]'
                    : 'bg-white text-[#111817] border border-[#111817]/10'
                }`}
              >
                ×{item.quantity}
              </span>
            </div>
          ))}
        </div>

        {/* Customer Comment / Delivery Address */}
        {order.comment && (
          <div className="bg-[#E5A91D]/15 border border-[#E5A91D]/45 rounded-xl px-3 py-2.5 text-xs text-[#111817]">
            <span className="font-extrabold">
              {order.deliveryMethod === 'delivery' ? 'Адрес / инфо: ' : 'Пожелание: '}
            </span>
            {order.comment}
          </div>
        )}

        {/* Guest Contact Row */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <div>
            <p className="text-xs font-extrabold text-[#111817]">{order.customerName}</p>
            <a
              href={`tel:${order.customerPhone}`}
              className="text-xs text-[#0A665C] font-bold hover:underline"
            >
              {order.customerPhone}
            </a>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={`tel:${order.customerPhone}`}
              title="Позвонить"
              className="p-2 rounded-xl bg-[#F8F8F6] hover:bg-[#0A665C]/10 text-[#111817] border border-[#111817]/8"
            >
              <Phone className="w-3.5 h-3.5" />
            </a>
            <a
              href={buildWhatsAppLink(order)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-extrabold"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              WhatsApp
            </a>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="pt-3 border-t border-[#111817]/8 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#111817]/60">
            {order.discount > 0 ? (
              <span className="inline-flex items-center gap-1 text-[#0A665C] font-bold">
                <Sparkles className="w-3 h-3" />
                Скидка -10%: -{formatPrice(order.discount)}
              </span>
            ) : (
              'К оплате'
            )}
          </span>
          <span className="text-lg font-extrabold text-[#111817]">
            {formatPrice(order.total)}
          </span>
        </div>

        {order.status === 'new' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => onStatusChange(order.id, 'preparing')}
              className="flex-1 py-3 px-4 rounded-xl bg-[#0A665C] hover:bg-[#074E46] text-white text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ChefHat className="w-4 h-4 text-[#6EE7C8]" />
              Принять в работу
            </button>
            <button
              onClick={() => onStatusChange(order.id, 'cancelled')}
              title="Отменить заказ"
              className="p-3 rounded-xl bg-[#F8F8F6] hover:bg-red-50 text-[#111817]/50 hover:text-red-600 border border-[#111817]/10 cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
            </button>
          </div>
        )}

        {order.status === 'preparing' && (
          <button
            onClick={() => onStatusChange(order.id, 'ready')}
            className="w-full py-3 px-4 rounded-xl bg-[#E5A91D] hover:bg-[#d49a15] text-[#111817] text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <BellRing className="w-4 h-4" />
            Готов к выдаче!
          </button>
        )}

        {order.status === 'ready' && (
          <button
            onClick={() => onStatusChange(order.id, 'completed')}
            className="w-full py-3 px-4 rounded-xl bg-[#111817] hover:bg-[#0A665C] text-white text-xs sm:text-sm font-extrabold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4 text-[#6EE7C8]" />
            Выдан гостю
          </button>
        )}

        {(order.status === 'completed' || order.status === 'cancelled') && (
          <div
            className={`text-center py-2 rounded-xl text-xs font-extrabold ${
              order.status === 'completed'
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-600'
            }`}
          >
            {order.status === 'completed' ? 'Выдан гостю ✓' : 'Отменён'}
          </div>
        )}
      </div>
    </motion.div>
  );
};

export function App() {
  const [session, setSession] = useState<StaffSession | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY);
      return saved ? (JSON.parse(saved) as StaffSession) : null;
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState<Order[]>([]);
  const [backendMode, setBackendMode] = useState<SyncBackendMode>('local-server');
  const [streamConnected, setStreamConnected] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<string>(
    () => session?.branch || 'ALL'
  );
  const [viewTab, setViewTab] = useState<'board' | 'analytics' | 'history'>('board');
  const [mobileCol, setMobileCol] = useState<'new' | 'preparing' | 'ready'>('new');
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    try {
      const s = localStorage.getItem(SOUND_KEY);
      return s ? s === 'true' : true;
    } catch {
      return true;
    }
  });
  const [integrationsOpen, setIntegrationsOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const knownIdsRef = useRef<Set<string>>(new Set());
  const initialLoadedRef = useRef(false);
  const soundRef = useRef(soundEnabled);
  soundRef.current = soundEnabled;

  const loadOrders = useCallback(async () => {
    const res = await fetchBaristaOrders();
    setBackendMode(res.mode);
    setOrders(res.orders);

    if (!initialLoadedRef.current) {
      res.orders.forEach((o) => knownIdsRef.current.add(o.id));
      initialLoadedRef.current = true;
    } else {
      let hasBrandNew = false;
      for (const o of res.orders) {
        if (!knownIdsRef.current.has(o.id)) {
          knownIdsRef.current.add(o.id);
          if (o.status === 'new') {
            hasBrandNew = true;
            sendOrderTelegramAlert(o);
          }
        }
      }
      if (hasBrandNew && soundRef.current) {
        playBaristaChime();
      }
    }
  }, []);

  useEffect(() => {
    if (!session) return;
    loadOrders();

    const unsub = subscribeToOrderStream(
      (payload) => {
        setBackendMode('local-server');
        setOrders(payload.orders);

        if (payload.type === 'NEW_ORDER' && payload.order) {
          const isNew = !knownIdsRef.current.has(payload.order.id);
          knownIdsRef.current.add(payload.order.id);
          if (isNew) {
            if (soundRef.current) playBaristaChime();
            sendOrderTelegramAlert(payload.order);
          }
        } else {
          payload.orders.forEach((o) => knownIdsRef.current.add(o.id));
        }
      },
      (connected) => setStreamConnected(connected)
    );

    const pollTimer = window.setInterval(loadOrders, 3000);
    const clockTimer = window.setInterval(() => setNowMs(Date.now()), 15000);

    return () => {
      unsub();
      window.clearInterval(pollTimer);
      window.clearInterval(clockTimer);
    };
  }, [session, loadOrders]);

  const handleLogin = (nextSession: StaffSession) => {
    setSession(nextSession);
    setSelectedBranch(nextSession.branch);
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession));
    } catch {
      // Ignore
    }
  };

  const handleLogout = () => {
    setSession(null);
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const updated = await updateBaristaOrderStatus(orderId, status, orders);
    setOrders(updated);
  };

  const handleCreateTest = async () => {
    const created = await createBaristaTestOrder(selectedBranch, orders);
    knownIdsRef.current.add(created.id);
    setOrders((prev) => [created, ...prev.filter((o) => o.id !== created.id)]);
    if (soundEnabled) playBaristaChime();
    sendOrderTelegramAlert(created);
  };

  const handleClearArchive = async () => {
    const remaining = await clearArchivedOrders(orders);
    setOrders(remaining);
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem(SOUND_KEY, String(next));
    } catch {
      // Ignore
    }
    if (next) playBaristaChime();
  };

  const filteredOrders = useMemo(() => {
    if (selectedBranch === 'ALL') return orders;
    return orders.filter((o) => o.branch === selectedBranch);
  }, [orders, selectedBranch]);

  const newOrders = filteredOrders.filter((o) => o.status === 'new');
  const preparingOrders = filteredOrders.filter((o) => o.status === 'preparing');
  const readyOrders = filteredOrders.filter((o) => o.status === 'ready');
  const historyOrders = filteredOrders.filter(
    (o) => o.status === 'completed' || o.status === 'cancelled'
  );

  // Analytics calculations
  const validOrders = filteredOrders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((s, o) => s + o.total, 0);
  const avgCheck = validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const topProducts = useMemo(() => {
    const counts = new Map<string, { name: string; qty: number; sum: number }>();
    for (const o of validOrders) {
      for (const item of o.items) {
        const prev = counts.get(item.name) ?? { name: item.name, qty: 0, sum: 0 };
        prev.qty += item.quantity;
        prev.sum += item.price * item.quantity;
        counts.set(item.name, prev);
      }
    }
    return Array.from(counts.values())
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 6);
  }, [validOrders]);

  if (!session) {
    return <StaffLogin onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#F2F3F1] text-[#111817] flex flex-col">
      {/* Top Dark POS Header */}
      <header className="sticky top-0 z-40 bg-[#111817] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3.5 flex flex-wrap items-center justify-between gap-3">
          {/* Left: Brand & Sync Indicator */}
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-black overflow-hidden border border-[#6EE7C8]/40 shrink-0">
              <img
                src="/images/monaco-logo.png"
                alt="MONACO POS"
                className="h-full w-full object-cover scale-110"
              />
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm sm:text-base font-extrabold tracking-wider uppercase">
                  MONACO BARISTA
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                    backendMode === 'supabase' ||
                    (backendMode === 'local-server' && streamConnected)
                      ? 'bg-[#0A665C] text-[#6EE7C8]'
                      : 'bg-amber-500/20 text-amber-300'
                  }`}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                  {backendMode === 'supabase'
                    ? 'Cloud Live'
                    : backendMode === 'local-server'
                    ? 'Live Server'
                    : 'Автономно'}
                </span>
              </div>
              <p className="text-[11px] text-white/55 hidden sm:block">
                Отдельный терминал приёма заказов кофейни • г. Семей
              </p>
            </div>
          </div>

          {/* Right: Branch selector, test order, sound, integrations, logout */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Выбор филиала"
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
              onClick={loadOrders}
              title="Обновить заказы"
              className="p-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={toggleSound}
              title={soundEnabled ? 'Звук включён' : 'Звук выключен'}
              className={`p-2 rounded-xl border transition-colors cursor-pointer ${
                soundEnabled
                  ? 'bg-[#0A665C] border-[#6EE7C8]/40 text-[#6EE7C8]'
                  : 'bg-white/10 border-white/15 text-white/45'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            <button
              onClick={() => setIntegrationsOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold cursor-pointer"
            >
              <Settings className="w-4 h-4 text-[#6EE7C8]" />
              <span className="hidden md:inline">Telegram / Облако</span>
            </button>

            <button
              onClick={handleCreateTest}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6EE7C8] hover:bg-[#5adbb9] text-[#111817] text-xs font-extrabold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Тест-заказ
            </button>

            <button
              onClick={handleLogout}
              title="Закрыть смену"
              className="p-2 rounded-xl bg-white/10 hover:bg-red-500/25 border border-white/15 text-white/75 hover:text-red-300 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-6 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="bg-white rounded-2xl p-4 border border-[#111817]/8 shadow-sm">
            <span className="text-xs font-bold text-[#111817]/55">Ожидают приёма</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-3xl font-extrabold text-[#111817]">
                {newOrders.length}
              </span>
              {newOrders.length > 0 && (
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-[#E5A91D] text-[#111817]">
                  Новые!
                </span>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#111817]/8 shadow-sm">
            <span className="text-xs font-bold text-[#111817]/55">В работе на баре</span>
            <p className="text-3xl font-extrabold text-[#0A665C] mt-1">
              {preparingOrders.length}
            </p>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#111817]/8 shadow-sm">
            <span className="text-xs font-bold text-[#111817]/55">Готовы к выдаче</span>
            <p className="text-3xl font-extrabold text-emerald-600 mt-1">
              {readyOrders.length}
            </p>
          </div>

          <div className="bg-[#074E46] text-white rounded-2xl p-4 shadow-sm">
            <span className="text-xs font-bold text-[#6EE7C8]">Выручка смены</span>
            <p className="text-2xl sm:text-3xl font-extrabold mt-1">
              {formatPrice(totalRevenue)}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex bg-white p-1 rounded-xl border border-[#111817]/8 shadow-xs">
            <button
              onClick={() => setViewTab('board')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                viewTab === 'board'
                  ? 'bg-[#111817] text-white'
                  : 'text-[#111817]/65 hover:text-[#111817]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              Доска заказов ({newOrders.length + preparingOrders.length + readyOrders.length})
            </button>

            <button
              onClick={() => setViewTab('analytics')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                viewTab === 'analytics'
                  ? 'bg-[#111817] text-white'
                  : 'text-[#111817]/65 hover:text-[#111817]'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Аналитика смены
            </button>

            <button
              onClick={() => setViewTab('history')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                viewTab === 'history'
                  ? 'bg-[#111817] text-white'
                  : 'text-[#111817]/65 hover:text-[#111817]'
              }`}
            >
              <History className="w-4 h-4" />
              Архив ({historyOrders.length})
            </button>
          </div>

          {viewTab === 'history' && historyOrders.length > 0 && (
            <button
              onClick={handleClearArchive}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-[#111817]/10 text-xs font-bold text-[#111817]/70 hover:text-red-600 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Очистить архив
            </button>
          )}
        </div>

        {/* VIEW 1: LIVE KANBAN BOARD */}
        {viewTab === 'board' && (
          <>
            <div className="grid grid-cols-3 gap-2 lg:hidden">
              <button
                onClick={() => setMobileCol('new')}
                className={`py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  mobileCol === 'new'
                    ? 'bg-[#E5A91D] text-[#111817] border-[#E5A91D]'
                    : 'bg-white text-[#111817]/70 border-[#111817]/10'
                }`}
              >
                Новые ({newOrders.length})
              </button>
              <button
                onClick={() => setMobileCol('preparing')}
                className={`py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  mobileCol === 'preparing'
                    ? 'bg-[#0A665C] text-white border-[#0A665C]'
                    : 'bg-white text-[#111817]/70 border-[#111817]/10'
                }`}
              >
                В работе ({preparingOrders.length})
              </button>
              <button
                onClick={() => setMobileCol('ready')}
                className={`py-2.5 rounded-xl text-xs font-extrabold border cursor-pointer ${
                  mobileCol === 'ready'
                    ? 'bg-[#111817] text-white border-[#111817]'
                    : 'bg-white text-[#111817]/70 border-[#111817]/10'
                }`}
              >
                Готовы ({readyOrders.length})
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
              {/* Column 1: New */}
              <section
                className={`space-y-3 ${mobileCol !== 'new' ? 'hidden lg:block' : ''}`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E5A91D]" />
                    <h2 className="text-sm font-extrabold uppercase tracking-wider">
                      Новые заказы
                    </h2>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#111817]/10">
                    {newOrders.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <AnimatePresence>
                    {newOrders.map((o) => (
                      <OrderCard
                        key={o.id}
                        order={o}
                        nowMs={nowMs}
                        onStatusChange={handleStatusChange}
                      />
                    ))}
                  </AnimatePresence>
                  {newOrders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#111817]/15 bg-white/40 p-8 text-center text-xs text-[#111817]/50">
                      Ожидание новых заказов с клиентского сайта...
                    </div>
                  )}
                </div>
              </section>

              {/* Column 2: Preparing */}
              <section
                className={`space-y-3 ${
                  mobileCol !== 'preparing' ? 'hidden lg:block' : ''
                }`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#0A665C]" />
                    <h2 className="text-sm font-extrabold uppercase tracking-wider">
                      Готовятся на баре
                    </h2>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#111817]/10">
                    {preparingOrders.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <AnimatePresence>
                    {preparingOrders.map((o) => (
                      <OrderCard
                        key={o.id}
                        order={o}
                        nowMs={nowMs}
                        onStatusChange={handleStatusChange}
                      />
                    ))}
                  </AnimatePresence>
                  {preparingOrders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#111817]/15 bg-white/40 p-8 text-center text-xs text-[#111817]/50">
                      На баре сейчас свободно
                    </div>
                  )}
                </div>
              </section>

              {/* Column 3: Ready */}
              <section
                className={`space-y-3 ${mobileCol !== 'ready' ? 'hidden lg:block' : ''}`}
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <h2 className="text-sm font-extrabold uppercase tracking-wider">
                      Готовы к выдаче
                    </h2>
                  </div>
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-white border border-[#111817]/10">
                    {readyOrders.length}
                  </span>
                </div>

                <div className="space-y-3">
                  <AnimatePresence>
                    {readyOrders.map((o) => (
                      <OrderCard
                        key={o.id}
                        order={o}
                        nowMs={nowMs}
                        onStatusChange={handleStatusChange}
                      />
                    ))}
                  </AnimatePresence>
                  {readyOrders.length === 0 && (
                    <div className="rounded-2xl border border-dashed border-[#111817]/15 bg-white/40 p-8 text-center text-xs text-[#111817]/50">
                      Нет заказов, ожидающих гостя
                    </div>
                  )}
                </div>
              </section>
            </div>
          </>
        )}

        {/* VIEW 2: ANALYTICS */}
        {viewTab === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#111817]/8 space-y-5">
              <h3 className="text-lg font-extrabold">Показатели смены</h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-[#F8F8F6] rounded-2xl p-4">
                  <span className="text-xs text-[#111817]/55 font-bold">Всего заказов</span>
                  <p className="text-2xl font-extrabold mt-1">{validOrders.length}</p>
                </div>
                <div className="bg-[#F8F8F6] rounded-2xl p-4">
                  <span className="text-xs text-[#111817]/55 font-bold">Средний чек</span>
                  <p className="text-2xl font-extrabold text-[#0A665C] mt-1">
                    {formatPrice(avgCheck)}
                  </p>
                </div>
                <div className="bg-[#F8F8F6] rounded-2xl p-4">
                  <span className="text-xs text-[#111817]/55 font-bold">Самовывоз</span>
                  <p className="text-xl font-extrabold mt-1">
                    {validOrders.filter((o) => o.deliveryMethod === 'pickup').length}
                  </p>
                </div>
                <div className="bg-[#F8F8F6] rounded-2xl p-4">
                  <span className="text-xs text-[#111817]/55 font-bold">Доставка</span>
                  <p className="text-xl font-extrabold mt-1">
                    {validOrders.filter((o) => o.deliveryMethod === 'delivery').length}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#111817]/8 space-y-4">
              <h3 className="text-lg font-extrabold">Популярные позиции за смену</h3>
              {topProducts.length === 0 ? (
                <p className="text-sm text-[#111817]/55">Пока нет данных по продажам</p>
              ) : (
                <div className="space-y-2.5">
                  {topProducts.map((prod, idx) => (
                    <div
                      key={prod.name}
                      className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F8F6]"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-lg bg-[#111817] text-[#6EE7C8] text-xs font-extrabold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-sm font-extrabold">{prod.name}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs sm:text-sm">
                        <span className="font-bold text-[#111817]/65">{prod.qty} шт.</span>
                        <span className="font-extrabold text-[#0A665C]">
                          {formatPrice(prod.sum)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* VIEW 3: ARCHIVE */}
        {viewTab === 'history' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {historyOrders.length === 0 ? (
              <div className="col-span-full bg-white rounded-2xl p-10 text-center border border-[#111817]/8 text-sm text-[#111817]/55">
                Архив выданных и отменённых заказов пуст
              </div>
            ) : (
              historyOrders.map((o) => (
                <OrderCard
                  key={o.id}
                  order={o}
                  nowMs={nowMs}
                  onStatusChange={handleStatusChange}
                />
              ))
            )}
          </div>
        )}
      </main>

      <IntegrationsModal
        isOpen={integrationsOpen}
        onClose={() => setIntegrationsOpen(false)}
        onUpdated={loadOrders}
      />
    </div>
  );
}

export default App;
