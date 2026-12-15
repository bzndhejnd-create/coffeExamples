import React, { createContext, useContext, useState } from 'react';
import { buildSupabaseHeaders, getSupabaseConfig } from '../services/orderBackend';

export interface CustomerUser {
  digits: string;
  phone: string;
  name: string;
  verified: boolean;
  createdAt: string;
}

type AuthModalTab = 'login' | 'register' | 'profile';

interface AuthContextType {
  user: CustomerUser | null;
  isAuthModalOpen: boolean;
  authModalTab: AuthModalTab;
  openAuthModal: (tab?: AuthModalTab) => void;
  closeAuthModal: () => void;
  loginWithPassword: (
    phoneDigits: string,
    formattedPhone: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  startRegistrationOtp: (
    name: string,
    phoneDigits: string,
    formattedPhone: string
  ) => Promise<{ ok: boolean; simulatedCode?: string; error?: string }>;
  completeRegistration: (
    name: string,
    phoneDigits: string,
    formattedPhone: string,
    password: string,
    enteredCode: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
}

const AUTH_SESSION_KEY = 'monaco_customer_auth_v1';

const hashCustomerPassword = async (
  phoneDigits: string,
  password: string
): Promise<string> => {
  const payload = `monaco_cust_v1:${phoneDigits}:${password}`;
  const buf = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(payload)
  );
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
};

interface StoredCustomerProfile {
  digits: string;
  phone: string;
  name: string;
  passwordHash: string;
  verified: boolean;
  createdAt: string;
}

const fetchCustomerFromCloud = async (
  phoneDigits: string
): Promise<StoredCustomerProfile | null> => {
  const sb = getSupabaseConfig();
  const rowId = `__user_${phoneDigits}`;
  const res = await fetch(
    `${sb.url}/rest/v1/orders?id=eq.${encodeURIComponent(rowId)}&select=items`,
    { headers: buildSupabaseHeaders(sb.anonKey) }
  );
  if (!res.ok) {
    throw new Error('Не удалось связаться с базой аккаунтов');
  }
  const rows = (await res.json()) as Array<{ items?: unknown }>;
  if (rows[0] && Array.isArray(rows[0].items) && rows[0].items[0]) {
    return rows[0].items[0] as StoredCustomerProfile;
  }
  return null;
};

const saveCustomerToCloud = async (profile: StoredCustomerProfile): Promise<void> => {
  const sb = getSupabaseConfig();
  const rowId = `__user_${profile.digits}`;
  const rowPayload = {
    id: rowId,
    order_number: 'USER-PROFILE',
    created_at: profile.createdAt,
    status: 'customer_profile',
    items: [profile],
    subtotal: 0,
    discount: 0,
    total: 0,
    customer_name: profile.name,
    customer_phone: profile.phone,
    delivery_method: 'pickup',
    payment_method: 'kaspi',
    branch: 'SYSTEM',
    comment: 'Verified customer account',
    telegram_sent: false,
  };

  const res = await fetch(`${sb.url}/rest/v1/orders`, {
    method: 'POST',
    headers: buildSupabaseHeaders(sb.anonKey, {
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    }),
    body: JSON.stringify(rowPayload),
  });

  if (!res.ok) {
    throw new Error('Не удалось сохранить аккаунт в облако');
  }
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<CustomerUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_SESSION_KEY);
      return saved ? (JSON.parse(saved) as CustomerUser) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<AuthModalTab>('login');
  const [pendingOtp, setPendingOtp] = useState<{
    digits: string;
    code: string;
    expiresAt: number;
  } | null>(null);

  const openAuthModal = (tab?: AuthModalTab) => {
    if (tab) {
      setAuthModalTab(tab);
    } else {
      setAuthModalTab(user ? 'profile' : 'register');
    }
    setIsAuthModalOpen(true);
  };

  const closeAuthModal = () => setIsAuthModalOpen(false);

  const persistSession = (nextUser: CustomerUser | null) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch {
      // Ignore
    }
  };

  const loginWithPassword = async (
    phoneDigits: string,
    _formattedPhone: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    try {
      const existing = await fetchCustomerFromCloud(phoneDigits);
      if (!existing) {
        return {
          ok: false,
          error: 'Аккаунт с этим номером не найден. Перейдите во вкладку «Регистрация».',
        };
      }

      const enteredHash = await hashCustomerPassword(phoneDigits, password);
      if (enteredHash !== existing.passwordHash) {
        return { ok: false, error: 'Неверный пароль' };
      }

      persistSession({
        digits: existing.digits,
        phone: existing.phone,
        name: existing.name,
        verified: true,
        createdAt: existing.createdAt,
      });
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Ошибка подключения к серверу. Проверьте интернет.',
      };
    }
  };

  const startRegistrationOtp = async (
    name: string,
    phoneDigits: string,
    _formattedPhone: string
  ): Promise<{ ok: boolean; simulatedCode?: string; error?: string }> => {
    if (name.trim().length < 2) {
      return { ok: false, error: 'Введите ваше имя (минимум 2 буквы)' };
    }

    try {
      const existing = await fetchCustomerFromCloud(phoneDigits);
      if (existing) {
        return {
          ok: false,
          error: 'Этот номер уже зарегистрирован. Войдите по паролю.',
        };
      }
    } catch {
      return { ok: false, error: 'Не удалось проверить номер. Проверьте интернет.' };
    }

    const code = String(Math.floor(1000 + Math.random() * 9000));
    setPendingOtp({
      digits: phoneDigits,
      code,
      expiresAt: Date.now() + 5 * 60 * 1000,
    });

    try {
      const res = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneDigits, code }),
      });
      if (res.ok) {
        const data = (await res.json()) as { ok?: boolean; simulated?: boolean };
        if (data.ok && data.simulated === false) {
          return { ok: true };
        }
      }
    } catch {
      // Fallback to in-app push code notification
    }

    return { ok: true, simulatedCode: code };
  };

  const completeRegistration = async (
    name: string,
    phoneDigits: string,
    formattedPhone: string,
    password: string,
    enteredCode: string
  ): Promise<{ ok: boolean; error?: string }> => {
    if (!pendingOtp || pendingOtp.digits !== phoneDigits) {
      return { ok: false, error: 'Сначала запросите код подтверждения' };
    }
    if (Date.now() > pendingOtp.expiresAt) {
      return { ok: false, error: 'Срок действия кода истёк. Запросите новый код.' };
    }
    if (enteredCode.trim() !== pendingOtp.code) {
      return { ok: false, error: 'Неверный 4-значный код подтверждения' };
    }

    try {
      const passwordHash = await hashCustomerPassword(phoneDigits, password);
      const createdAt = new Date().toISOString();
      await saveCustomerToCloud({
        digits: phoneDigits,
        phone: formattedPhone,
        name: name.trim(),
        passwordHash,
        verified: true,
        createdAt,
      });

      setPendingOtp(null);
      persistSession({
        digits: phoneDigits,
        phone: formattedPhone,
        name: name.trim(),
        verified: true,
        createdAt,
      });

      return { ok: true };
    } catch {
      return { ok: false, error: 'Ошибка сохранения профиля. Попробуйте снова.' };
    }
  };

  const logout = () => {
    persistSession(null);
    setIsAuthModalOpen(false);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthModalOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        loginWithPassword,
        startRegistrationOtp,
        completeRegistration,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
