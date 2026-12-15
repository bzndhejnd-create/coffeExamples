import React, { createContext, useContext, useEffect, useState } from 'react';
import { CartItem, Order, OrderFormData } from '../types/menu';
import { sendOrderToTelegram } from '../services/telegramService';
import {
  createRemoteOrder,
  fetchRemoteOrders,
  patchRemoteOrder,
  subscribeToLocalOrderStream,
} from '../services/orderBackend';

const ORDERS_STORAGE_KEY = 'monaco_customer_orders_cache_v1';
const ACTIVE_ORDER_KEY = 'monaco_active_customer_order_v1';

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
  allOrders: Order[];
  activeCustomerOrder: Order | null;
  placeOrder: (items: CartItem[], form: OrderFormData) => Promise<Order>;
  dismissActiveCustomerOrder: () => void;
}

const OrderContext = createContext<OrderContextType | undefined>(undefined);

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as Order[]) : [];
    } catch {
      return [];
    }
  });

  const [activeCustomerOrderId, setActiveCustomerOrderId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(ACTIVE_ORDER_KEY);
    } catch {
      return null;
    }
  });

  useEffect(() => {
    let active = true;

    const load = async () => {
      const res = await fetchRemoteOrders();
      if (active && res.orders) {
        setOrders(res.orders);
        try {
          localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(res.orders));
        } catch {
          // Ignore
        }
      }
    };

    load();

    // Instant SSE updates from local order server
    const unsubscribeStream = subscribeToLocalOrderStream((payload) => {
      if (!active) return;
      setOrders(payload.orders);
      try {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(payload.orders));
      } catch {
        // Ignore
      }
    });

    // Periodic poll (supports Supabase cloud sync + resilient reconnect)
    const timer = window.setInterval(load, 3000);

    return () => {
      active = false;
      unsubscribeStream();
      window.clearInterval(timer);
    };
  }, []);

  const placeOrder = async (items: CartItem[], form: OrderFormData): Promise<Order> => {
    const { subtotal, discount, total } = calculateOrderTotals(items);
    const id = `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const { order: createdOrder } = await createRemoteOrder(
      {
        id,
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
      },
      orders
    );

    const nextOrders = [createdOrder, ...orders.filter((o) => o.id !== createdOrder.id)];
    setOrders(nextOrders);
    setActiveCustomerOrderId(createdOrder.id);

    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(nextOrders));
      localStorage.setItem(ACTIVE_ORDER_KEY, createdOrder.id);
    } catch {
      // Ignore
    }

    sendOrderToTelegram(createdOrder).then((res) => {
      if (res.ok) {
        patchRemoteOrder(createdOrder.id, { telegramSent: true });
      }
    });

    return createdOrder;
  };

  const dismissActiveCustomerOrder = () => {
    setActiveCustomerOrderId(null);
    try {
      localStorage.removeItem(ACTIVE_ORDER_KEY);
    } catch {
      // Ignore
    }
  };

  const activeCustomerOrder =
    orders.find((o) => o.id === activeCustomerOrderId) ?? null;

  return (
    <OrderContext.Provider
      value={{
        allOrders: orders,
        activeCustomerOrder,
        placeOrder,
        dismissActiveCustomerOrder,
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
