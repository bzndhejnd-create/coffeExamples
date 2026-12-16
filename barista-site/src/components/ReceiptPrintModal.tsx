import React from 'react';
import { X, Printer } from 'lucide-react';
import { Order, PaymentMethod, formatPrice } from '../types';

interface ReceiptPrintModalProps {
  order: Order | null;
  onClose: () => void;
}

const PAYMENT_NAMES: Record<PaymentMethod, string> = {
  kaspi: 'Kaspi QR / Перевод',
  card: 'Банковская карта',
  cash: 'Наличные',
};

export const ReceiptPrintModal: React.FC<ReceiptPrintModalProps> = ({
  order,
  onClose,
}) => {
  if (!order) return null;

  const dateStr = new Date(order.createdAt).toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:bg-white print:p-0">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-[#111817]/10 overflow-hidden print:shadow-none print:border-0 print:rounded-none print:max-w-none">
        {/* Modal Controls (hidden on print) */}
        <div className="px-5 py-4 bg-[#111817] text-white flex items-center justify-between print:hidden">
          <span className="text-sm font-extrabold">Предпросмотр чека</span>
          <button
            onClick={onClose}
            aria-label="Закрыть"
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Thermal Receipt Body */}
        <div className="p-6 font-mono text-xs text-[#111817] space-y-3 print:p-2">
          <div className="text-center border-b border-dashed border-[#111817]/30 pb-3 space-y-0.5">
            <p className="text-base font-extrabold tracking-widest">MONACO COFFEE</p>
            <p className="text-[11px]">г. Семей, {order.branch}</p>
            <p className="text-[11px]">Тел: +7 (700) 578-55-44</p>
          </div>

          <div className="border-b border-dashed border-[#111817]/30 pb-3 space-y-1">
            <div className="flex justify-between">
              <span>ЗАКАЗ:</span>
              <span className="font-extrabold text-sm">{order.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span>ДАТА:</span>
              <span>{dateStr}</span>
            </div>
            <div className="flex justify-between">
              <span>ТИП:</span>
              <span className="font-bold">
                {order.deliveryMethod === 'delivery' ? 'ДОСТАВКА' : 'САМОВЫВОЗ'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>ОПЛАТА:</span>
              <span>{PAYMENT_NAMES[order.paymentMethod]}</span>
            </div>
          </div>

          <div className="border-b border-dashed border-[#111817]/30 pb-3 space-y-2">
            {order.items.map((item) => (
              <div key={item.cartKey}>
                <div className="font-bold">
                  {item.name} {item.volume ? `(${item.volume})` : ''}
                </div>
                {item.addons && item.addons.length > 0 && (
                  <div className="text-[11px] text-[#111817]/75">
                    + {item.addons.map((a) => a.name).join(', ')}
                  </div>
                )}
                <div className="flex justify-between text-[#111817]/80">
                  <span>
                    {item.quantity} x {formatPrice(item.price)}
                  </span>
                  <span className="font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-b border-dashed border-[#111817]/30 pb-3 space-y-1">
            {order.discount > 0 && (
              <div className="flex justify-between">
                <span>СКИДКА -10%:</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm font-extrabold">
              <span>ИТОГО:</span>
              <span>{formatPrice(order.total)}</span>
            </div>
          </div>

          <div className="space-y-1 text-[11px]">
            <div>ГОСТЬ: {order.customerName}</div>
            <div>ТЕЛ: {order.customerPhone}</div>
            {order.comment && <div>ПРИМЕЧАНИЕ: {order.comment}</div>}
          </div>

          <p className="text-center text-[10px] pt-2 text-[#111817]/60">
            Спасибо за выбор MONACO COFFEE!
          </p>
        </div>

        {/* Action Buttons (hidden on print) */}
        <div className="p-4 bg-[#F8F8F6] border-t border-[#111817]/8 flex gap-2 print:hidden">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-white border border-[#111817]/12 text-xs font-bold cursor-pointer"
          >
            Закрыть
          </button>
          <button
            onClick={handlePrint}
            className="flex-1 py-2.5 rounded-xl bg-[#0A665C] hover:bg-[#074E46] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#6EE7C8]" />
            Печать чека
          </button>
        </div>
      </div>
    </div>
  );
};
