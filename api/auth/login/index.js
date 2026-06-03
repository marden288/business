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
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const db = readDb();
    const user = (db.users || []).find((u) => u.email === email && u.password === password);
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    return res.json({ user });
  } catch (e) {
    return res.status(500).json({ error: 'Login failed' });
  }
}

