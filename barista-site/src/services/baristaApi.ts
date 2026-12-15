import {
  DeliveryMethod,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  SEMEY_BRANCHES,
  SupabaseConfig,
  TelegramConfig,
} from '../types';

const LOCAL_API_BASE =
  import.meta.env.VITE_ORDER_API_URL || 'http://localhost:3001';

const SUPABASE_STORAGE_KEY = 'monaco_supabase_config_v1';
const DEFAULT_SUPABASE_URL = 'https://gbsrcaypfidaykzufmma.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_hUEsO7Lh76Z79MqBAYKJkQ_y-wxm5Z0';
const TG_STORAGE_KEY = 'monaco_barista_tg_config_v1';
const LOCAL_CACHE_KEY = 'monaco_barista_orders_cache_v1';

export type SyncBackendMode = 'supabase' | 'local-server' | 'demo-local';

export const getSupabaseConfig = (): SupabaseConfig | null => {
  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (envUrl && envKey) {
    return { url: envUrl.replace(/\/$/, ''), anonKey: envKey.trim() };
  }
  try {
    const raw = localStorage.getItem(SUPABASE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as SupabaseConfig;
      if (parsed.url && parsed.anonKey) {
        return { url: parsed.url.replace(/\/$/, ''), anonKey: parsed.anonKey.trim() };
      }
    }
  } catch {
    // Ignore
  }
  return {
    url: DEFAULT_SUPABASE_URL,
    anonKey: DEFAULT_SUPABASE_ANON_KEY,
  };
};

export const saveSupabaseConfig = (config: SupabaseConfig | null): void => {
  try {
    if (!config || !config.url.trim() || !config.anonKey.trim()) {
      localStorage.removeItem(SUPABASE_STORAGE_KEY);
    } else {
      localStorage.setItem(
        SUPABASE_STORAGE_KEY,
        JSON.stringify({
          url: config.url.trim().replace(/\/$/, ''),
          anonKey: config.anonKey.trim(),
        })
      );
    }
  } catch {
    // Ignore
  }
};

interface SupabaseOrderRow {
  id: string;
  order_number: string;
  created_at: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  total: number;
  customer_name: string;
  customer_phone: string;
  delivery_method: DeliveryMethod;
  payment_method: PaymentMethod;
  branch: string;
  comment: string;
  telegram_sent: boolean;
}

const rowToOrder = (r: SupabaseOrderRow): Order => ({
  id: r.id,
  orderNumber: r.order_number,
  createdAt: r.created_at,
  status: r.status,
  items: Array.isArray(r.items) ? r.items : [],
  subtotal: r.subtotal,
  discount: r.discount,
  total: r.total,
  customerName: r.customer_name,
  customerPhone: r.customer_phone,
  deliveryMethod: r.delivery_method,
  paymentMethod: r.payment_method,
  branch: r.branch,
  comment: r.comment || '',
  telegramSent: r.telegram_sent,
});

const orderToRow = (o: Order): SupabaseOrderRow => ({
  id: o.id,
  order_number: o.orderNumber,
  created_at: o.createdAt,
  status: o.status,
  items: o.items,
  subtotal: o.subtotal,
  discount: o.discount,
  total: o.total,
  customer_name: o.customerName,
  customer_phone: o.customerPhone,
  delivery_method: o.deliveryMethod,
  payment_method: o.paymentMethod,
  branch: o.branch,
  comment: o.comment,
  telegram_sent: Boolean(o.telegramSent),
});

