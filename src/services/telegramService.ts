import { Order, PaymentMethod, TelegramConfig } from '../types/menu';

const TG_STORAGE_KEY = 'monaco_telegram_config_v1';

export const getTelegramConfig = (): TelegramConfig => {
  try {
    const raw = localStorage.getItem(TG_STORAGE_KEY);
    if (!raw) {
      return { botToken: '', chatId: '', enabled: false };
    }
    return JSON.parse(raw) as TelegramConfig;
  } catch {
    return { botToken: '', chatId: '', enabled: false };
  }
};

export const saveTelegramConfig = (config: TelegramConfig): void => {
  try {
    localStorage.setItem(TG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
};

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  kaspi: 'Kaspi QR / Перевод',
  card: 'Картой при получении',
  cash: 'Наличными',
};

const escapeHtml = (str: string): string =>
  str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export const formatOrderTelegramHtml = (order: Order): string => {
  const deliveryLine =
    order.deliveryMethod === 'pickup'
      ? `🛍 <b>Получение:</b> Самовывоз\n📍 <b>Филиал:</b> г. Семей, ${escapeHtml(order.branch)}`
      : `🚚 <b>Получение:</b> Доставка\n📍 <b>Ближайший филиал:</b> ${escapeHtml(order.branch)}`;

  const itemsLines = order.items
    .map((item) => {
      const vol = item.volume ? ` (${escapeHtml(item.volume)})` : '';
      const addonsStr =
        item.addons && item.addons.length > 0
          ? ` [+ ${escapeHtml(item.addons.map((a) => a.name).join(', '))}]`
          : '';
      const lineTotal = (item.price * item.quantity).toLocaleString('ru-RU');
      return `• ${escapeHtml(item.name)}${vol}${addonsStr} × ${item.quantity} — <b>${lineTotal} ₸</b>`;
    })
    .join('\n');

  const discountLine =
    order.discount > 0
      ? `\n🎁 <b>Скидка -10% (десерты после 20:00):</b> -${order.discount.toLocaleString('ru-RU')} ₸`
      : '';

  const commentLine = order.comment.trim()
    ? `\n💬 <b>Комментарий / адрес:</b> ${escapeHtml(order.comment.trim())}`
    : '';

  const timeStr = new Date(order.createdAt).toLocaleTimeString('ru-RU', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return [
    `☕ <b>НОВЫЙ ЗАКАЗ ${escapeHtml(order.orderNumber)} — MONACO COFFEE</b>`,
    `🕒 Время: ${timeStr}`,
    '',
    deliveryLine,
    `💳 <b>Оплата:</b> ${PAYMENT_LABELS[order.paymentMethod]}`,
    '',
    `📋 <b>Состав заказа:</b>`,
    itemsLines,
    discountLine,
    `💰 <b>ИТОГО К ОПЛАТЕ: ${order.total.toLocaleString('ru-RU')} ₸</b>`,
    '',
    `👤 <b>Гость:</b> ${escapeHtml(order.customerName)}`,
    `📞 <b>Телефон:</b> ${escapeHtml(order.customerPhone)}${commentLine}`,
  ]
    .filter((line) => line !== '')
    .join('\n');
};

export interface SendTelegramResult {
  ok: boolean;
  error?: string;
}

export const sendOrderToTelegram = async (
  order: Order,
  overrideConfig?: TelegramConfig
): Promise<SendTelegramResult> => {
  const config = overrideConfig ?? getTelegramConfig();
  const text = formatOrderTelegramHtml(order);

  // 1. Try serverless endpoint first (/api/telegram-order works on Vercel with env vars or passed config)
  try {
    const apiRes = await fetch('/api/telegram-order', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        botToken: config.enabled && config.botToken ? config.botToken.trim() : undefined,
        chatId: config.enabled && config.chatId ? config.chatId.trim() : undefined,
      }),
    });

    const contentType = apiRes.headers.get('content-type') ?? '';
    if (apiRes.ok && contentType.includes('application/json')) {
      const data = (await apiRes.json()) as { ok?: boolean; error?: string };
      if (data.ok) {
        return { ok: true };
      }
    }
  } catch {
    // Serverless route unavailable in local vite dev — fall back to direct Telegram API if configured
  }

  // 2. Direct Telegram Bot API fallback when configured in UI
  if (!config.enabled || !config.botToken.trim() || !config.chatId.trim()) {
    return { ok: false, error: 'Telegram-бот не настроен' };
  }

  try {
    const tgRes = await fetch(
      `https://api.telegram.org/bot${config.botToken.trim()}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: config.chatId.trim(),
          text,
          parse_mode: 'HTML',
        }),
      }
    );
    const data = (await tgRes.json()) as { ok?: boolean; description?: string };
    if (data.ok) {
      return { ok: true };
    }
    return { ok: false, error: data.description ?? 'Ошибка Telegram API' };
  } catch {
    return { ok: false, error: 'Не удалось подключиться к Telegram API' };
  }
};

export const detectTelegramChatId = async (
  botToken: string
): Promise<{ ok: boolean; chatId?: string; chatTitle?: string; error?: string }> => {
  const cleanToken = botToken.trim();
  if (!cleanToken) {
    return { ok: false, error: 'Введите токен бота от @BotFather' };
  }

  try {
    const res = await fetch(`https://api.telegram.org/bot${cleanToken}/getUpdates?limit=10`);
    const data = (await res.json()) as {
      ok?: boolean;
      description?: string;
      result?: Array<{
        message?: { chat?: { id: number; title?: string; first_name?: string; username?: string } };
        my_chat_member?: { chat?: { id: number; title?: string; first_name?: string; username?: string } };
      }>;
    };

    if (!data.ok) {
      return { ok: false, error: data.description ?? 'Неверный токен бота' };
    }

    const updates = data.result ?? [];
    for (let i = updates.length - 1; i >= 0; i--) {
      const chat = updates[i].message?.chat ?? updates[i].my_chat_member?.chat;
      if (chat?.id) {
        const label = chat.title || chat.first_name || chat.username || String(chat.id);
        return { ok: true, chatId: String(chat.id), chatTitle: label };
      }
    }

    return {
      ok: false,
      error: 'Чаты не найдены. Откройте вашего бота в Telegram, нажмите Start (или напишите любое сообщение в группу с ботом) и повторите.',
    };
  } catch {
    return { ok: false, error: 'Ошибка сети при обращении к Telegram API' };
  }
};

export const playOrderChime = (): void => {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const notes = [587.33, 880]; // D5 -> A5 pleasant barista bell
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.14);

      gain.gain.setValueAtTime(0.001, now + idx * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.14 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.14 + 0.55);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.14);
      osc.stop(now + idx * 0.14 + 0.56);
    });
  } catch {
    // Audio playback blocked before user gesture — safe to ignore
  }
};
