export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const phoneDigits = String(body.phoneDigits || '').replace(/\D/g, '');
    const code = String(body.code || '').trim();

    if (!phoneDigits || !code) {
      return res.status(400).json({ ok: false, error: 'Missing phone or code' });
    }

    const mobizonKey = process.env.MOBIZON_API_KEY;
    if (!mobizonKey) {
      // No paid SMS gateway configured yet — client falls back to in-app push OTP
      return res.status(200).json({ ok: true, simulated: true });
    }

    const params = new URLSearchParams({
      recipient: phoneDigits,
      text: `MONACO COFFEE: Ваш код подтверждения: ${code}`,
      apiKey: mobizonKey,
    });

    const smsRes = await fetch(
      `https://api.mobizon.kz/service/message/sendsmsmessage?output=json&api=v1&${params.toString()}`
    );
    const smsData = await smsRes.json();

    if (smsData.code === 0) {
      return res.status(200).json({ ok: true, simulated: false });
    }

    return res.status(200).json({
      ok: true,
      simulated: true,
      note: smsData.message || 'Fallback to in-app notification',
    });
  } catch {
    return res.status(200).json({ ok: true, simulated: true });
  }
}
