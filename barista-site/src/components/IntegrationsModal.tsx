import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Bot,
  Database,
  Search,
  Send,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  detectTelegramChatId,
  getSupabaseConfig,
  getTelegramConfig,
  saveSupabaseConfig,
  saveTelegramConfig,
  sendOrderTelegramAlert,
} from '../services/baristaApi';
import { Order, SEMEY_BRANCHES, SupabaseConfig, TelegramConfig } from '../types';

interface IntegrationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdated: () => void;
}

export const IntegrationsModal: React.FC<IntegrationsModalProps> = ({
  isOpen,
  onClose,
  onUpdated,
}) => {
  const [tab, setTab] = useState<'cloud' | 'telegram'>('telegram');
  const [tg, setTg] = useState<TelegramConfig>(() => getTelegramConfig());
  const [sb, setSb] = useState<SupabaseConfig>(
    () => getSupabaseConfig() ?? { url: '', anonKey: '' }
  );
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleDetectChat = async () => {
    setBusy(true);
    setFeedback(null);
    const res = await detectTelegramChatId(tg.botToken);
    setBusy(false);

    if (res.ok && res.chatId) {
      const updated = { ...tg, chatId: res.chatId, enabled: true };
      setTg(updated);
      saveTelegramConfig(updated);
      onUpdated();
      setFeedback({
        type: 'success',
        message: `Чат найден: ${res.chatTitle} (ID: ${res.chatId})`,
      });
    } else {
      setFeedback({
        type: 'error',
        message: res.error || 'Не удалось определить Chat ID',
      });
    }
  };

  const handleTestTelegram = async () => {
    const cleaned: TelegramConfig = {
      botToken: tg.botToken.trim(),
      chatId: tg.chatId.trim(),
      enabled: true,
    };
    if (!cleaned.botToken || !cleaned.chatId) {
      setFeedback({ type: 'error', message: 'Введите Bot Token и Chat ID' });
      return;
    }

    setBusy(true);
    setFeedback(null);
    saveTelegramConfig(cleaned);
    setTg(cleaned);
    onUpdated();

    const sample: Order = {
      id: 'tg-test',
      orderNumber: '#MC-TEST',
      createdAt: new Date().toISOString(),
      status: 'new',
      items: [
        {
          cartKey: 'raf',
          id: 'raf-bounty',
          name: 'RAF Баунти',
          price: 1590,
          category: 'Авторские напитки',
          volume: '400 мл',
          quantity: 1,
        },
      ],
      subtotal: 1590,
      discount: 0,
      total: 1590,
      customerName: 'Тест MONACO POS',
      customerPhone: '+7 (700) 578-55-44',
      deliveryMethod: 'pickup',
      paymentMethod: 'kaspi',
      branch: SEMEY_BRANCHES[0].address,
      comment: 'Проверка уведомлений с сайта бариста',
    };

    const res = await sendOrderTelegramAlert(sample, cleaned);
    setBusy(false);
    setFeedback(
      res.ok
        ? { type: 'success', message: 'Тестовый заказ успешно отправлен в Telegram!' }
        : { type: 'error', message: res.error || 'Ошибка отправки' }
    );
  };

  const handleSaveTelegram = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned: TelegramConfig = {
      botToken: tg.botToken.trim(),
      chatId: tg.chatId.trim(),
      enabled: Boolean(tg.enabled && tg.botToken.trim() && tg.chatId.trim()),
    };
    saveTelegramConfig(cleaned);
    setTg(cleaned);
    onUpdated();
    setFeedback({
      type: 'success',
      message: cleaned.enabled
        ? 'Telegram-бот подключён!'
        : 'Уведомления в Telegram выключены.',
    });
  };

  const handleSaveSupabase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sb.url.trim() || !sb.anonKey.trim()) {
      saveSupabaseConfig(null);
      onUpdated();
      setFeedback({
        type: 'success',
        message: 'Облачная БД отключена (используется локальный сервер :3001).',
      });
      return;
    }
    saveSupabaseConfig(sb);
    onUpdated();
    setFeedback({
      type: 'success',
      message: 'Supabase подключён! Заказы синхронизируются через облако.',
    });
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
                <h3 className="text-lg font-extrabold">Настройки связи и уведомлений</h3>
                <button
                  onClick={onClose}
                  aria-label="Закрыть"
                  className="p-2 rounded-xl hover:bg-white/10 text-white/70 hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-2 bg-[#F8F8F6] p-1.5 border-b border-[#111817]/8">
                <button
                  type="button"
                  onClick={() => {
                    setTab('telegram');
                    setFeedback(null);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    tab === 'telegram'
                      ? 'bg-[#111817] text-white'
                      : 'text-[#111817]/65 hover:text-[#111817]'
                  }`}
                >
                  <Bot className="w-4 h-4 text-[#6EE7C8]" />
                  Telegram-бот
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('cloud');
                    setFeedback(null);
                  }}
                  className={`py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    tab === 'cloud'
                      ? 'bg-[#111817] text-white'
                      : 'text-[#111817]/65 hover:text-[#111817]'
                  }`}
                >
                  <Database className="w-4 h-4 text-[#0A665C]" />
                  Облако (2 домена Vercel)
                </button>
              </div>

              {/* Content */}
              <div className="p-6 overflow-y-auto">
                {tab === 'telegram' ? (
                  <form onSubmit={handleSaveTelegram} className="space-y-4">
                    <div className="bg-[#F8F8F6] rounded-2xl p-4 border border-[#111817]/8 text-xs text-[#111817]/75 space-y-1">
                      <p className="font-extrabold text-[#111817]">Подключение за 1 минуту:</p>
                      <p>1. Создайте бота в <b>@BotFather</b> (<code>/newbot</code>) и вставьте токен.</p>
                      <p>2. Напишите боту <code>/start</code> и нажмите <b>«Найти Chat ID»</b>.</p>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Bot Token
                      </label>
                      <input
                        type="text"
                        value={tg.botToken}
                        onChange={(e) => setTg((p) => ({ ...p, botToken: e.target.value }))}
                        placeholder="1234567890:AAH..."
                        className="w-full px-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm font-mono focus:outline-none focus:border-[#0A665C] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Chat ID
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={tg.chatId}
                          onChange={(e) => setTg((p) => ({ ...p, chatId: e.target.value }))}
                          placeholder="512345678"
                          className="flex-1 px-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm font-mono focus:outline-none focus:border-[#0A665C] focus:bg-white"
                        />
                        <button
                          type="button"
                          disabled={busy}
                          onClick={handleDetectChat}
                          className="px-4 py-3 rounded-xl bg-[#111817] text-white text-xs font-bold hover:bg-[#0A665C] flex items-center gap-1.5 shrink-0 cursor-pointer"
                        >
                          <Search className="w-3.5 h-3.5 text-[#6EE7C8]" />
                          Найти Chat ID
                        </button>
                      </div>
                    </div>

                    <label className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F8F8F6] border border-[#111817]/8 cursor-pointer">
                      <span className="text-xs font-bold text-[#111817]">
                        Уведомлять о новых заказах в Telegram
                      </span>
                      <input
                        type="checkbox"
                        checked={tg.enabled}
                        onChange={(e) => setTg((p) => ({ ...p, enabled: e.target.checked }))}
                        className="w-5 h-5 accent-[#0A665C]"
                      />
                    </label>

                    {feedback && (
                      <div
                        className={`p-3.5 rounded-2xl text-xs font-semibold flex items-start gap-2 ${
                          feedback.type === 'success'
                            ? 'bg-[#0A665C]/10 text-[#074E46]'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {feedback.type === 'success' ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        ) : (
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        )}
                        <span>{feedback.message}</span>
                      </div>
                    )}

                    <div className="flex gap-2 pt-1">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleTestTelegram}
                        className="flex-1 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/15 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5 text-[#0A665C]" />
                        Тест в Telegram
                      </button>
                      <button
                        type="submit"
                        className="flex-1 py-3 rounded-xl bg-[#0A665C] text-white text-xs font-bold hover:bg-[#074E46] cursor-pointer"
                      >
                        Сохранить
                      </button>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleSaveSupabase} className="space-y-4">
                    <div className="bg-[#F8F8F6] rounded-2xl p-4 border border-[#111817]/8 text-xs text-[#111817]/75 space-y-1.5 leading-relaxed">
                      <p className="font-extrabold text-[#111817]">
                        Синхронизация двух отдельных сайтов в интернете:
                      </p>
                      <p>
                        На вашем ПК оба сайта (<code>localhost:5173</code> и{' '}
                        <code>localhost:5174</code>) уже связаны через локальный сервер заказов{' '}
                        <code>localhost:3001</code>.
                      </p>
                      <p>
                        Для работы через интернет между двумя разными ссылками на Vercel добавьте{' '}
                        <code>VITE_SUPABASE_URL</code> и <code>VITE_SUPABASE_ANON_KEY</code> (SQL-таблица
                        лежит в файле <code>supabase-setup.sql</code>).
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Supabase Project URL
                      </label>
                      <input
                        type="url"
                        value={sb.url}
                        onChange={(e) => setSb((p) => ({ ...p, url: e.target.value }))}
                        placeholder="https://xxxx.supabase.co"
                        className="w-full px-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm font-mono focus:outline-none focus:border-[#0A665C] focus:bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider text-[#111817]/65 mb-1.5">
                        Supabase Anon Public Key
                      </label>
                      <input
                        type="text"
                        value={sb.anonKey}
                        onChange={(e) => setSb((p) => ({ ...p, anonKey: e.target.value }))}
                        placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                        className="w-full px-4 py-3 rounded-xl bg-[#F8F8F6] border border-[#111817]/12 text-sm font-mono focus:outline-none focus:border-[#0A665C] focus:bg-white"
                      />
                    </div>

                    {feedback && (
                      <div className="p-3.5 rounded-2xl text-xs font-semibold bg-[#0A665C]/10 text-[#074E46] flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{feedback.message}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      className="w-full py-3.5 rounded-xl bg-[#0A665C] text-white text-xs sm:text-sm font-bold hover:bg-[#074E46] cursor-pointer"
                    >
                      Сохранить подключение Supabase
                    </button>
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
