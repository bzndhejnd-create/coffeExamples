export type DeliveryMethod = 'pickup' | 'delivery';
export type PaymentMethod = 'kaspi' | 'card' | 'cash';
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed' | 'cancelled';

export interface OrderAddon {
  id: string;
  name: string;
  price: number;
}

export interface OrderItem {
  cartKey: string;
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  volume?: string;
  addons?: OrderAddon[];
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
  registerCode: string;
  label: string;
  address: string;
  defaultPin: string;
}

export const MANAGER_DEFAULT_PIN = '9000';

export const SEMEY_BRANCHES: BranchInfo[] = [
  {
    id: 'valikhanova',
    registerCode: 'Касса №1',
    label: 'Ч. Валиханова, 153а/1',
    address: 'ул. Ч. Валиханова, 153а/1',
    defaultPin: '1010',
  },
  {
    id: 'glinki',
    registerCode: 'Касса №2',
    label: 'Глинки, 16/5',
    address: 'ул. Глинки, 16/5',
    defaultPin: '2020',
  },
  {
    id: 'shugaeva',
    registerCode: 'Касса №3',
    label: 'Шугаева, 28/2',
    address: 'ул. Шугаева, 28/2',
    defaultPin: '3030',
  },
  {
    id: 'momyshuly',
    registerCode: 'Касса №4',
    label: 'Б. Момышулы, 14а',
    address: 'ул. Б. Момышулы, 14а',
    defaultPin: '4040',
  },
  {
    id: 'shakarima',
    registerCode: 'Касса №5',
    label: 'Шакарима, 75/а',
    address: 'пр. Шакарима, 75/а',
    defaultPin: '5050',
  },
  {
    id: 'karagaily',
    registerCode: 'Касса №6',
    label: 'Карагайлы, 28/1',
    address: 'мкр. Карагайлы, 28/1',
    defaultPin: '6060',
  },
  {
    id: 'mukhamedkhanova',
    registerCode: 'Касса №7',
    label: 'К. Мухамедханова, 4/2',
    address: 'ул. К. Мухамедханова, 4/2',
    defaultPin: '7070',
  },
  {
    id: 'zataevicha',
    registerCode: 'Касса №8',
    label: 'Затаевича, 31',
    address: 'ул. Затаевича, 31',
    defaultPin: '8080',
  },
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
  branch: string; // 'ALL' for manager, exact branch address for cashier/barista
  registerTitle: string;
  loginAt: string;
}
