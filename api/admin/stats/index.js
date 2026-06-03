const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', '..', '..', '..', 'data', 'db.json');

function readDb() {
  const dir = path.dirname(DATA_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(DATA_PATH)) fs.writeFileSync(DATA_PATH, JSON.stringify({ products: [], users: [], orders: [], cartByUserId: {} }, null, 2));
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
}

export default function handler(req, res) {
  const db = readDb();
  const orders = db.orders || [];
  const totalSales = orders.reduce((s, o) => s + (o.total || 0), 0);
  res.json({
    totalSales,
    ordersCount: orders.length,
    usersCount: (db.users || []).length,
    productsCount: (db.products || []).length
  });
}

