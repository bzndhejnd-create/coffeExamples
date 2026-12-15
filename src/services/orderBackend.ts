import { CartItem, DeliveryMethod, Order, OrderStatus, PaymentMethod } from '../types/menu';

const LOCAL_API_BASE =
  import.meta.env.VITE_ORDER_API_URL || 'http://localhost:3001';

const SUPABASE_STORAGE_KEY = 'monaco_supabase_config_v1';
const DEFAULT_SUPABASE_URL = 'https://gbsrcaypfidaykzufmma.supabase.co';
const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_hUEsO7Lh76Z79MqBAYKJkQ_y-wxm5Z0';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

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
  items: CartItem[];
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

const isLocalhost = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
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

export type SyncBackendMode = 'supabase' | 'local-server' | 'offline';

export const fetchRemoteOrders = async (): Promise<{
  mode: SyncBackendMode;
  orders: Order[] | null;
}> => {
  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const res = await fetch(
        `${sb.url}/rest/v1/orders?select=*&order=created_at.desc&limit=100`,
        {
          headers: buildSupabaseHeaders(sb.anonKey),
        }
      );
      if (res.ok) {
        const rows = (await res.json()) as SupabaseOrderRow[];
        return {
          mode: 'supabase',
          orders: rows
            .filter((r) => !r.id.startsWith('__system_'))
            .map(rowToOrder),
        };
      }
    } catch {
      // Fallback below
    }
  }

  if (isLocalhost() || import.meta.env.VITE_ORDER_API_URL) {
    try {
      const res = await fetch(`${LOCAL_API_BASE}/api/orders`);
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; orders?: Order[] };
        if (data.ok && Array.isArray(data.orders)) {
          return { mode: 'local-server', orders: data.orders };
        }
      }
    } catch {
      // Local server not running
    }
  }

  return { mode: 'offline', orders: null };
};

export const createRemoteOrder = async (
  draft: Omit<Order, 'orderNumber'> & { orderNumber?: string },
  existingOrders: Order[]
): Promise<{ mode: SyncBackendMode; order: Order }> => {
  let max = 1000;
  for (const o of existingOrders) {
    const m = o.orderNumber.match(/(\d+)/);
    if (m) {
      const n = parseInt(m[1], 10);
      if (n > max) max = n;
    }
  }
  const fallbackOrder: Order = {
    ...draft,
    orderNumber: draft.orderNumber || `#MC-${max + 1}`,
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
        body: JSON.stringify(orderToRow(fallbackOrder)),
      });
      if (res.ok) {
        const rows = (await res.json()) as SupabaseOrderRow[];
        if (rows[0]) {
          return { mode: 'supabase', order: rowToOrder(rows[0]) };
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
        body: JSON.stringify(fallbackOrder),
      });
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; order?: Order };
        if (data.ok && data.order) {
          return { mode: 'local-server', order: data.order };
        }
      }
    } catch {
      // Fallback
    }
  }

  return { mode: 'offline', order: fallbackOrder };
};

export const patchRemoteOrder = async (
  orderId: string,
  patch: Partial<Pick<Order, 'status' | 'telegramSent'>>
): Promise<boolean> => {
  const sb = getSupabaseConfig();
  if (sb) {
    try {
      const body: Record<string, unknown> = {};
      if (patch.status) body.status = patch.status;
      if (typeof patch.telegramSent === 'boolean') body.telegram_sent = patch.telegramSent;

      const res = await fetch(
        `${sb.url}/rest/v1/orders?id=eq.${encodeURIComponent(orderId)}`,
        {
          method: 'PATCH',
          headers: buildSupabaseHeaders(sb.anonKey, {
            'Content-Type': 'application/json',
          }),
          body: JSON.stringify(body),
        }
      );
      if (res.ok) return true;
    } catch {
      // Fallback
    }
  }

  if (isLocalhost() || import.meta.env.VITE_ORDER_API_URL) {
    try {
      const res = await fetch(
        `${LOCAL_API_BASE}/api/orders/${encodeURIComponent(orderId)}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        }
      );
      if (res.ok) return true;
    } catch {
      // Fallback
    }
  }

  return false;
};

export const subscribeToLocalOrderStream = (
  onEvent: (payload: { type: string; orders: Order[]; order?: Order }) => void,
  onStatusChange?: (connected: boolean) => void
): (() => void) => {
  if (getSupabaseConfig()) {
    return () => {};
  }
  if (!isLocalhost() && !import.meta.env.VITE_ORDER_API_URL) {
    return () => {};
  }

  let es: EventSource | null = null;
  try {
    es = new EventSource(`${LOCAL_API_BASE}/api/orders/stream`);
    es.onopen = () => onStatusChange?.(true);
    es.onerror = () => onStatusChange?.(false);
    es.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data) as {
          type: string;
          orders: Order[];
          order?: Order;
        };
        if (Array.isArray(parsed.orders)) {
          onEvent(parsed);
        }
      } catch {
        // Ignore malformed frame
      }
    };
  } catch {
    onStatusChange?.(false);
  }

  return () => {
    es?.close();
  };
};
