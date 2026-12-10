export type MenuCategory =
  | 'Горячий кофе'
  | 'Холодный кофе'
  | 'Авторские напитки'
  | 'Лимонады и чай'
  | 'Десерты';

export interface MenuVariant {
  label: string;
  price: number;
}

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: MenuCategory;
  image: string;
  volume?: string;
  variants?: MenuVariant[];
  badge?: string;
}

export interface MenuAddon {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  cartKey: string;
  id: string;
  name: string;
  price: number;
  category: MenuCategory;
  image: string;
  volume?: string;
  quantity: number;
}

export type DeliveryMethod = 'pickup' | 'delivery';

export type PaymentMethod = 'kaspi' | 'card' | 'cash';

export interface OrderFormData {
  name: string;
  phone: string;
  branch: string;
  comment: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
}

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  customerName: string;
  customerPhone: string;
  deliveryMethod: DeliveryMethod;
  paymentMethod: PaymentMethod;
  branch: string;
  comment: string;
  telegramSent?: boolean;
}

export interface TelegramConfig {
  botToken: string;
  chatId: string;
  enabled: boolean;
}