export const createDemoSeedOrders = (): Order[] => {
  const now = Date.now();
  return [
    {
      id: 'seed-1023',
      orderNumber: '#MC-1023',
      createdAt: new Date(now - 3 * 60 * 1000).toISOString(),
      status: 'new',
      items: [
        {
          cartKey: 'raf-bounty__400 мл',
          id: 'raf-bounty',
          name: 'RAF Баунти',
          price: 1590,
          category: 'Авторские напитки',
          volume: '400 мл',
          quantity: 1,
        },
        {
          cartKey: 'macarons__80 г',
          id: 'macarons',
          name: 'Французские Макаронс',
          price: 1550,
          category: 'Десерты',
          volume: '80 г',
          quantity: 1,
        },
      ],
      subtotal: 3140,
      discount: 0,
      total: 3140,
      customerName: 'Айгерим',
      customerPhone: '+7 (707) 412-88-19',
      deliveryMethod: 'pickup',
      paymentMethod: 'kaspi',
      branch: SEMEY_BRANCHES[0].address,
      comment: 'Подойду через 10 минут, сироп без лишнего сахара',
    },
    {
      id: 'seed-1022',
      orderNumber: '#MC-1022',
      createdAt: new Date(now - 9 * 60 * 1000).toISOString(),
      status: 'preparing',
      items: [
        {
          cartKey: 'cappuccino__450 мл',
          id: 'cappuccino',
          name: 'Капучино',
          price: 1250,
          category: 'Горячий кофе',
          volume: '450 мл',
          quantity: 2,
        },
        {
          cartKey: 'croissant__90 г',
          id: 'croissant',
          name: 'Сливочный круассан',
          price: 1150,
          category: 'Десерты',
          volume: '90 г',
          quantity: 2,
        },
      ],
      subtotal: 4800,
      discount: 0,
      total: 4800,
      customerName: 'Данияр',
      customerPhone: '+7 (747) 905-34-10',
      deliveryMethod: 'delivery',
      paymentMethod: 'kaspi',
      branch: SEMEY_BRANCHES[6].address,
      comment: 'ул. Абая 94, БЦ, 3 этаж, офис 305',
    },
    {
      id: 'seed-1021',
      orderNumber: '#MC-1021',
      createdAt: new Date(now - 17 * 60 * 1000).toISOString(),
      status: 'ready',
      items: [
        {
          cartKey: 'bamble-tropic__400 мл',
          id: 'bamble-tropic',
          name: 'BAMBLE Тропик',
          price: 1590,
          category: 'Авторские напитки',
          volume: '400 мл',
          quantity: 1,
        },
      ],
      subtotal: 1590,
      discount: 0,
      total: 1590,
      customerName: 'Мадина',
      customerPhone: '+7 (700) 231-55-02',
      deliveryMethod: 'pickup',
      paymentMethod: 'card',
      branch: SEMEY_BRANCHES[0].address,
      comment: '',
    },
  ];
};

const isLocalhost = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
};

export const loadCachedOrders = (): Order[] => {
  try {
    const saved = localStorage.getItem(LOCAL_CACHE_KEY);
    if (saved) return JSON.parse(saved) as Order[];
  } catch {
    // Ignore
  }
  const seeded = createDemoSeedOrders();
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(seeded));
  } catch {
    // Ignore
  }
  return seeded;
};

export const saveCachedOrders = (orders: Order[]): void => {
  try {
    localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(orders));
  } catch {
    // Ignore
  }
};

const buildSupabaseHeaders = (
  anonKey: string,
  extra?: Record<string, string>
): Record<string, string> => {
  const headers: Record<string, string> = {
    apikey: anonKey,
    ...extra,
  };
  if (anonKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${anonKey}`;
  }
  return headers;
};

export const fetchBaristaOrders = async (): Promise<{
  mode: SyncBackendMode;
  orders: Order[];
}> => {
  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(
        `${sb.url}/rest/v1/orders?select=*&order=created_at.desc&limit=150`,
        {
          headers: buildSupabaseHeaders(sb.anonKey),
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as SupabaseOrderRow[];
        const mapped = rows.map(rowToOrder);
        saveCachedOrders(mapped);
        return { mode: 'supabase', orders: mapped };
      }
    } catch {
      // Fallback
    }
  }

  if (isLocalhost() || import.meta.env.VITE_ORDER_API_URL) {
    try {
      const res = await fetch(`${LOCAL_API_BASE}/api/orders`);
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; orders?: Order[] };
        if (data.ok && Array.isArray(data.orders)) {
          saveCachedOrders(data.orders);
          return { mode: 'local-server', orders: data.orders };
        }
      }
    } catch {
      // Fallback
    }
  }

  return { mode: 'demo-local', orders: loadCachedOrders() };
};

export const updateBaristaOrderStatus = async (
  orderId: string,
  status: OrderStatus,
  currentOrders: Order[]
): Promise<Order[]> => {
  const nextLocal = currentOrders.map((o) =>
    o.id === orderId ? { ...o, status } : o
  );
  saveCachedOrders(nextLocal);

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      await fetch(
        `${sb.url}/rest/v1/orders?id=eq.${encodeURIComponent(orderId)}`,
        {
          method: 'PATCH',
          headers: buildSupabaseHeaders(sb.anonKey, {
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify({ status }),
        }
      );
      return nextLocal;
    } catch {
      // Fallback
    }
  }

  if (isLocalhost() || import.meta.env.VITE_ORDER_API_URL) {
    try {
      await fetch(`${LOCAL_API_BASE}/api/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
    } catch {
      // Fallback
    }
  }

  return nextLocal;
};

