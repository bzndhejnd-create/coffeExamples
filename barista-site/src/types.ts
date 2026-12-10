export type DeliveryMethod = 'pickup' | 'delivery';
export type PaymentMethod = 'kaspi' | 'card' | 'cash';
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface OrderItem {
  cartKey: string;
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  volume?: string;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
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

export interface BranchInfo {
  id: string;
  label: string;
  address: string;
}

export const SEMEY_BRANCHES: BranchInfo[] = [
  { id: 'valikhanova', label: 'Ч. Валиханова, 153а/1', address: 'ул. Ч. Валиханова, 153а/1' },
  { id: 'glinki', label: 'Глинки, 16/5', address: 'ул. Глинки, 16/5' },
  { id: 'shugaeva', label: 'Шугаева, 28/2', address: 'ул. Шугаева, 28/2' },
  { id: 'momyshuly', label: 'Б. Момышулы, 14а', address: 'ул. Б. Момышулы, 14а' },
  { id: 'shakarima', label: 'Шакарима, 75/а', address: 'пр. Шакарима, 75/а' },
  { id: 'karagaily', label: 'Карагайлы, 28/1', address: 'мкр. Карагайлы, 28/1' },
  { id: 'mukhamedkhanova', label: 'К. Мухамедханова, 4/2', address: 'ул. К. Мухамедханова, 4/2' },
  { id: 'zataevicha', label: 'Затаевича, 31', address: 'ул. Затаевича, 31' },
];

export const formatPrice = (price: number): string =>
  `${price.toLocaleString('ru-RU')} ₸`;

export interface TelegramConfig {
  botToken: string;
  chatId: string;
  enabled: boolean;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export interface StaffSession {
  role: 'manager' | 'barista';
  branch: string; // 'ALL' or specific address
}
