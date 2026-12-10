import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Search, CheckCircle2, AlertCircle, Bot } from 'lucide-react';
import {
  detectTelegramChatId,
  getTelegramConfig,
  saveTelegramConfig,
  sendOrderToTelegram,
} from '../services/telegramService';
import { SEMEY_BRANCHES } from '../data/menuData';
import { Order, TelegramConfig } from '../types/menu';

interface TelegramSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfigSaved: (config: TelegramConfig) => void;
}

export const TelegramSettingsModal: React.FC<TelegramSettingsModalProps> = ({
  isOpen,
  onClose,
  onConfigSaved,
}) => {
  const [config, setConfig] = useState<TelegramConfig>(() => getTelegramConfig());
  const [detecting, setDetecting] = useState(false);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleDetectChat = async () => {
    setDetecting(true);
    setFeedback(null);
    const res = await detectTelegramChatId(config.botToken);
    setDetecting(false);

    if (res.ok && res.chatId) {
      const updated = { ...config, chatId: res.chatId, enabled: true };
      setConfig(updated);
      saveTelegramConfig(updated);
      onConfigSaved(updated);
      setFeedback({
        type: 'success',
        message: `Чат найден автоматически: ${res.chatTitle} (ID: ${res.chatId})`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error ?? 'Не удалось определить Chat ID',
      });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: TelegramConfig = {
      botToken: config.botToken.trim(),
      chatId: config.chatId.trim(),
      enabled: Boolean(config.enabled && config.botToken.trim() && config.chatId.trim()),
    };
    setConfig(cleaned);
    saveTelegramConfig(cleaned);
    onConfigSaved(cleaned);
    setFeedback({
      type: 'success',
      message: cleaned.enabled
        ? 'Настройки сохранены! Новые заказы будут дублироваться в Telegram.'
        : 'Интеграция с Telegram отключена.',
    });
  };

  const handleSendTest = async () => {
    const cleaned: TelegramConfig = {
      botToken: config.botToken.trim(),
      chatId: config.chatId.trim(),
      enabled: true,
    };
    if (!cleaned.botToken || !cleaned.chatId) {
      setFeedback({
        type: 'error',
        message: 'Заполните Bot Token и Chat ID перед отправкой теста.',
      });
      return;
    }

    setTesting(true);
    setFeedback(null);
    saveTelegramConfig(cleaned);
    setConfig(cleaned);
    onConfigSaved(cleaned);

    const demoOrder: Order = {
      id: 'tg-test',
      orderNumber: '#MC-TEST',
      createdAt: new Date().toISOString(),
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
          image: '',
        },
        {
          cartKey: 'macarons__80 г',
          id: 'macarons',
          name: 'Французские Макаронс',
          price: 1550,
          category: 'Десерты',
          volume: '80 г',
          quantity: 1,
          image: '',
        },
      ],
      subtotal: 3140,
      discount: 0,
      total: 3140,
      customerName: 'Проверка связи (MONACO POS)',
      customerPhone: '+7 (700) 578-55-44',
      deliveryMethod: 'pickup',
      paymentMethod: 'kaspi',
      branch: SEMEY_BRANCHES[0].address,
      comment: 'Тестовое уведомление о заказе с сайта MONACO COFFEE',
    };

    const res = await sendOrderToTelegram(demoOrder, cleaned);
    setTesting(false);

    if (res.ok) {
      setFeedback({
        type: 'success',
        message: 'Тестовый чек успешно отправлен в ваш Telegram!',
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error ?? 'Ошибка отправки в Telegram',
      });
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              className="pointer-events-auto w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-[#111817]/10 overflow-hidden max-h-[90vh] flex flex-col"
            >
              {/* Header */}
              <div className="px-6 py-5 bg-[#111817] text-white flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#0A665C] flex items-center justify-center">
                    <Bot className="w-5 h-5 text-[#6EE7C8]" />
                  </div>
                  <div>
                    <h3 className="text-lg font-extrabold leading-tight">
                      Telegram-бот для заказов
                    </h3>
                    <p className="text-xs text-white/65">
                      Мгновенные чеки в чат филиала или управляющего
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  aria-label="Закрыть"
                  className="p-2 rounded-xl hover:bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Body */}
              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5">
                {/* Quick 2-step hint */}
                <div className="bg-[#F8F8F6] rounded-2xl p-4 border border-[#111817]/8 text-xs text-[#111817]/75 space-y-1.5 leading-relaxed">
                  <p className="font-extrabold text-[#111817]">
                    Как подключить за 1 минуту:
                  </p>
                  <p>
                    1. В Telegram откройте <b>@BotFather</b> → отправьте{' '}
                    <code className="bg-white px-1.5 py-0.5 rounded border">/newbot</code> и
                    скопируйте токен сюда.
                  </p>
                  <p>
                    2. Откройте созданного бота и нажмите <b>Start</b> (или добавьте его в
                    группу бариста и напишите туда сообщение), затем нажмите кнопку{' '}
                    <b>«Найти Chat ID»</b>.
                  </p>
                </div>

                {/* Bot Token */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                    1. Токен бота (Bot Token)
                  </label>
                  <input
                    type="text"
                    value={config.botToken}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, botToken: e.target.value }))
                    }
                    placeholder="1234567890:AAH..."
                    className="w-full px-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm text-[#111817] font-mono placeholder:text-[#111817]/35 focus:outline-none focus:border-[#0A665C] focus:bg-white"
                  />
                </div>

                {/* Chat ID + Auto Detect */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                    2. ID чата или группы бариста (Chat ID)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={config.chatId}
                      onChange={(e) =>
                        setConfig((prev) => ({ ...prev, chatId: e.target.value }))
                      }
                      placeholder="Например: 512345678 или -100..."
                      className="flex-1 px-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm text-[#111817] font-mono placeholder:text-[#111817]/35 focus:outline-none focus:border-[#0A665C] focus:bg-white"
                    />
                    <button
                      type="button"
                      disabled={detecting}
                      onClick={handleDetectChat}
                      className="px-4 py-3 rounded-xl bg-[#111817] text-white text-xs font-bold hover:bg-[#0A665C] transition-colors flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50"
                    >
                      <Search className="w-3.5 h-3.5 text-[#6EE7C8]" />
                      {detecting ? 'Поиск...' : 'Найти Chat ID'}
                    </button>
                  </div>
                </div>

                {/* Enable Switch */}
                <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F8F8F6] border border-[#111817]/8 cursor-pointer">
                  <div>
                    <span className="block text-sm font-bold text-[#111817]">
                      Дублировать заказы в Telegram
                    </span>
                    <span className="block text-xs text-[#111817]/60">
                      При каждом заказе на сайте чек сразу придёт в бот
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={config.enabled}
                    onChange={(e) =>
                      setConfig((prev) => ({ ...prev, enabled: e.target.checked }))
                    }
                    className="w-5 h-5 accent-[#0A665C] cursor-pointer"
                  />
                </label>

                {/* Feedback Banner */}
                {feedback && (
                  <div
                    className={`p-3.5 rounded-2xl text-xs font-semibold flex items-start gap-2.5 ${
                      feedback.type === 'success'
                        ? 'bg-[#0A665C]/10 text-[#074E46] border border-[#0A665C]/25'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#0A665C]" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                    )}
                    <span>{feedback.message}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={testing}
                    onClick={handleSendTest}
                    className="flex-1 py-3.5 px-4 rounded-xl bg-[#F8F8F6] border border-[#111817]/15 text-[#111817] text-xs sm:text-sm font-bold hover:border-[#0A665C] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <Send className="w-4 h-4 text-[#0A665C]" />
                    {testing ? 'Отправка...' : 'Тестовый чек в Telegram'}
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3.5 px-4 rounded-xl bg-[#0A665C] text-white text-xs sm:text-sm font-bold hover:bg-[#074E46] transition-colors cursor-pointer"
                  >
                    Сохранить настройки
                  </button>
                </div>

                <p className="text-[11px] text-[#111817]/50 leading-relaxed">
                  Для промышленного запуска на Vercel ключи также можно задать на сервере через
                  переменные окружения <code className="font-mono">TELEGRAM_BOT_TOKEN</code> и{' '}
                  <code className="font-mono">TELEGRAM_CHAT_ID</code> (эндпоинт{' '}
                  <code className="font-mono">/api/telegram-order</code> уже встроен в проект).
                </p>
              </form>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};
