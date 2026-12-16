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
import { usePreferences } from '../context/PreferencesContext';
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
  const { lang, t } = usePreferences();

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
    if (
      trimmedName.length < 2 ||
      !/[a-zA-Zа-яА-ЯёЁәіңғүұқөһӘІҢҒҮҰҚӨҺ]/.test(trimmedName)
    ) {
      setSubmitError(
        t(
          'Укажите ваше настоящее имя (минимум 2 буквы)',
          'Нақты атыңызды енгізіңіз (кемінде 2 әріп)'
        )
      );
      return;
    }

    if (!phoneCheck.valid) {
      setSubmitError(
        phoneCheck.error ||
          t(
            'Укажите действующий номер телефона Казахстана',
            'Қазақстанның жарамды телефон нөмірін енгізіңіз'
          )
      );
      return;
    }

    try {
      const lastTs = Number(localStorage.getItem(LAST_ORDER_TS_KEY) || '0');
      if (Date.now() - lastTs < 20000) {
        const waitSec = Math.ceil((20000 - (Date.now() - lastTs)) / 1000);
        setSubmitError(
          t(
            `Предыдущий заказ уже отправлен. Подождите ${waitSec} сек.`,
            `Алдыңғы тапсырыс жіберілді. ${waitSec} сек. күтіңіз.`
          )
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
          : t(
              'Ошибка соединения с облаком кофейни. Попробуйте ещё раз.',
              'Кофейня серверімен байланыс қатесі. Қайталап көріңіз.'
            )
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
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Drawer */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md bg-[#F8F8F6] dark:bg-[#0D1312] shadow-2xl flex flex-col border-l border-[#111817]/10 dark:border-white/10 transition-colors"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-white dark:bg-[#16201E] border-b border-[#111817]/8 dark:border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                {step === 'checkout' && (
                  <button
                    onClick={() => setStep('cart')}
                    aria-label="Назад"
                    className="p-1.5 rounded-xl hover:bg-[#F8F8F6] dark:hover:bg-white/10 text-[#111817] dark:text-white transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                )}
                <h2 className="text-xl font-extrabold text-[#111817] dark:text-white">
                  {step === 'cart' && t('Корзина', 'Себет')}
                  {step === 'checkout' && t('Оформление заказа', 'Тапсырыс беру')}
                  {step === 'success' && `${t('Заказ', 'Тапсырыс')} ${lastOrderNumber}`}
                </h2>
              </div>
              <button
                onClick={handleClose}
                aria-label="Закрыть"
                className="p-2 rounded-xl hover:bg-[#F8F8F6] dark:hover:bg-white/10 text-[#111817] dark:text-white transition-colors cursor-pointer"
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
                      <div className="w-16 h-16 rounded-2xl bg-[#0A665C]/10 dark:bg-[#6EE7C8]/10 flex items-center justify-center">
                        <ShoppingBag className="w-7 h-7 text-[#0A665C] dark:text-[#6EE7C8]" />
                      </div>
                      <div>
                        <p className="text-xl font-extrabold text-[#111817] dark:text-white">
                          {t('Тут пока пусто', 'Себет әзірге бос')}
                        </p>
                        <p className="text-sm text-[#111817]/60 dark:text-white/60 mt-1">
                          {t(
                            'Добавьте кофе, авторский напиток или десерт из меню.',
                            'Мәзірден кофе, авторлық сусын немесе десерт таңдаңыз.'
                          )}
                        </p>
                      </div>
                      <a
                        href="#menu"
                        onClick={handleClose}
                        className="mt-2 px-6 py-3 rounded-xl bg-[#0A665C] text-white text-sm font-bold hover:bg-[#074E46] transition-colors"
                      >
                        {t('Перейти в меню', 'Мәзірге өту')}
                      </a>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {hasDesserts && (
                        <div className="flex items-center gap-2.5 bg-[#E5A91D]/20 border border-[#E5A91D]/50 text-[#111817] dark:text-amber-200 px-4 py-3 rounded-2xl text-xs font-semibold">
                          <Sparkles className="w-4 h-4 text-[#0A665C] dark:text-[#6EE7C8] shrink-0" />
                          {eveningApplied
                            ? t(
                                `Применена вечерняя скидка 10% на десерты (-${formatPrice(discount)})`,
                                `Десерттерге 10% кешкі жеңілдік қолданылды (-${formatPrice(discount)})`
                              )
                            : t(
                                'После 20:00 на десерты автоматически действует скидка 10%',
                                '20:00-ден кейін десерттерге автоматты түрде 10% жеңілдік беріледі'
                              )}
                        </div>
                      )}

                      <AnimatePresence initial={false}>
                        {items.map((item) => {
                          const itemTitle =
                            lang === 'kz' && item.nameKz ? item.nameKz : item.name;
                          return (
                            <motion.div
                              key={item.cartKey}
                              layout
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, x: 40 }}
                              className="flex gap-3.5 bg-white dark:bg-[#16201E] p-3.5 rounded-2xl border border-[#111817]/8 dark:border-white/10"
                            >
                              <img
                                src={item.image}
                                alt={itemTitle}
                                className="w-18 h-18 rounded-xl object-cover shrink-0"
                              />
                              <div className="flex-1 flex flex-col justify-between">
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <h3 className="text-sm font-extrabold text-[#111817] dark:text-white leading-tight">
                                      {itemTitle}
                                    </h3>
                                    <p className="text-xs text-[#111817]/55 dark:text-white/55 mt-0.5">
                                      {item.volume ? `${item.volume} • ` : ''}
                                      <span className="text-[#0A665C] dark:text-[#6EE7C8] font-bold">
                                        {formatPrice(item.price)}
                                      </span>
                                    </p>
                                    {item.addons && item.addons.length > 0 && (
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {item.addons.map((a) => (
                                          <span
                                            key={a.id}
                                            className="px-1.5 py-0.5 rounded bg-[#0A665C]/10 dark:bg-[#6EE7C8]/15 text-[#0A665C] dark:text-[#6EE7C8] text-[10px] font-bold"
                                          >
                                            + {lang === 'kz' ? a.shortNameKz : a.shortName}
                                          </span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                  <button
                                    onClick={() => removeFromCart(item.cartKey)}
                                    aria-label={`Удалить ${itemTitle}`}
                                    className="text-[#111817]/35 dark:text-white/35 hover:text-red-500 transition-colors p-1 cursor-pointer"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>

                                <div className="flex items-center justify-between mt-2">
                                  <div className="inline-flex items-center gap-2 bg-[#F8F8F6] dark:bg-[#0D1312] rounded-xl p-1 border border-[#111817]/8 dark:border-white/10">
                                    <button
                                      onClick={() =>
                                        updateQuantity(item.cartKey, item.quantity - 1)
                                      }
                                      aria-label="Уменьшить"
                                      className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-white/10 text-[#111817] dark:text-white transition-colors cursor-pointer"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="text-xs font-extrabold w-5 text-center text-[#111817] dark:text-white">
                                      {item.quantity}
                                    </span>
                                    <button
                                      onClick={() =>
                                        updateQuantity(item.cartKey, item.quantity + 1)
                                      }
                                      aria-label="Увеличить"
                                      className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-white dark:hover:bg-white/10 text-[#111817] dark:text-white transition-colors cursor-pointer"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                  <span className="text-sm font-extrabold text-[#111817] dark:text-white">
                                    {formatPrice(item.price * item.quantity)}
                                  </span>
                                </div>
                              </div>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  )}
                </>
              )}

              {step === 'checkout' && (
                <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#111817]/60 dark:text-white/60 font-bold mb-2">
                      {t('Способ получения', 'Алу тәсілі')}
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {(
                        [
                          {
                            value: 'pickup',
                            label: t('Самовывоз', 'Өзі алып кету'),
                            icon: Store,
                          },
                          {
                            value: 'delivery',
                            label: t('Доставка', 'Жеткізу'),
                            icon: Truck,
                          },
                        ] as { value: DeliveryMethod; label: string; icon: typeof Store }[]
                      ).map((option) => {
                        const Icon = option.icon;
                        const active = formData.deliveryMethod === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                deliveryMethod: option.value,
                              }))
                            }
                            className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                              active
                                ? 'bg-[#0A665C] text-white border-[#0A665C]'
                                : 'bg-white dark:bg-[#16201E] text-[#111817] dark:text-white border-[#111817]/10 dark:border-white/10 hover:border-[#0A665C]'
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
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 dark:text-white/60 font-bold mb-2"
                    >
                      {formData.deliveryMethod === 'pickup'
                        ? t('Выберите кофейню в Семее', 'Семейдегі филиалды таңдаңыз')
                        : t('Ближайший филиал отправки', 'Жақын маңдағы филиал')}
                    </label>
                    <select
                      id="order-branch"
                      value={formData.branch}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, branch: e.target.value }))
                      }
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#16201E] border border-[#111817]/12 dark:border-white/12 text-sm font-bold text-[#111817] dark:text-white focus:outline-none focus:border-[#0A665C]"
                    >
                      {SEMEY_BRANCHES.map((branch) => (
                        <option key={branch.id} value={branch.address}>
                          {lang === 'kz' ? branch.addressKz : branch.address}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-[#111817]/60 dark:text-white/60 font-bold mb-2">
                      {t('Способ оплаты', 'Төлем тәсілі')}
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { value: 'kaspi', label: 'Kaspi QR' },
                          { value: 'card', label: t('Картой', 'Картамен') },
                          { value: 'cash', label: t('Наличные', 'Қолма-қол') },
                        ] as { value: PaymentMethod; label: string }[]
                      ).map((opt) => {
                        const active = formData.paymentMethod === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() =>
                              setFormData((prev) => ({
                                ...prev,
                                paymentMethod: opt.value,
                              }))
                            }
                            className={`py-2.5 px-2 rounded-xl border text-xs font-extrabold transition-all cursor-pointer ${
                              active
                                ? 'bg-[#111817] dark:bg-[#6EE7C8] text-white dark:text-[#111817] border-[#111817] dark:border-[#6EE7C8]'
                                : 'bg-white dark:bg-[#16201E] text-[#111817]/75 dark:text-white/75 border-[#111817]/10 dark:border-white/10 hover:border-[#0A665C]'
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
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 dark:text-white/60 font-bold mb-2"
                    >
                      {t('Ваше имя *', 'Сіздің атыңыз *')}
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      required
                      placeholder={t('Например, Алина', 'Мысалы, Алина')}
                      value={formData.name}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, name: e.target.value }));
                        setSubmitError('');
                      }}
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#16201E] border border-[#111817]/12 dark:border-white/12 text-sm font-semibold text-[#111817] dark:text-white placeholder:text-[#111817]/40 dark:placeholder:text-white/35 focus:outline-none focus:border-[#0A665C]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-phone"
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 dark:text-white/60 font-bold mb-2"
                    >
                      {t('Номер телефона Казахстана *', 'Қазақстан телефон нөмірі *')}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#0A665C] dark:text-[#6EE7C8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                        className={`w-full pl-10 pr-4 py-3 rounded-xl bg-white dark:bg-[#16201E] border text-sm font-bold text-[#111817] dark:text-white placeholder:text-[#111817]/40 dark:placeholder:text-white/35 focus:outline-none ${
                          phoneCheck.valid
                            ? 'border-[#0A665C] dark:border-[#6EE7C8]'
                            : phoneTouched && formData.phone.length > 3
                            ? 'border-red-400'
                            : 'border-[#111817]/12 dark:border-white/12 focus:border-[#0A665C]'
                        }`}
                      />
                    </div>

                    {phoneCheck.valid ? (
                      <p className="mt-1.5 text-xs font-bold text-[#0A665C] dark:text-[#6EE7C8] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        {t(
                          `Номер проверен • оператор ${phoneCheck.operator}`,
                          `Нөмір тексерілді • оператор ${phoneCheck.operator}`
                        )}
                      </p>
                    ) : (
                      (phoneTouched || phoneCheck.digits.length === 11) &&
                      formData.phone.length > 3 &&
                      phoneCheck.error && (
                        <p className="mt-1.5 text-xs font-semibold text-red-500">
                          {phoneCheck.error}
                        </p>
                      )
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="order-comment"
                      className="block text-xs uppercase tracking-wider text-[#111817]/60 dark:text-white/60 font-bold mb-2"
                    >
                      {formData.deliveryMethod === 'delivery'
                        ? t(
                            'Точный адрес доставки и комментарий *',
                            'Жеткізу мекенжайы мен пікір *'
                          )
                        : t(
                            'Комментарий к напитку (вкус сиропа, пожелания)',
                            'Сусынға пікір (шәрбат дәмі, тілектер)'
                          )}
                    </label>
                    <textarea
                      id="order-comment"
                      rows={3}
                      required={formData.deliveryMethod === 'delivery'}
                      placeholder={
                        formData.deliveryMethod === 'delivery'
                          ? t(
                              'Улица, дом, подъезд, квартира...',
                              'Көше, үй, кіреберіс, пәтер...'
                            )
                          : t(
                              'Например: сироп ваниль, не слишком горячий...',
                              'Мысалы: ваниль шәрбаты, қантсыз...'
                            )
                      }
                      value={formData.comment}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, comment: e.target.value }))
                      }
                      className="w-full px-4 py-3 rounded-xl bg-white dark:bg-[#16201E] border border-[#111817]/12 dark:border-white/12 text-sm text-[#111817] dark:text-white placeholder:text-[#111817]/40 dark:placeholder:text-white/35 focus:outline-none focus:border-[#0A665C] resize-none"
                    />
                  </div>

                  {submitError && (
                    <div className="p-3.5 rounded-2xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300 flex items-start gap-2">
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
                  <div className="w-18 h-18 rounded-full bg-[#0A665C]/15 dark:bg-[#6EE7C8]/15 flex items-center justify-center">
                    <CheckCircle2 className="w-9 h-9 text-[#0A665C] dark:text-[#6EE7C8]" />
                  </div>

                  <div className="space-y-1.5">
                    <span className="inline-block px-3 py-1 rounded-full bg-[#111817] dark:bg-[#0A665C] text-[#6EE7C8] text-xs font-extrabold">
                      {t('Номер заказа:', 'Тапсырыс нөмірі:')} {lastOrderNumber}
                    </span>
                    <h3 className="text-2xl font-extrabold text-[#111817] dark:text-white pt-1">
                      {t('Спасибо за заказ!', 'Тапсырысыңызға рахмет!')}
                    </h3>
                    <p className="text-sm text-[#111817]/75 dark:text-white/75 max-w-xs mx-auto leading-relaxed">
                      {submittedMethod === 'pickup'
                        ? t(
                            `Заказ передан на кассу филиала: ${submittedBranch}`,
                            `Тапсырыс филиал кассасына жіберілді: ${submittedBranch}`
                          )
                        : t(
                            `Заказ передан на филиал (${submittedBranch}) для доставки.`,
                            `Тапсырыс жеткізу үшін филиалға (${submittedBranch}) жіберілді.`
                          )}
                    </p>
                  </div>

                  {/* Live Real-time Order Status Tracker */}
                  <div className="w-full bg-white dark:bg-[#16201E] rounded-2xl p-4 border border-[#111817]/10 dark:border-white/10 text-left space-y-3">
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#111817]/55 dark:text-white/55">
                      {t('Живой статус заказа:', 'Тапсырыс күйі:')}
                    </p>
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <Clock className="w-4 h-4 text-[#0A665C] dark:text-[#6EE7C8]" />
                        <span className="text-xs font-bold text-[#111817] dark:text-white">
                          1. {t('Принят на кассе', 'Кассаға жіберілді')} ({submittedBranch})
                        </span>
                      </div>
                      <div
                        className={`flex items-center gap-2.5 ${
                          liveStatus === 'preparing' ||
                          liveStatus === 'ready' ||
                          liveStatus === 'completed'
                            ? 'text-[#0A665C] dark:text-[#6EE7C8]'
                            : 'text-[#111817]/35 dark:text-white/30'
                        }`}
                      >
                        <ChefHat className="w-4 h-4" />
                        <span className="text-xs font-bold">
                          2. {t('Бариста готовит напитки', 'Бариста дайындап жатыр')}
                        </span>
                      </div>
                      <div
                        className={`flex items-center gap-2.5 ${
                          liveStatus === 'ready' || liveStatus === 'completed'
                            ? 'text-emerald-500'
                            : 'text-[#111817]/35 dark:text-white/30'
                        }`}
                      >
                        <BellRing className="w-4 h-4" />
                        <span className="text-xs font-extrabold">
                          3. {t('Готов к выдаче!', 'Дайын! Алып кетуге болады')}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="w-full pt-2">
                    <button
                      onClick={handleClose}
                      className="w-full py-3.5 px-5 rounded-xl bg-[#0A665C] text-white text-xs sm:text-sm font-bold hover:bg-[#074E46] transition-colors cursor-pointer"
                    >
                      {t('Вернуться к меню', 'Мәзірге оралу')}
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            {step === 'cart' && items.length > 0 && (
              <div className="p-6 bg-white dark:bg-[#16201E] border-t border-[#111817]/8 dark:border-white/10 space-y-3">
                {discount > 0 && (
                  <div className="flex items-center justify-between text-xs font-bold text-[#0A665C] dark:text-[#6EE7C8]">
                    <span>{t('Скидка 10% (после 20:00)', '10% жеңілдік (20:00 кейін)')}</span>
                    <span>-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#111817]/70 dark:text-white/70">
                    {t('Итого к оплате', 'Жалпы сомасы')}
                  </span>
                  <div className="text-right">
                    {discount > 0 && (
                      <span className="text-xs line-through text-[#111817]/40 dark:text-white/40 mr-2">
                        {formatPrice(subtotal)}
                      </span>
                    )}
                    <span className="text-2xl font-extrabold text-[#111817] dark:text-white">
                      {formatPrice(total)}
                    </span>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleProceedToCheckout}
                  className="w-full py-4 rounded-xl bg-[#0A665C] text-white text-sm font-bold hover:bg-[#074E46] transition-colors shadow-lg cursor-pointer"
                >
                  {t('Оформить заказ', 'Тапсырыс беру')}
                </motion.button>
              </div>
            )}

            {step === 'checkout' && (
              <div className="p-6 bg-white dark:bg-[#16201E] border-t border-[#111817]/8 dark:border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-[#111817]/70 dark:text-white/70">
                    {t('Сумма заказа', 'Тапсырыс сомасы')}
                  </span>
                  <span className="text-2xl font-extrabold text-[#111817] dark:text-white">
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
                  {submitting
                    ? t('Отправка на кассу...', 'Жіберілуде...')
                    : t('Подтвердить заказ', 'Тапсырысты растау')}
                </motion.button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
