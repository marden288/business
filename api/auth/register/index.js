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

function randomDefaultPic() {
  return 'https://randomuser.me/api/portraits/men/32.jpg';
}

export default function handler(req, res) {
  try {
    const { email, name, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });

    const db = readDb();
    db.users = db.users || [];

    const existing = db.users.find((u) => u.email === email);
    if (existing) return res.status(409).json({ error: 'Email already registered' });

    const user = {
      id: String(Date.now()),
      email,
      name: name || 'Member',
      points: 100,
      password,
      profilePic: randomDefaultPic()
    };

    db.users.push(user);
    db.cartByUserId = db.cartByUserId || {};
    db.cartByUserId[user.id] = [];

    writeDb(db);
    return res.json({ user });
  } catch (e) {
    return res.status(500).json({ error: 'Register failed' });
  }
}