export const clearArchivedOrders = async (currentOrders: Order[]): Promise<Order[]> => {
  const remaining = currentOrders.filter(
    (o) => o.status !== 'completed' && o.status !== 'cancelled'
  );
  saveCachedOrders(remaining);

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      await fetch(
        `${sb.url}/rest/v1/orders?status=in.(completed,cancelled)`,
        {
          method: 'DELETE',
          headers: buildSupabaseHeaders(sb.anonKey),
        }
      );
      return remaining;
    } catch {
      // Fallback
    }
  }

  if (isLocalhost() || import.meta.env.VITE_ORDER_API_URL) {
    try {
      await fetch(`${LOCAL_API_BASE}/api/orders/completed`, {
        method: 'DELETE',
      });
    } catch {
      // Fallback
    }
  }

  return remaining;
};

export const createBaristaTestOrder = async (
  branch: string,
  currentOrders: Order[]
): Promise<Order> => {
  let max = 1023;
  for (const o of currentOrders) {
    const m = o.orderNumber.match(/(\d+)/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > max) max = n;
    }
  }

  const draft: Order = {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderNumber: `#MC-${max + 1}`,
    createdAt: new Date().toISOString(),
    status: 'new',
    items: [
      {
        cartKey: 'raf-snickers__400 мл',
        id: 'raf-snickers',
        name: 'RAF Сникерс',
        price: 1590,
        category: 'Авторские напитки',
        volume: '400 мл',
        quantity: 1,
      },
      {
        cartKey: 'mochi__50 г',
        id: 'mochi',
        name: 'Японские Моти',
        price: 1170,
        category: 'Десерты',
        volume: '50 г',
        quantity: 2,
      },
    ],
    subtotal: 3930,
    discount: 0,
    total: 3930,
    customerName: 'Тестовый гость',
    customerPhone: '+7 (700) 578-55-44',
    deliveryMethod: 'pickup',
    paymentMethod: 'kaspi',
    branch: branch === 'ALL' ? SEMEY_BRANCHES[0].address : branch,
    comment: 'Тестовый заказ с панели бариста (кокосовое молоко)',
  };

  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(`${sb.url}/rest/v1/orders`, {
        method: 'POST',
        headers: buildSupabaseHeaders(sb.anonKey, {
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        }),
        body: JSON.stringify(orderToRow(draft)),
      });
      if (res.ok) {
        const rows = (await res.json()) as SupabaseOrderRow[];
        if (rows[0]) {
          const created = rowToOrder(rows[0]);
          saveCachedOrders([created, ...currentOrders]);
          return created;
        }
      }
    } catch {
      // Fallback
    }
  }

  if (isLocalhost() || import.meta.env.VITE_ORDER_API_URL) {
    try {
      const res = await fetch(`${LOCAL_API_BASE}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(draft),
      });
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; order?: Order };
        if (data.ok && data.order) {
          saveCachedOrders([data.order, ...currentOrders]);
          return data.order;
        }
      }
    } catch {
      // Fallback
    }
  }

  saveCachedOrders([draft, ...currentOrders]);
  return draft;
};

export const subscribeToOrderStream = (
  onEvent: (payload: { type: string; orders: Order[]; order?: Order }) => void,
  onStatus?: (connected: boolean) => void
): (() => void) => {
  if (getSupabaseConfig()) return () => {};
  if (!isLocalhost() && !import.meta.env.VITE_ORDER_API_URL) return () => {};

  let es: EventSource | null = null;
  try {
    es = new EventSource(`${LOCAL_API_BASE}/api/orders/stream`);
    es.onopen = () => onStatus?.(true);
    es.onerror = () => onStatus?.(false);
    es.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data) as {
          type: string;
          orders: Order[];
          order?: Order;
        };
        if (Array.isArray(parsed.orders)) {
          saveCachedOrders(parsed.orders);
          onEvent(parsed);
        }
      } catch {
        // Ignore
      }
    };
  } catch {
    onStatus?.(false);
  }

  return () => es?.close();
};

// Telegram helpers for Barista site
export const getTelegramConfig = (): TelegramConfig => {
  try {
    const raw = localStorage.getItem(TG_STORAGE_KEY);
    if (raw) return JSON.parse(raw) as TelegramConfig;
  } catch {
    // Ignore
  }
  return { botToken: '', chatId: '', enabled: false };
};

export const saveTelegramConfig = (config: TelegramConfig): void => {
  try {
    localStorage.setItem(TG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore
  }
};

export const detectTelegramChatId = async (
  botToken: string
): Promise<{ ok: boolean; chatId?: string; chatTitle?: string; error?: string }> => {
  const clean = botToken.trim();
  if (!clean) return { ok: false, error: 'Введите токен бота от @BotFather' };

  try {
    const res = await fetch(`https://api.telegram.org/bot${clean}/getUpdates?limit=10`);
    const data = (await res.json()) as {
      ok?: boolean;
      description?: string;
      result?: Array<{
        message?: { chat?: { id: number; title?: string; first_name?: string; username?: string } };
        my_chat_member?: { chat?: { id: number; title?: string; first_name?: string; username?: string } };
      }>;
    };
    if (!data.ok) return { ok: false, error: data.description || 'Неверный токен бота' };

    const updates = data.result ?? [];
    for (let i = updates.length - 1; i >= 0; i--) {
      const chat = updates[i].message?.chat ?? updates[i].my_chat_member?.chat;
      if (chat?.id) {
        return {
          ok: true,
          chatId: String(chat.id),
          chatTitle: chat.title || chat.first_name || chat.username || String(chat.id),
        };
      }
    }
    return {
      ok: false,
      error: 'Напишите вашему боту /start в Telegram и снова нажмите «Найти Chat ID».',
    };
  } catch {
    return { ok: false, error: 'Ошибка соединения с Telegram API' };
  }
};

export const sendOrderTelegramAlert = async (
  order: Order,
  cfg?: TelegramConfig
): Promise<{ ok: boolean; error?: string }> => {
  const config = cfg ?? getTelegramConfig();
  if (!config.enabled || !config.botToken.trim() || !config.chatId.trim()) {
    return { ok: false, error: 'Telegram-бот не включён' };
  }

  const lines = [
    `☕ <b>ЗАКАЗ ${order.orderNumber} — MONACO COFFEE</b>`,
    `📍 Филиал: ${order.branch}`,
    `🛍 Получение: ${order.deliveryMethod === 'delivery' ? 'Доставка' : 'Самовывоз'}`,
    '',
    ...order.items.map(
      (i) =>
        `• ${i.name}${i.volume ? ` (${i.volume})` : ''} × ${i.quantity} — <b>${(
          i.price * i.quantity
        ).toLocaleString('ru-RU')} ₸</b>`
    ),
    '',
    `💰 <b>Итого: ${order.total.toLocaleString('ru-RU')} ₸</b>`,
    `👤 ${order.customerName} (${order.customerPhone})`,
    order.comment ? `💬 ${order.comment}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${config.botToken.trim()}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: config.chatId.trim(),
          text: lines,
          parse_mode: 'HTML',
        }),
      }
    );
    const data = (await res.json()) as { ok?: boolean; description?: string };
    return data.ok ? { ok: true } : { ok: false, error: data.description };
  } catch {
    return { ok: false, error: 'Ошибка отправки в Telegram' };
  }
};

export const playBaristaChime = (): void => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [587.33, 880, 1174.66].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.12);
      gain.gain.setValueAtTime(0.001, now + idx * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.24, now + idx * 0.12 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.5);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.12);
      osc.stop(now + idx * 0.12 + 0.52);
    });
  } catch {
    // Safe ignore if browser blocks audio before interaction
  }
};
