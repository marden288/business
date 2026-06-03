const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', '..', '..', 'data', 'db.json');

function readDb() {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, JSON.stringify({ products: [], users: [], orders: [], cartByUserId: {} }, null, 2));
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
}

function writeDb(db) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(db, null, 2));
}

export default function handler(req, res) {
  try {
    const { userId, items } = req.body || {};
    if (!items || !Array.isArray(items) || items.length === 0) return res.status(400).json({ error: 'Cart items required' });

    const db = readDb();
    db.orders = db.orders || [];

    const total = items.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 0), 0);

    const order = {
      id: 'ORD' + Date.now(),
      items,
      total,
      date: new Date().toISOString(),
      status: 'confirmed',
      userId: userId || null
    };

    db.orders.push(order);

    if (userId) {
      db.users = db.users || [];
      const user = db.users.find((u) => u.id === userId);
      if (user) {
        const addPoints = Math.floor(total * 10);
        user.points = (user.points || 0) + addPoints;
      }
    }

    db.cartByUserId = db.cartByUserId || {};
    if (userId) db.cartByUserId[userId] = [];

    writeDb(db);
    return res.json({ order });
  } catch (e) {
    return res.status(500).json({ error: 'Checkout failed' });
  }
}

