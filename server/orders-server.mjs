import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'orders-db.json');
const PORT = Number(process.env.ORDERS_PORT || 3001);

const createSeedOrders = () => {
  const now = Date.now();
  return [
    {
      id: 'seed-1023',
      orderNumber: '#MC-1023',
      createdAt: new Date(now - 3 * 60 * 1000).toISOString(),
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
          image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=800&q=80',
        },
        {
          cartKey: 'macarons__80 г',
          id: 'macarons',
          name: 'Французские Макаронс',
          price: 1550,
          category: 'Десерты',
          volume: '80 г',
          quantity: 1,
          image: 'https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=800&q=80',
        },
      ],
      subtotal: 3140,
      discount: 0,
      total: 3140,
      customerName: 'Айгерим',
      customerPhone: '+7 (707) 412-88-19',
      deliveryMethod: 'pickup',
      paymentMethod: 'kaspi',
      branch: 'ул. Ч. Валиханова, 153а/1',
      comment: 'Подойду через 10 минут, без лишнего сахара',
    },
    {
      id: 'seed-1022',
      orderNumber: '#MC-1022',
      createdAt: new Date(now - 9 * 60 * 1000).toISOString(),
      status: 'preparing',
      items: [
        {
          cartKey: 'cappuccino__450 мл',
          id: 'cappuccino',
          name: 'Капучино',
          price: 1250,
          category: 'Горячий кофе',
          volume: '450 мл',
          quantity: 2,
          image: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=800&q=80',
        },
        {
          cartKey: 'croissant__90 г',
          id: 'croissant',
          name: 'Сливочный круассан',
          price: 1150,
          category: 'Десерты',
          volume: '90 г',
          quantity: 2,
          image: 'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=80',
        },
      ],
      subtotal: 4800,
      discount: 0,
      total: 4800,
      customerName: 'Данияр',
      customerPhone: '+7 (747) 905-34-10',
      deliveryMethod: 'delivery',
      paymentMethod: 'kaspi',
      branch: 'ул. К. Мухамедханова, 4/2',
      comment: 'ул. Абая 94, БЦ, 3 этаж, офис 305',
    },
    {
      id: 'seed-1021',
      orderNumber: '#MC-1021',
      createdAt: new Date(now - 17 * 60 * 1000).toISOString(),
      status: 'ready',
      items: [
        {
          cartKey: 'bamble-tropic__400 мл',
          id: 'bamble-tropic',
          name: 'BAMBLE Тропик',
          price: 1590,
          category: 'Авторские напитки',
          volume: '400 мл',
          quantity: 1,
          image: 'https://images.unsplash.com/photo-1499961024600-ad094db305cc?auto=format&fit=crop&w=800&q=80',
        },
      ],
      subtotal: 1590,
      discount: 0,
      total: 1590,
      customerName: 'Мадина',
      customerPhone: '+7 (700) 231-55-02',
      deliveryMethod: 'pickup',
      paymentMethod: 'card',
      branch: 'ул. Ч. Валиханова, 153а/1',
      comment: '',
    },
  ];
};

const loadOrders = () => {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      return JSON.parse(raw);
    }
  } catch {
    // Fallback to seed
  }
  const seeded = createSeedOrders();
  fs.writeFileSync(DB_PATH, JSON.stringify(seeded, null, 2), 'utf-8');
  return seeded;
};

let orders = loadOrders();
const sseClients = new Set();

const saveOrders = () => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(orders, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist orders:', err);
  }
};

const broadcast = (payload) => {
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(data);
    } catch {
      sseClients.delete(res);
    }
  }
};

const nextOrderNumber = () => {
  let max = 1023;
  for (const o of orders) {
    const m = String(o.orderNumber || '').match(/(\d+)/);
    if (m) {
      const num = parseInt(m[1], 10);
      if (num > max) max = num;
    }
  }
  return `#MC-${max + 1}`;
};

const setCors = (res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch (e) {
        reject(e);
      }
    });
    req.on('error', reject);
  });

const sendJson = (res, status, data) => {
  setCors(res);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
  setCors(res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);

  if (req.method === 'GET' && url.pathname === '/api/health') {
    return sendJson(res, 200, { ok: true, mode: 'local-server', count: orders.length });
  }

  if (req.method === 'GET' && url.pathname === '/api/orders/stream') {
    res.writeHead(200, {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'Access-Control-Allow-Origin': '*',
    });
    res.write(`data: ${JSON.stringify({ type: 'INIT', orders })}\n\n`);
    sseClients.add(res);

    req.on('close', () => {
      sseClients.delete(res);
    });
    return;
  }

  if (req.method === 'GET' && url.pathname === '/api/orders') {
    return sendJson(res, 200, { ok: true, orders });
  }

  if (req.method === 'POST' && url.pathname === '/api/orders') {
    try {
      const body = await readBody(req);
      const newOrder = {
        id: body.id || `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        orderNumber: nextOrderNumber(),
        createdAt: new Date().toISOString(),
        status: 'new',
        items: Array.isArray(body.items) ? body.items : [],
        subtotal: Number(body.subtotal || 0),
        discount: Number(body.discount || 0),
        total: Number(body.total || 0),
        customerName: String(body.customerName || 'Гость'),
        customerPhone: String(body.customerPhone || ''),
        deliveryMethod: body.deliveryMethod === 'delivery' ? 'delivery' : 'pickup',
        paymentMethod: body.paymentMethod || 'kaspi',
        branch: String(body.branch || 'ул. Ч. Валиханова, 153а/1'),
        comment: String(body.comment || ''),
        telegramSent: Boolean(body.telegramSent),
      };

      orders = [newOrder, ...orders];
      saveOrders();
      broadcast({ type: 'NEW_ORDER', orders, order: newOrder });
      return sendJson(res, 201, { ok: true, order: newOrder });
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Invalid JSON body' });
    }
  }

  if (req.method === 'DELETE' && url.pathname === '/api/orders/completed') {
    orders = orders.filter((o) => o.status !== 'completed' && o.status !== 'cancelled');
    saveOrders();
    broadcast({ type: 'UPDATED', orders });
    return sendJson(res, 200, { ok: true, orders });
  }

  if (req.method === 'PATCH' && url.pathname.startsWith('/api/orders/')) {
    const orderId = decodeURIComponent(url.pathname.replace('/api/orders/', ''));
    try {
      const body = await readBody(req);
      let updatedOrder = null;
      orders = orders.map((o) => {
        if (o.id === orderId) {
          updatedOrder = {
            ...o,
            ...(body.status ? { status: body.status } : {}),
            ...(typeof body.telegramSent === 'boolean'
              ? { telegramSent: body.telegramSent }
              : {}),
          };
          return updatedOrder;
        }
        return o;
      });

      if (!updatedOrder) {
        return sendJson(res, 404, { ok: false, error: 'Order not found' });
      }

      saveOrders();
      broadcast({ type: 'UPDATED', orders, order: updatedOrder });
      return sendJson(res, 200, { ok: true, order: updatedOrder });
    } catch {
      return sendJson(res, 400, { ok: false, error: 'Invalid JSON body' });
    }
  }

  return sendJson(res, 404, { ok: false, error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`MONACO COFFEE Real-Time Order API running on http://localhost:${PORT}`);
});
