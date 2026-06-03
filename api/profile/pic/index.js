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
    const { userId, dataUrl } = req.body || {};
    if (!userId || !dataUrl) return res.status(400).json({ error: 'userId and dataUrl are required' });

    const db = readDb();
    db.users = db.users || [];

    const user = db.users.find((u) => u.id === userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    user.profilePic = dataUrl;
    writeDb(db);

    return res.json({ user });
  } catch (e) {
    return res.status(500).json({ error: 'Upload failed' });
  }
}

