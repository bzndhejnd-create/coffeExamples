export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const token = body.botToken || process.env.TELEGRAM_BOT_TOKEN;
    const chatId = body.chatId || process.env.TELEGRAM_CHAT_ID;
    const text = body.text;

    if (!token || !chatId) {
      return res.status(200).json({
        ok: false,
        error: 'TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID not configured',
      });
    }

    if (!text) {
      return res.status(400).json({ ok: false, error: 'Missing order text' });
    }

    const tgResponse = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      }),
    });

    const tgData = await tgResponse.json();
    if (!tgData.ok) {
      return res.status(200).json({
        ok: false,
        error: tgData.description || 'Telegram API error',
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Internal server error',
    });
  }
}
