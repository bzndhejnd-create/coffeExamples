import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  ArrowLeft,
  CheckCircle2,
  Store,
  Truck,
  Sparkles,
  ChefHat,
  BellRing,
  Clock,
  AlertCircle,
  Phone,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { calculateOrderTotals, useOrders } from '../context/OrderContext';
import { SEMEY_BRANCHES, formatPrice } from '../data/menuData';
import { DeliveryMethod, OrderFormData, PaymentMethod } from '../types/menu';
import { formatKzPhone, validateKzPhone } from '../utils/phoneUtils';

type DrawerStep = 'cart' | 'checkout' | 'success';

const SAVED_CONTACT_KEY = 'monaco_guest_contact_v1';
const LAST_ORDER_TS_KEY = 'monaco_last_order_ts_v1';

const loadSavedContact = (): { name: string; phone: string } => {
  try {
    const raw = localStorage.getItem(SAVED_CONTACT_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { name?: string; phone?: string };
      return {
        name: parsed.name || '',
        phone: parsed.phone || '+7 ',
      };
    }
  } catch {
    // Ignore
  }
  return { name: '', phone: '+7 ' };
};

export const CartDrawer: React.FC = () => {
  const {
    items,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const { placeOrder, activeCustomerOrder } = useOrders();

  const [step, setStep] = useState<DrawerStep>('cart');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [lastOrderNumber, setLastOrderNumber] = useState<string>('');
  const [submittedBranch, setSubmittedBranch] = useState<string>(SEMEY_BRANCHES[0].address);
  const [submittedMethod, setSubmittedMethod] = useState<DeliveryMethod>('pickup');
  const [formData, setFormData] = useState<OrderFormData>(() => {
    const saved = loadSavedContact();
    return {
      name: saved.name,
      phone: saved.phone,
      branch: SEMEY_BRANCHES[0].address,
      comment: '',
      deliveryMethod: 'pickup',
      paymentMethod: 'kaspi',
    };
  });

  const hasDesserts = items.some((item) => item.category === 'Десерты');
  const { subtotal, discount, total, eveningApplied } = calculateOrderTotals(items);
  const phoneCheck = validateKzPhone(formData.phone);

  const handleClose = () => {
    closeCart();
    setSubmitError('');
    setTimeout(() => {
      if (step === 'success') {
        setStep('cart');
      }
    }, 300);
  };

  const handleProceedToCheckout = () => {
    setSubmitError('');
    setStep('checkout');
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || submitting) return;

    setPhoneTouched(true);

    const trimmedName = formData.name.trim();
    if (trimmedName.length < 2 || !/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(trimmedName)) {
      setSubmitError('Укажите ваше настоящее имя (минимум 2 буквы)');
      return;
    }

    if (!phoneCheck.valid) {
      setSubmitError(phoneCheck.error || 'Укажите действующий номер телефона Казахстана');
      return;
    }

    // Anti-spam cooldown (20 seconds between consecutive orders from same browser)
    try {
      const lastTs = Number(localStorage.getItem(LAST_ORDER_TS_KEY) || '0');
      if (Date.now() - lastTs < 20000) {
        const waitSec = Math.ceil((20000 - (Date.now() - lastTs)) / 1000);
        setSubmitError(
          `Ваш предыдущий заказ уже отправлен. Подождите ${waitSec} сек. перед следующим заказом.`
        );
        return;
      }
    } catch {
      // Ignore
    }

    setSubmitting(true);
    setSubmitError('');

    try {
      const created = await placeOrder(items, {
        ...formData,
        name: trimmedName,
        phone: phoneCheck.formatted,
      });

      try {
        localStorage.setItem(
          SAVED_CONTACT_KEY,
          JSON.stringify({ name: trimmedName, phone: phoneCheck.formatted })
        );
        localStorage.setItem(LAST_ORDER_TS_KEY, String(Date.now()));
      } catch {
        // Ignore
      }

      setSubmitting(false);
      setLastOrderNumber(created.orderNumber);
      setSubmittedBranch(formData.branch);
      setSubmittedMethod(formData.deliveryMethod);
      clearCart();
      setStep('success');
      setFormData((prev) => ({
        ...prev,
        name: trimmedName,
        phone: phoneCheck.formatted,
        comment: '',
      }));
    } catch (err) {
      setSubmitting(false);
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Ошибка соединения с облаком кофейни. Попробуйте ещё раз.'
      );
    }
  };

  const liveStatus = activeCustomerOrder?.status ?? 'new';

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 z-50 bg-[#111817]/50 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#F8F8F6] shadow-2xl flex flex-col border-l border-[#111817]/10"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-white border-b border-[#111817]/8 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {step === 'checkout' && (
                  <button
                    onClick={() => setStep('cart')}
                    aria-label="Назад в корзину"
                    className="p-1.5 rounded-xl hover:bg-[#F8F8F6] text-[#111817] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="text-xl font-extrabold text-[#111817]">
                  {step === 'cart' && 'Корзина'}
                  {step === 'checkout' && 'Оформление заказа'}
                  {step === 'success' && `Заказ ${lastOrderNumber}`}
                </h2>
              </div>
              <button
                onClick={handleClose}
                aria-label="Закрыть корзину"
                className="p-2 rounded-xl hover:bg-[#F8F8F6] text-[#111817] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {step === 'cart' && (
                <>
                  {items.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
                      <div className="w-16 h-16 rounded-2xl bg-[#0A665C]/10 flex items-center justify-center">
                        <ShoppingBag className="w-7 h-7 text-[#0A665C]" />
                      </div>
                      <div>
                        <p className="text-xl font-extrabold text-[#111817]">
                          Тут пока пусто
                        </p>
                        <p className="text-sm text-[#111817]/60 mt-1">
                          Добавьте кофе, авторский напиток или десерт из меню.
                        </p>
                      </div>
                      <a
                        href="#menu"
                        onClick={handleClose}
                        className="mt-2 px-6 py-3 rounded-xl bg-[#0A665C] text-white text-sm font-bold hover:bg-[#074E46] transition-colors"
                      >
                        Перейти в меню
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {hasDesserts && (
                        <div className="flex items-center gap-2.5 bg-[#E5A91D]/20 border border-[#E5A91D]/50 text-[#111817] px-4 py-3 rounded-2xl text-xs font-semibold">
                          <Sparkles className="w-4 h-4 text-[#0A665C] shrink-0" />
                          {eveningApplied
                            ? `Применена вечерняя скидка 10% на десерты (-${formatPrice(discount)})`
                            : 'После 20:00 на десерты автоматически действует скидка 10%'}
                        </div>
                      )}

                      <AnimatePresence initial={false}>
                        {items.map((item) => (
                          <motion.div
                            key={item.cartKey}
                            layout
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, x: 40 }}
                            className="flex gap-3.5 bg-white p-3.5 rounded-2xl border border-[#111817]/8"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-18 h-18 rounded-xl object-cover shrink-0"
                            />
                            <div className="flex-1 flex flex-col justify-between">
                              <div className="flex items-start justify-between gap-2">
                                <div>
                                  <h3 className="text-sm font-extrabold text-[#111817] leading-tight">
                                    {item.name}
                                  </h3>
                                  <p className="text-xs text-[#111817]/55 mt-0.5">
                                    {item.volume ? `${item.volume} • ` : ''}
                                    <span className="text-[#0A665C] font-bold">
                                      {formatPrice(item.price)}
                                    </span>
                                  </p>
                                </div>
                                <button
                                  onClick={() => removeFromCart(item.cartKey)}
                                  aria-label={`Удалить ${item.name}`}
                                  className="text-[#111817]/35 hover:text-red-600 transition-colors p-1 cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="flex items-center justify-between mt-2">
                                <div className="inline-flex items-center gap-2 bg-[#F8F8F6] rounded-xl p-1 border border-[#111817]/8">
                                  <button
                                    onClick={() =>
                                      updateQuantity(item.cartKey, item.quantity - 1)
                                    }
                                    aria-label="Уменьшить количество"
                                    className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white text-[#111817] transition-colors cursor-pointer"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="text-xs font-extrabold w-5 text-center">
                                    {item.quantity}
                                  </span>
                                  <button
                                    onClick={() =>
                                      updateQuantity(item.cartKey, item.quantity + 1)
                                    }
                                    aria-label="Увеличить количество"
                                    className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white text-[#111817] transition-colors cursor-pointer"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                                <span className="text-sm font-extrabold text-[#111817]">
                                  {formatPrice(item.price * item.quantity)}
                                </span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </>
              )}

              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#111817]/60 font-bold mb-2">
                      Способ получения
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          { value: 'pickup', label: 'Самовывоз', icon: Store },
                          { value: 'delivery', label: 'Доставка', icon: Truck },
                        ] as { value: DeliveryMethod; label: string; icon: typeof Store }[]
                      ).map((option) => {
                        const Icon = option.icon;
                        const active = formData.deliveryMethod === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({ ...prev, deliveryMethod: option.value }))
                            }
                            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0A665C] text-white border-[#0A665C]'
                                : 'bg-white text-[#111817] border-[#111817]/10 hover:border-[#0A665C]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            {option.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-branch"
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 font-bold mb-2"
                    >
                      {formData.deliveryMethod === 'pickup'
                        ? 'Выберите кофейню в Семее'
                        : 'Ближайший филиал отправки'}
                    </label>
                    <select
                      id="order-branch"
                      value={formData.branch}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, branch: e.target.value }))
                      }
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#111817]/12 text-sm font-bold text-[#111817] focus:outline-none focus:border-[#0A665C]"
                    >
                      {SEMEY_BRANCHES.map((branch) => (
                        <option key={branch.id} value={branch.address}>
                          {branch.address}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#111817]/60 font-bold mb-2">
                      Способ оплаты
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { value: 'kaspi', label: 'Kaspi QR' },
                          { value: 'card', label: 'Картой' },
                          { value: 'cash', label: 'Наличные' },
                        ] as { value: PaymentMethod; label: string }[]
                      ).map((opt) => {
                        const active = formData.paymentMethod === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({ ...prev, paymentMethod: opt.value }))
                            }
                            className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                              active
                                ? 'bg-[#111817] text-white border-[#111817]'
                                : 'bg-white text-[#111817]/75 border-[#111817]/10 hover:border-[#0A665C]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-name"
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 font-bold mb-2"
                    >
                      Ваше имя *
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      required
                      placeholder="Например, Алина"
                      value={formData.name}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, name: e.target.value }));
                        setSubmitError('');
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#111817]/12 text-sm font-semibold text-[#111817] placeholder:text-[#111817]/40 focus:outline-none focus:border-[#0A665C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-phone"
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 font-bold mb-2"
                    >
                      Номер телефона Казахстана *
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#0A665C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="order-phone"
                        type="tel"
                        required
                        placeholder="+7 (700) 123-45-67"
                        value={formData.phone}
                        onBlur={() => setPhoneTouched(true)}
                        onChange={(e) => {
                          setFormData((prev) => ({
                            ...prev,
                            phone: formatKzPhone(e.target.value),
                          }));
                          setSubmitError('');
                        }}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white border text-sm font-bold text-[#111817] placeholder:text-[#111817]/40 focus:outline-none ${
                          phoneCheck.valid
                            ? 'border-[#0A665C]'
                            : phoneTouched && formData.phone.length > 3
                            ? 'border-red-400'
                            : 'border-[#111817]/12 focus:border-[#0A665C]'
                        }`}
                      />
                    </div>

                    {phoneCheck.valid ? (
                      <p className="mt-1.5 text-xs font-bold text-[#0A665C] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        Номер проверен • оператор {phoneCheck.operator}
                      </p>
                    ) : (
                      (phoneTouched || phoneCheck.digits.length === 11) &&
                      formData.phone.length > 3 &&
                      phoneCheck.error && (
                        <p className="mt-1.5 text-xs font-semibold text-red-600">
                          {phoneCheck.error}
                        </p>
                      )
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-comment"
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 font-bold mb-2"
                    >
                      {formData.deliveryMethod === 'delivery'
                        ? 'Точный адрес доставки и комментарий *'
                        : 'Комментарий к напитку (добавки, пожелания)'}
                    </label>
                    <textarea
                      id="order-comment"
                      rows={3}
                      required={formData.deliveryMethod === 'delivery'}
                      placeholder={
                        formData.deliveryMethod === 'delivery'
                          ? 'Улица, дом, подъезд, квартира...'
                          : 'Например: альтернативное молоко, сироп карамель...'
                      }
                      value={formData.comment}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, comment: e.target.value }))
                      }
                      className="w-full px-4 py-3 rounded-xl bg-white border border-[#111817]/12 text-sm text-[#111817] placeholder:text-[#111817]/40 focus:outline-none focus:border-[#0A665C] resize-none"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{submitError}</span>
                    </div>
                  )}
                </form>
              )}

              {step === 'success' && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center py-8 space-y-5"
                >
                  <div className="w-18 h-18 rounded-full bg-[#0A665C]/15 flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9 text-[#0A665C]" />
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#111817] text-[#6EE7C8] text-xs font-extrabold">
                      Номер заказа: {lastOrderNumber}
                    </span>
                    <h3 className="text-2xl font-extrabold text-[#111817] pt-1">
                      Спасибо за заказ!
                    </h3>
                    <p className="text-sm text-[#111817]/75 max-w-xs mx-auto leading-relaxed">
                      {submittedMethod === 'pickup'
                        ? `Заказ передан на кассу филиала: ${submittedBranch}`
                        : `Заказ передан на филиал (${submittedBranch}) для доставки.`}
                    </p>
                  </div>

                  {/* Live Real-time Order Status Tracker */}
                  <div className="w-full bg-white rounded-2xl p-4 border border-[#111817]/10 text-left space-y-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#111817]/55">
                      Живой статус заказа:
                    </p>
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-[#0A665C]" />
                        <span className="text-xs font-bold text-[#111817]">
                          1. Принят на кассе ({submittedBranch})
                        </span>
                      </div>
                      <div
                        className={`flex items-center gap-2.5 ${
                          liveStatus === 'preparing' ||
                          liveStatus === 'ready' ||
                          liveStatus === 'completed'
                            ? 'text-[#0A665C]'
                            : 'text-[#111817]/35'
                        }`}
                      >
                        <ChefHat className="w-4 h-4" />
                        <span className="text-xs font-bold">
                          2. Бариста готовит напитки
                        </span>
                      </div>
                      <div
                        className={`flex items-center gap-2.5 ${
                          liveStatus === 'ready' || liveStatus === 'completed'
                            ? 'text-emerald-600'
                            : 'text-[#111817]/35'
                        }`}
                      >
                        <BellRing className="w-4 h-4" />
                        <span className="text-xs font-extrabold">
                          3. Готов к выдаче!
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full pt-2">
                    <button
                      onClick={handleClose}
                      className="w-full py-3.5 px-5 rounded-xl bg-[#0A665C] text-white text-xs sm:text-sm font-bold hover:bg-[#074E46] transition-colors cursor-pointer"
                    >
                      Вернуться к меню
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            {step === 'cart' && items.length > 0 && (
              <div className="p-6 bg-white border-t border-[#111817]/8 space-y-3">
                {discount > 0 && (
                  <div className="flex items-center justify-between text-xs font-bold text-[#0A665C]">
                    <span>Скидка 10% (десерты после 20:00)</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#111817]/70">Итого к оплате</span>
                  <div className="text-right">
                    {discount > 0 && (
                      <span className="text-xs line-through text-[#111817]/40 mr-2">
                        {formatPrice(subtotal)}
                      </span>
                    )}
                    <span className="text-2xl font-extrabold text-[#111817]">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleProceedToCheckout}
                  className="w-full py-4 rounded-xl bg-[#0A665C] text-white text-sm font-bold hover:bg-[#074E46] transition-colors shadow-lg cursor-pointer"
                >
                  Оформить заказ
                </motion.button>
              </div>
            )}

            {step === 'checkout' && (
              <div className="p-6 bg-white border-t border-[#111817]/8 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#111817]/70">Сумма заказа</span>
                  <span className="text-2xl font-extrabold text-[#111817]">
                    {formatPrice(total)}
                  </span>
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  disabled={submitting}
                  type="submit"
                  form="checkout-form"
                  className="w-full py-4 rounded-xl bg-[#6EE7C8] text-[#111817] text-sm font-extrabold hover:bg-[#5adbb9] transition-colors shadow-lg cursor-pointer disabled:opacity-60"
                >
                  {submitting ? 'Отправка на кассу...' : 'Подтвердить заказ'}
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
