import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CartItem, Order, OrderFormData, OrderStatus } from '../types/menu';
import { SEMEY_BRANCHES } from '../data/menuData';
import { playOrderChime, sendOrderToTelegram } from '../services/telegramService';

const ORDERS_STORAGE_KEY = 'monaco_orders_v1';
const ACTIVE_ORDER_KEY = 'monaco_active_customer_order_v1';
const SOUND_PREF_KEY = 'monaco_barista_sound_v1';
const CHANNEL_NAME = 'monaco_orders_realtime';

const createSeedOrders = (): Order[] => {
  const now = Date.now();
  return [
    {
      id: 'seed-1023',
      orderNumber: '#MC-1023',
      createdAt: new Date(now - 4 * 60 * 1000).toISOString(),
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
          image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=800&q=80',
        },
        {
          cartKey: 'macarons__80 г',
          id: 'macarons',
          name: 'Французские Макаронс',
          price: 1550,
          category: 'Десерты',
          volume: '80 г',
          quantity: 1,
          image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=800&q=80',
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
      createdAt: new Date(now - 11 * 60 * 1000).toISOString(),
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
          image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
        },
        {
          cartKey: 'croissant__90 г',
          id: 'croissant',
          name: 'Сливочный круассан',
          price: 1150,
          category: 'Десерты',
          volume: '90 г',
          quantity: 2,
          image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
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
      createdAt: new Date(now - 19 * 60 * 1000).toISOString(),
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
          image: 'https://images.unsplash.com/photo-1499961024600-ad094db305cc?auto=format&fit=crop&w=800&q=80',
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

export const isEveningDiscountTime = (): boolean => {
  const hour = new Date().getHours();
  return hour >= 20 && hour <= 23;
};

export const calculateOrderTotals = (
  items: CartItem[],
  forceEveningPromo?: boolean
): { subtotal: number; discount: number; total: number; eveningApplied: boolean } => {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const eveningActive = forceEveningPromo ?? isEveningDiscountTime();
  const dessertSubtotal = items
    .filter((item) => item.category === 'Десерты')
    .reduce((sum, item) => sum + item.price * item.quantity, 0);

  const discount = eveningActive && dessertSubtotal > 0 ? Math.round(dessertSubtotal * 0.1) : 0;
  return {
    subtotal,
    discount,
    total: Math.max(0, subtotal - discount),
    eveningApplied: discount > 0,
  };
};

interface OrderContextType {
  orders: Order[];
  activeCustomerOrder: Order | null;
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;
  placeOrder: (items: CartItem[], form: OrderFormData) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  createTestOrder: (branchAddress?: string) => Promise<Order>;
  dismissActiveCustomerOrder: () => void;
  clearCompletedOrders: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as Order[];
      }
      const seeded = createSeedOrders();
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    } catch {
      return createSeedOrders();
    }
  });

  const [activeCustomerOrderId, setActiveCustomerOrderId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ACTIVE_ORDER_KEY);
    } catch {
      return null;
    }
  });

  const [soundEnabled, setSoundEnabledState] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(SOUND_PREF_KEY);
      return saved ? saved === 'true' : true;
    } catch {
      return true;
    }
  });

  const soundEnabledRef = useRef(soundEnabled);
  soundEnabledRef.current = soundEnabled;

  const channelRef = useRef<BroadcastChannel | null>(null);

  const setSoundEnabled = (enabled: boolean) => {
    setSoundEnabledState(enabled);
    try {
      localStorage.setItem(SOUND_PREF_KEY, String(enabled));
    } catch {
      // Ignore
    }
  };

  const persistAndBroadcast = useCallback(
    (nextOrders: Order[], eventType: 'NEW_ORDER' | 'SYNC') => {
      setOrders(nextOrders);
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
      } catch {
        // Ignore
      }
      try {
        channelRef.current?.postMessage({ type: eventType, orders: nextOrders });
      } catch {
        // Ignore
      }
    },
    []
  );

  useEffect(() => {
    if (typeof BroadcastChannel !== 'undefined') {
      const ch = new BroadcastChannel(CHANNEL_NAME);
      channelRef.current = ch;
      ch.onmessage = (event: MessageEvent<{ type?: string; orders?: Order[] }>) => {
        if (event.data?.orders) {
          setOrders(event.data.orders);
          if (event.data.type === 'NEW_ORDER' && soundEnabledRef.current) {
            playOrderChime();
          }
        }
      };
    }

    const onStorage = (e: StorageEvent) => {
      if (e.key === ORDERS_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as Order[];
          setOrders(parsed);
        } catch {
          // Ignore
        }
      }
      if (e.key === ACTIVE_ORDER_KEY) {
        setActiveCustomerOrderId(e.newValue);
      }
    };

    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('storage', onStorage);
      channelRef.current?.close();
    };
  }, []);

  const generateNextOrderNumber = (currentOrders: Order[]): string => {
    let maxNum = 1023;
    for (const o of currentOrders) {
      const match = o.orderNumber.match(/(\d+)/);
      if (match) {
        const n = parseInt(match[1], 10);
        if (n > maxNum) maxNum = n;
      }
    }
    return `#MC-${maxNum + 1}`;
  };

  const placeOrder = async (items: CartItem[], form: OrderFormData): Promise<Order> => {
    const { subtotal, discount, total } = calculateOrderTotals(items);
    const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const orderNumber = generateNextOrderNumber(orders);

    const newOrder: Order = {
      id,
      orderNumber,
      createdAt: new Date().toISOString(),
      status: 'new',
      items,
      subtotal,
      discount,
      total,
      customerName: form.name.trim(),
      customerPhone: form.phone.trim(),
      deliveryMethod: form.deliveryMethod,
      paymentMethod: form.paymentMethod,
      branch: form.branch,
      comment: form.comment.trim(),
    };

    const nextOrders = [newOrder, ...orders];
    persistAndBroadcast(nextOrders, 'NEW_ORDER');

    setActiveCustomerOrderId(newOrder.id);
    try {
      localStorage.setItem(ACTIVE_ORDER_KEY, newOrder.id);
    } catch {
      // Ignore
    }

    // Fire Telegram notification asynchronously and record status if sent
    sendOrderToTelegram(newOrder).then((res) => {
      if (res.ok) {
        setOrders((curr) => {
          const updated = curr.map((o) =>
            o.id === newOrder.id ? { ...o, telegramSent: true } : o
          );
          try {
            localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(updated));
            channelRef.current?.postMessage({ type: 'SYNC', orders: updated });
          } catch {
            // Ignore
          }
          return updated;
        });
      }
    });

    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    const nextOrders = orders.map((o) => (o.id === orderId ? { ...o, status } : o));
    persistAndBroadcast(nextOrders, 'SYNC');
  };

  const createTestOrder = async (branchAddress?: string): Promise<Order> => {
    const sampleItems: CartItem[] = [
      {
        cartKey: 'raf-snickers__400 мл',
        id: 'raf-snickers',
        name: 'RAF Сникерс',
        price: 1590,
        category: 'Авторские напитки',
        volume: '400 мл',
        quantity: 1,
        image: 'https://images.unsplash.com/photo-1592663527359-cf6642f54cff?auto=format&fit=crop&w=800&q=80',
      },
      {
        cartKey: 'mochi__50 г',
        id: 'mochi',
        name: 'Японские Моти',
        price: 1170,
        category: 'Десерты',
        volume: '50 г',
        quantity: 2,
        image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=800&q=80',
      },
    ];

    if (soundEnabledRef.current) {
      playOrderChime();
    }

    return placeOrder(sampleItems, {
      name: 'Тестовый гость',
      phone: '+7 (700) 578-55-44',
      branch: branchAddress && branchAddress !== 'ALL' ? branchAddress : SEMEY_BRANCHES[0].address,
      comment: 'Тестовый заказ из панели бариста (альтернативное молоко)',
      deliveryMethod: 'pickup',
      paymentMethod: 'kaspi',
    });
  };

  const dismissActiveCustomerOrder = () => {
    setActiveCustomerOrderId(null);
    try {
      localStorage.removeItem(ACTIVE_ORDER_KEY);
    } catch {
      // Ignore
    }
  };

  const clearCompletedOrders = () => {
    const nextOrders = orders.filter(
      (o) => o.status !== 'completed' && o.status !== 'cancelled'
    );
    persistAndBroadcast(nextOrders, 'SYNC');
  };

  const activeCustomerOrder =
    orders.find((o) => o.id === activeCustomerOrderId) ?? null;

  return (
    <OrderContext.Provider
      value={{
        orders,
        activeCustomerOrder,
        soundEnabled,
        setSoundEnabled,
        placeOrder,
        updateOrderStatus,
        createTestOrder,
        dismissActiveCustomerOrder,
        clearCompletedOrders,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = (): OrderContextType => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
};
