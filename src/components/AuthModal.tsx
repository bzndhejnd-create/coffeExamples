import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Phone,
  Lock,
  User,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  MessageSquare,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { formatKzPhone, validateKzPhone } from '../utils/phoneUtils';
import { formatPrice } from '../data/menuData';
import { OrderStatus } from '../types/menu';

const STATUS_NAMES: Record<OrderStatus, { text: string; color: string }> = {
  new: { text: 'Отправлен на кассу', color: 'bg-amber-100 text-amber-800' },
  preparing: { text: 'Готовится', color: 'bg-[#0A665C]/15 text-[#0A665C]' },
  ready: { text: 'Готов к выдаче!', color: 'bg-emerald-100 text-emerald-800' },
  completed: { text: 'Выдан', color: 'bg-gray-100 text-gray-700' },
  cancelled: { text: 'Отменён', color: 'bg-red-100 text-red-700' },
};

export const AuthModal: React.FC = () => {
  const {
    user,
    isAuthModalOpen,
    authModalTab,
    openAuthModal,
    closeAuthModal,
    loginWithPassword,
    startRegistrationOtp,
    completeRegistration,
    logout,
  } = useAuth();

  const { allOrders } = useOrders();

  const [name, setName] = useState('');
  const [phoneInput, setPhoneInput] = useState('+7 ');
  const [password, setPassword] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpInput, setOtpInput] = useState('');
  const [pushBannerCode, setPushBannerCode] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthModalOpen) {
      setError('');
      setOtpStep(false);
      setOtpInput('');
      setPushBannerCode(null);
    }
  }, [isAuthModalOpen, authModalTab]);

  const handlePhoneChange = (val: string) => {
    setPhoneInput(formatKzPhone(val));
    setError('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateKzPhone(phoneInput);
    if (!check.valid) {
      setError(check.error || 'Некорректный номер');
      return;
    }
    if (password.length < 4) {
      setError('Введите пароль (минимум 4 символа)');
      return;
    }

    setBusy(true);
    setError('');
    const res = await loginWithPassword(check.digits, check.formatted, password);
    setBusy(false);

    if (res.ok) {
      closeAuthModal();
    } else {
      setError(res.error || 'Ошибка входа');
    }
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateKzPhone(phoneInput);
    if (!check.valid) {
      setError(check.error || 'Некорректный номер');
      return;
    }
    if (name.trim().length < 2) {
      setError('Укажите ваше имя');
      return;
    }
    if (password.length < 4) {
      setError('Придумайте пароль минимум из 4 символов');
      return;
    }

    setBusy(true);
    setError('');
    const res = await startRegistrationOtp(name, check.digits, check.formatted);
    setBusy(false);

    if (!res.ok) {
      setError(res.error || 'Ошибка отправки кода');
      return;
    }

    setOtpStep(true);
    if (res.simulatedCode) {
      setPushBannerCode(res.simulatedCode);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateKzPhone(phoneInput);
    setBusy(true);
    setError('');
    const res = await completeRegistration(
      name,
      check.digits,
      check.formatted,
      password,
      otpInput
    );
    setBusy(false);

    if (res.ok) {
      setPushBannerCode(null);
      closeAuthModal();
    } else {
      setError(res.error || 'Неверный код');
    }
  };

  const myOrders = user
    ? allOrders.filter(
        (o) => o.customerPhone.replace(/\D/g, '') === user.digits
      )
    : [];

  return (
    <AnimatePresence>
      {isAuthModalOpen && (
        <>
          {/* Simulated SMS Push Toast at top of screen when no paid SMS key is set */}
          {pushBannerCode && (
            <motion.div
              initial={{ opacity: 0, y: -40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
              className="fixed top-4 left-1/2 -translate-x-1/2 z-[70] w-[92%] max-w-sm bg-[#111817] text-white rounded-2xl p-4 shadow-2xl border border-[#6EE7C8]/40 flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-[#0A665C] flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4 text-[#6EE7C8]" />
              </div>
              <div className="flex-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-extrabold text-[#6EE7C8]">
                    SMS • MONACO COFFEE
                  </span>
                  <span className="text-[10px] text-white/50">сейчас</span>
                </div>
                <p className="mt-1 text-white/90">
                  Ваш проверочный код:{' '}
                  <button
                    type="button"
                    onClick={() => setOtpInput(pushBannerCode)}
                    className="font-mono text-sm font-extrabold text-[#6EE7C8] underline cursor-pointer"
                  >
                    {pushBannerCode}
                  </button>{' '}
                  <span className="text-white/55">(нажмите, чтобы подставить)</span>
                </p>
              </div>
            </motion.div>
          )}

          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeAuthModal}
            className="fixed inset-0 z-[60] bg-[#111817]/55 backdrop-blur-sm"
          />

          {/* Modal Dialog */}
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="pointer-events-auto w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#111817]/10 overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-5 bg-[#111817] text-white flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-5 h-5 text-[#6EE7C8]" />
                  <h3 className="text-lg font-extrabold">
                    {user && authModalTab === 'profile'
                      ? 'Личный кабинет'
                      : 'Вход и регистрация'}
                  </h3>
                </div>
                <button
                  onClick={closeAuthModal}
                  aria-label="Закрыть"
                  className="p-1.5 rounded-xl hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs when not logged in */}
              {(!user || authModalTab !== 'profile') && (
                <div className="grid grid-cols-2 bg-[#F8F8F6] p-1.5 border-b border-[#111817]/8">
                  <button
                    type="button"
                    onClick={() => openAuthModal('register')}
                    className={`py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                      authModalTab === 'register'
                        ? 'bg-[#111817] text-white'
                        : 'text-[#111817]/65 hover:text-[#111817]'
                    }`}
                  >
                    Регистрация
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('login')}
                    className={`py-2.5 rounded-xl text-xs font-extrabold transition-colors cursor-pointer ${
                      authModalTab === 'login'
                        ? 'bg-[#111817] text-white'
                        : 'text-[#111817]/65 hover:text-[#111817]'
                    }`}
                  >
                    Уже есть аккаунт
                  </button>
                </div>
              )}

              {/* Body */}
              <div className="p-6 overflow-y-auto">
                {user && authModalTab === 'profile' ? (
                  <div className="space-y-5">
                    <div className="bg-[#F8F8F6] rounded-2xl p-4 border border-[#111817]/8 flex items-center justify-between">
                      <div>
                        <p className="text-base font-extrabold text-[#111817]">
                          {user.name}
                        </p>
                        <p className="text-xs font-bold text-[#0A665C] flex items-center gap-1 mt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {user.phone} • Подтверждён
                        </p>
                      </div>
                      <button
                        onClick={logout}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#111817]/10 text-xs font-bold text-red-600 hover:bg-red-50 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Выйти
                      </button>
                    </div>

                    <div className="space-y-2.5">
                      <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#111817]/55">
                        Мои заказы ({myOrders.length})
                      </h4>
                      {myOrders.length === 0 ? (
                        <p className="text-xs text-[#111817]/55 bg-[#F8F8F6] rounded-2xl p-5 text-center">
                          У вас пока нет оформленных заказов.
                        </p>
                      ) : (
                        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                          {myOrders.map((ord) => {
                            const st = STATUS_NAMES[ord.status] || STATUS_NAMES.new;
                            return (
                              <div
                                key={ord.id}
                                className="p-3.5 rounded-2xl bg-[#F8F8F6] border border-[#111817]/8 space-y-1.5"
                              >
                                <div className="flex items-center justify-between">
                                  <span className="text-sm font-extrabold text-[#111817]">
                                    {ord.orderNumber}
                                  </span>
                                  <span
                                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold ${st.color}`}
                                  >
                                    {st.text}
                                  </span>
                                </div>
                                <p className="text-xs text-[#111817]/70">
                                  {ord.items
                                    .map((i) => `${i.name} ×${i.quantity}`)
                                    .join(', ')}
                                </p>
                                <div className="flex items-center justify-between text-xs pt-1 border-t border-[#111817]/6">
                                  <span className="text-[#111817]/55 flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {ord.branch}
                                  </span>
                                  <span className="font-extrabold text-[#111817]">
                                    {formatPrice(ord.total)}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ) : authModalTab === 'login' ? (
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Номер телефона Казахстана
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#0A665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          value={phoneInput}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          placeholder="+7 (700) 000-00-00"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm font-bold focus:outline-none focus:border-[#0A665C] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Пароль
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#0A665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                          }}
                          placeholder="Ваш пароль"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm focus:outline-none focus:border-[#0A665C] focus:bg-white"
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="text-xs text-red-600 font-semibold bg-red-50 p-3 rounded-xl border border-red-200">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3.5 rounded-xl bg-[#0A665C] hover:bg-[#074E46] text-white text-sm font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {busy ? 'Вход...' : 'Войти в аккаунт'}
                    </button>
                  </form>
                ) : !otpStep ? (
                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <p className="text-xs text-[#111817]/65 leading-relaxed">
                      Для защиты кофейни от ложных вызовов заказы принимаются только с
                      подтверждённых номеров Казахстана.
                    </p>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Ваше имя *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#0A665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            setError('');
                          }}
                          placeholder="Например, Алина"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm font-semibold focus:outline-none focus:border-[#0A665C] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Номер телефона (+7 7XX) *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#0A665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          value={phoneInput}
                          onChange={(e) => handlePhoneChange(e.target.value)}
                          placeholder="+7 (700) 123-45-67"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm font-bold focus:outline-none focus:border-[#0A665C] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Придумайте пароль *
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#0A665C] absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          minLength={4}
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setError('');
                          }}
                          placeholder="Минимум 4 символа"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm focus:outline-none focus:border-[#0A665C] focus:bg-white"
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="text-xs text-red-600 font-semibold bg-red-50 p-3 rounded-xl border border-red-200">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={busy}
                      className="w-full py-3.5 rounded-xl bg-[#0A665C] hover:bg-[#074E46] text-white text-sm font-extrabold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {busy ? 'Проверка номера...' : 'Получить код подтверждения'}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="bg-[#F8F8F6] rounded-2xl p-4 border border-[#111817]/8 text-xs space-y-1">
                      <p className="font-extrabold text-[#111817]">
                        Подтверждение номера {phoneInput}
                      </p>
                      <p className="text-[#111817]/65">
                        Введите 4-значный проверочный код для завершения регистрации.
                      </p>
                    </div>

                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={4}
                      required
                      autoFocus
                      value={otpInput}
                      onChange={(e) => {
                        setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                        setError('');
                      }}
                      placeholder="• • • •"
                      className="w-full py-3.5 px-4 rounded-xl bg-[#F8F8F6] border border-[#111817]/15 text-center text-2xl font-extrabold tracking-[0.5em] focus:outline-none focus:border-[#0A665C] focus:bg-white"
                    />

                    {error && (
                      <p className="text-xs text-red-600 font-semibold bg-red-50 p-3 rounded-xl border border-red-200">
                        {error}
                      </p>
                    )}

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOtpStep(false);
                          setPushBannerCode(null);
                        }}
                        className="px-4 py-3.5 rounded-xl bg-[#F8F8F6] text-xs font-bold text-[#111817]/75 cursor-pointer"
                      >
                        Назад
                      </button>
                      <button
                        type="submit"
                        disabled={busy || otpInput.length !== 4}
                        className="flex-1 py-3.5 rounded-xl bg-[#6EE7C8] hover:bg-[#5adbb9] text-[#111817] text-sm font-extrabold cursor-pointer disabled:opacity-50"
                      >
                        {busy ? 'Создание аккаунта...' : 'Подтвердить номер'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
