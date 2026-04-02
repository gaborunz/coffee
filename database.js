import { Platform } from 'react-native';

// ─── Web fallback (localStorage) ──────────────────────────
class WebDB {
  constructor() {
    this._data = this._load();
  }
  _load() {
    try {
      const raw = localStorage.getItem('coffee_db_web_v2');
      if (raw) {
        const parsed = JSON.parse(raw);
        // CRITICAL FIX: Merge with empty schema so missing tables from old versions don't crash the app
        return { ...this._empty(), ...parsed };
      }
      return this._empty();
    } catch { return this._empty(); }
  }
  _save() {
    try { localStorage.setItem('coffee_db_web_v2', JSON.stringify(this._data)); } catch {}
  }
  _empty() {
    return {
      shops: [], menu_items: [], cart_items: [], purchases: [], purchase_items: [],
      users: [], _seeded: false, _current_user_id: null,
    };
  }
  _nextId(table) {
    const rows = this._data[table];
    if (!rows || rows.length === 0) return 1;
    return Math.max(...rows.map(r => r.id)) + 1;
  }
  async execAsync(sql) { return; }
  async runAsync(sql, params = []) {
    const insertMatch = sql.match(/INSERT\s+INTO\s+(\w+)/i);
    const updateMatch = sql.match(/UPDATE\s+(\w+)/i);
    const deleteMatch = sql.match(/DELETE\s+FROM\s+(\w+)/i);
    if (insertMatch) {
      const table = this._mapTable(insertMatch[1]); if (!table) return { lastInsertRowId: 0 };
      const id = this._nextId(table); const row = this._buildRow(table, params); row.id = id;
      this._data[table].push(row); this._save(); return { lastInsertRowId: id };
    }
    if (updateMatch) {
      const table = this._mapTable(updateMatch[1]); if (!table) return;
      const idParam = params[params.length - 1];
      const idx = this._data[table].findIndex(r => r.id === idParam);
      if (idx >= 0) {
        const fields = sql.match(/SET\s+(.+?)\s+WHERE/i);
        if (fields) { const sets = fields[1].split(',').map(s => s.trim()); sets.forEach((set, i) => { const col = set.split('=')[0].trim(); this._data[table][idx][col] = params[i]; }); }
        this._save();
      } return;
    }
    if (deleteMatch) {
      const table = this._mapTable(deleteMatch[1]); if (!table) return;
      if (params.length > 0) { this._data[table] = this._data[table].filter(r => r.id !== params[0]); }
      else { this._data[table] = []; }
      this._save(); return;
    }
  }
  async getAllAsync(sql, params = []) {
    const table = this._extractTable(sql); 
    if (!table || !this._data[table]) return []; // Safety check added
    let rows = [...this._data[table]];
    const whereMatch = sql.match(/WHERE\s+(.+?)(?:\s+ORDER|\s+GROUP|\s+LIMIT|$)/i);
    if (whereMatch && params.length > 0) {
      const conditions = whereMatch[1].split(/\s+AND\s+/i);
      rows = rows.filter(row => conditions.every((cond, i) => {
        const match = cond.match(/(\w+)\s*LIKE\s*\?/i) || cond.match(/(\w+)\s*=\s*\?/i);
        if (!match) return true; const col = match[1]; const val = params[i];
        if (cond.includes('LIKE')) { const pattern = val.replace(/%/g, '.*').toLowerCase(); return String(row[col] || '').toLowerCase().match(pattern); }
        return row[col] === val;
      }));
    }
    if (sql.includes('SUM')) { const m = sql.match(/SUM\((\w+)\)\s+as\s+(\w+)/i); if(m) return [{ [m[2]]: rows.reduce((s, r) => s + (r[m[1]] || 0), 0) }]; }
    if (sql.includes('COUNT')) { const m = sql.match(/COUNT\(\*\)\s+as\s+(\w+)/i); if(m) return [{ [m[1]]: rows.length }]; }
    const orderMatch = sql.match(/ORDER\s+BY\s+(\w+)(?:\s+(ASC|DESC))?/i);
    if (orderMatch) { const col = orderMatch[1]; const dir = (orderMatch[2] || 'ASC').toUpperCase(); rows.sort((a, b) => { if (a[col] < b[col]) return dir === 'ASC' ? -1 : 1; if (a[col] > b[col]) return dir === 'ASC' ? 1 : -1; return 0; }); }
    return rows;
  }
  async getFirstAsync(sql, params = []) { const rows = await this.getAllAsync(sql, params); return rows.length > 0 ? rows[0] : null; }
  _extractTable(sql) { const m = sql.match(/FROM\s+(\w+)/i); return m ? this._mapTable(m[1]) : null; }
  _mapTable(name) { const map = { shops:'shops', menu_items:'menu_items', cart_items:'cart_items', purchases:'purchases', purchase_items:'purchase_items', users:'users' }; return map[name] || null; }
  _buildRow(table, params) {
    const row = {};
    const columns = {
      shops: ['name','img','area','tag','rating','mins'],
      menu_items: ['name','img','desc','price','cat','shop_id'],
      cart_items: ['user_id','item_id','name','img','price','qty','options','shop_id'],
      purchases: ['user_id','shop_id','shop_name','subtotal','fee','total','payment_method','status'],
      purchase_items: ['purchase_id','item_id','name','img','base_price','options_price','total_price','qty','options'],
      users: ['name','email','password','avatar','total_orders','saved_items','points'],
    };
    (columns[table]||[]).forEach((col, i) => { row[col] = params[i]; }); return row;
  }
}

let nativeDb = null;
async function getNativeDb() { if (!nativeDb) { const SQLite = require('expo-sqlite'); nativeDb = await SQLite.openDatabaseAsync('coffee_db'); } return nativeDb; }
function getDb() { if (Platform.OS === 'web') { if (!global._webDb) global._webDb = new WebDB(); return global._webDb; } return null; }
async function queryAll(sql, params = []) { if (Platform.OS === 'web') return getDb().getAllAsync(sql, params); const db = await getNativeDb(); return db.getAllAsync(sql, params); }
async function queryFirst(sql, params = []) { if (Platform.OS === 'web') return getDb().getFirstAsync(sql, params); const db = await getNativeDb(); return db.getFirstAsync(sql, params); }
async function runSql(sql, params = []) { if (Platform.OS === 'web') return getDb().runAsync(sql, params); const db = await getNativeDb(); return db.runAsync(sql, params); }
async function execSql(sql) { if (Platform.OS === 'web') return; const db = await getNativeDb(); return db.execAsync(sql); }

const SHOPS_SEED = [
  { name: "Bean & Brew", img: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=600&h=400&fit=crop", area: "Downtown", tag: "Specialty Coffee", rating: 4.8, mins: 15 },
  { name: "Mocha House", img: "https://images.unsplash.com/photo-1554118811-1e0d58224f24?w=600&h=400&fit=crop", area: "Midtown", tag: "Cozy Vibes", rating: 4.6, mins: 20 },
  { name: "Latte Art Studio", img: "https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=600&h=400&fit=crop", area: "Eastside", tag: "Artisan Roasters", rating: 4.9, mins: 25 },
  { name: "Cold Press Co", img: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop", area: "Westend", tag: "Cold Brew Specialists", rating: 4.5, mins: 18 },
  { name: "Espresso Express", img: "https://images.unsplash.com/photo-1511081692775-05d0f180a065?w=600&h=400&fit=crop", area: "Central", tag: "Quick & Quality", rating: 4.7, mins: 10 },
];
const MENU_SEED = [
  { name: "Classic Espresso", img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=300&h=200&fit=crop", desc: "Rich and bold single shot", price: 3.50, cat: "Espresso", shop_id: 1 },
  { name: "Vanilla Latte", img: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=300&h=200&fit=crop", desc: "Smooth vanilla infused latte", price: 5.00, cat: "Latte", shop_id: 1 },
  { name: "Iced Cold Brew", img: "https://images.unsplash.com/photo-1592663527359-cf6642f54cff?w=300&h=200&fit=crop", desc: "24-hour steeped cold brew", price: 4.50, cat: "Cold Brew", shop_id: 1 },
  { name: "Green Tea", img: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=300&h=200&fit=crop", desc: "Premium Japanese green tea", price: 3.00, cat: "Tea", shop_id: 1 },
  { name: "Double Espresso", img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=300&h=200&fit=crop", desc: "Extra strong double shot", price: 4.00, cat: "Espresso", shop_id: 2 },
  { name: "Caramel Latte", img: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=300&h=200&fit=crop", desc: "Sweet caramel drizzle latte", price: 5.50, cat: "Latte", shop_id: 2 },
  { name: "Nitro Cold Brew", img: "https://images.unsplash.com/photo-1592663527359-cf6642f54cff?w=300&h=200&fit=crop", desc: "Creamy nitrogen infused", price: 5.00, cat: "Cold Brew", shop_id: 2 },
  { name: "Chai Tea Latte", img: "https://images.unsplash.com/photo-1557006021-b85faa2bc5e2?w=300&h=200&fit=crop", desc: "Spiced chai with steamed milk", price: 4.50, cat: "Tea", shop_id: 2 },
  { name: "Ristretto", img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=300&h=200&fit=crop", desc: "Short concentrated espresso", price: 3.75, cat: "Espresso", shop_id: 3 },
  { name: "Oat Milk Latte", img: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=300&h=200&fit=crop", desc: "Creamy oat milk latte art", price: 5.75, cat: "Latte", shop_id: 3 },
  { name: "Vanilla Cold Brew", img: "https://images.unsplash.com/photo-1592663527359-cf6642f54cff?w=300&h=200&fit=crop", desc: "Vanilla bean cold brew", price: 5.25, cat: "Cold Brew", shop_id: 3 },
  { name: "Matcha Latte", img: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=300&h=200&fit=crop", desc: "Ceremonial grade matcha", price: 5.50, cat: "Tea", shop_id: 3 },
  { name: "Americano", img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=300&h=200&fit=crop", desc: "Espresso with hot water", price: 3.25, cat: "Espresso", shop_id: 4 },
  { name: "Mocha Latte", img: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?w=300&h=200&fit=crop", desc: "Chocolate espresso latte", price: 5.25, cat: "Latte", shop_id: 4 },
  { name: "Honey Cold Brew", img: "https://images.unsplash.com/photo-1592663527359-cf6642f54cff?w=300&h=200&fit=crop", desc: "Local honey cold brew", price: 4.75, cat: "Cold Brew", shop_id: 4 },
  { name: "Earl Grey", img: "https://images.unsplash.com/photo-1557006021-b85faa2bc5e2?w=300&h=200&fit=crop", desc: "Classic bergamot tea", price: 3.25, cat: "Tea", shop_id: 4 },
  { name: "Macchiato", img: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=300&h=200&fit=crop", desc: "Espresso stained with foam", price: 3.50, cat: "Espresso", shop_id: 5 },
  { name: "Hazelnut Latte", img: "https://images.unsplash.com/photo-1534778101976-62847782c213?w=300&h=200&fit=crop", desc: "Nutty hazelnut flavor latte", price: 5.00, cat: "Latte", shop_id: 5 },
  { name: "Chocolate Cold Brew", img: "https://images.unsplash.com/photo-1592663527359-cf6642f54cff?w=300&h=200&fit=crop", desc: "Dark chocolate cold brew", price: 5.00, cat: "Cold Brew", shop_id: 5 },
  { name: "Peppermint Tea", img: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=300&h=200&fit=crop", desc: "Refreshing peppermint infusion", price: 3.00, cat: "Tea", shop_id: 5 },
];

async function seedWeb() {
  const db = getDb(); 
  // FIX: Re-seed if shops or menu items are missing from old cache
  if (db._data.shops.length > 0 && db._data.menu_items.length > 0) return;
  
  db._data.shops = [];
  db._data.menu_items = [];
  let id = 1; for (const s of SHOPS_SEED) { db._data.shops.push({ id: id++, ...s }); }
  id = 1; for (const i of MENU_SEED) { db._data.menu_items.push({ id: id++, ...i }); }
  db._data._seeded = true; db._save();
}
async function seedNative() {
  const count = await queryFirst('SELECT COUNT(*) as count FROM shops'); if (count && count.count > 0) return;
  await execSql(`PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password TEXT NOT NULL, avatar TEXT NOT NULL DEFAULT 'https://i.pravatar.cc/150?img=47', total_orders INTEGER NOT NULL DEFAULT 0, saved_items INTEGER NOT NULL DEFAULT 0, points INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS shops (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, img TEXT NOT NULL, area TEXT NOT NULL, tag TEXT NOT NULL, rating REAL NOT NULL, mins INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS menu_items (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, img TEXT NOT NULL, desc TEXT NOT NULL, price REAL NOT NULL, cat TEXT NOT NULL, shop_id INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS cart_items (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, item_id INTEGER NOT NULL, name TEXT NOT NULL, img TEXT NOT NULL, price REAL NOT NULL, qty INTEGER NOT NULL DEFAULT 1, options TEXT NOT NULL DEFAULT '{}', shop_id INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS purchases (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, shop_id INTEGER, shop_name TEXT NOT NULL, subtotal REAL NOT NULL, fee REAL NOT NULL, total REAL NOT NULL, payment_method TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT (datetime('now','localtime')));
    CREATE TABLE IF NOT EXISTS purchase_items (id INTEGER PRIMARY KEY AUTOINCREMENT, purchase_id INTEGER NOT NULL, item_id INTEGER, name TEXT NOT NULL, img TEXT NOT NULL, base_price REAL NOT NULL, options_price REAL NOT NULL DEFAULT 0, total_price REAL NOT NULL, qty INTEGER NOT NULL, options TEXT NOT NULL DEFAULT '{}');`);
  for (const s of SHOPS_SEED) await runSql('INSERT INTO shops (name,img,area,tag,rating,mins) VALUES (?,?,?,?,?,?)', [s.name, s.img, s.area, s.tag, s.rating, s.mins]);
  for (const i of MENU_SEED) await runSql('INSERT INTO menu_items (name,img,desc,price,cat,shop_id) VALUES (?,?,?,?,?,?)', [i.name, i.img, i.desc, i.price, i.cat, i.shop_id]);
}
export async function initDatabase() { if (Platform.OS === 'web') await seedWeb(); else await seedNative(); }
export function calculateOptionsPrice(o) { let p=0; if(o.size==='Medium')p+=0.50;else if(o.size==='Large')p+=1.00; if(o.milk==='Oat'||o.milk==='Almond')p+=0.75;else if(o.milk==='Soy')p+=0.50; if(o.extraShot)p+=0.75; if(o.whippedCream)p+=0.50; return p; }

export async function registerUser(name, email, password) {
  if (Platform.OS === 'web') { const db = getDb(); if (db._data.users.find(u => u.email === email)) throw new Error('Email already in use'); const id = db._nextId('users'); db._data.users.push({ id, name, email, password, avatar: `https://i.pravatar.cc/150?u=${email}`, total_orders: 0, saved_items: 0, points: 0 }); db._save(); return db._data.users.find(u => u.id === id); }
  else { try { await runSql('INSERT INTO users (name,email,password) VALUES (?,?,?)', [name, email, password]); return await queryFirst('SELECT * FROM users WHERE email = ?', [email]); } catch (e) { if (String(e).includes('UNIQUE')) throw new Error('Email already in use'); throw e; } }
}
export async function loginUser(email, password) { const user = await queryFirst('SELECT * FROM users WHERE email = ? AND password = ?', [email, password]); if (!user) throw new Error('Invalid email or password'); return user; }
export async function getShops() { return queryAll('SELECT * FROM shops ORDER BY id'); }
export async function searchShops(q) { const l=`%${q}%`; return queryAll('SELECT * FROM shops WHERE name LIKE ? OR area LIKE ? OR tag LIKE ? ORDER BY id', [l,l,l]); }
export async function getMenuItems(shopId) { return shopId ? queryAll('SELECT * FROM menu_items WHERE shop_id = ? ORDER BY cat, id', [shopId]) : queryAll('SELECT * FROM menu_items ORDER BY cat, id'); }
export async function getMenuItemsByCategory(shopId, cat) { if (cat === 'All') return getMenuItems(shopId); return shopId ? queryAll('SELECT * FROM menu_items WHERE shop_id = ? AND cat = ? ORDER BY id', [shopId, cat]) : queryAll('SELECT * FROM menu_items WHERE cat = ? ORDER BY id', [cat]); }
export async function searchMenuItems(q, shopId) { const l=`%${q}%`; return shopId ? queryAll('SELECT * FROM menu_items WHERE shop_id = ? AND (name LIKE ? OR desc LIKE ?) ORDER BY cat, id', [shopId, l, l]) : queryAll('SELECT * FROM menu_items WHERE name LIKE ? OR desc LIKE ? ORDER BY cat, id', [l, l]); }
export async function getMenuItemById(id) { return queryFirst('SELECT * FROM menu_items WHERE id = ?', [id]); }
export async function getCartItems(userId) { return queryAll('SELECT * FROM cart_items WHERE user_id = ? ORDER BY id', [userId]); }
export async function getCartCount(userId) { const r = await queryFirst('SELECT SUM(qty) as total FROM cart_items WHERE user_id = ?', [userId]); return r?.total || 0; }
export async function addToCart(userId, itemId, shopId, options = {}) { const item = await getMenuItemById(itemId); if (!item) return; const oJson = JSON.stringify(options); if (Platform.OS === 'web') { const db = getDb(); const existing = db._data.cart_items.find(c => c.user_id === userId && c.item_id === itemId && c.options === oJson); if (existing) { existing.qty += 1; } else { db._data.cart_items.push({ id: db._nextId('cart_items'), user_id: userId, item_id: itemId, name: item.name, img: item.img, price: item.price, qty: 1, options: oJson, shop_id: shopId }); } db._save(); } else { const existing = await queryFirst('SELECT * FROM cart_items WHERE user_id = ? AND item_id = ? AND options = ?', [userId, itemId, oJson]); if (existing) { await runSql('UPDATE cart_items SET qty = qty + 1 WHERE id = ?', [existing.id]); } else { await runSql('INSERT INTO cart_items (user_id,item_id,name,img,price,qty,options,shop_id) VALUES (?,?,?,?,1,?,?)', [userId, itemId, item.name, item.img, item.price, oJson, shopId]); } } }
export async function updateCartQty(cartId, newQty) { if (newQty <= 0) return removeFromCart(cartId); if (Platform.OS === 'web') { const db = getDb(); const item = db._data.cart_items.find(c => c.id === cartId); if (item) { item.qty = newQty; db._save(); } } else { await runSql('UPDATE cart_items SET qty = ? WHERE id = ?', [newQty, cartId]); } }
export async function removeFromCart(cartId) { if (Platform.OS === 'web') { const db = getDb(); db._data.cart_items = db._data.cart_items.filter(c => c.id !== cartId); db._save(); } else { await runSql('DELETE FROM cart_items WHERE id = ?', [cartId]); } }
export async function clearCart(userId) { if (Platform.OS === 'web') { const db = getDb(); db._data.cart_items = db._data.cart_items.filter(c => c.user_id !== userId); db._save(); } else { await runSql('DELETE FROM cart_items WHERE user_id = ?', [userId]); } }
export async function getCartTotal(userId) { const items = await getCartItems(userId); let t=0; for (const i of items) { t += (i.price + calculateOptionsPrice(JSON.parse(i.options))) * i.qty; } return t; }
export async function createPurchase(userId, shopId, shopName, subtotal, fee, total, paymentMethod, items) { if (Platform.OS === 'web') { const db = getDb(); const pId = db._nextId('purchases'); db._data.purchases.push({ id: pId, user_id: userId, shop_id: shopId, shop_name: shopName, subtotal, fee, total, payment_method: paymentMethod, status: 'completed', created_at: new Date().toISOString() }); for (const i of items) { const o = JSON.parse(i.options); const oP = calculateOptionsPrice(o); db._data.purchase_items.push({ id: db._nextId('purchase_items'), purchase_id: pId, item_id: i.item_id, name: i.name, img: i.img, base_price: i.price, options_price: oP, total_price: (i.price + oP) * i.qty, qty: i.qty, options: i.options }); } const user = db._data.users.find(u => u.id === userId); if (user) { user.total_orders += 1; user.points += Math.floor(total * 10); } db._data.cart_items = db._data.cart_items.filter(c => c.user_id !== userId); db._save(); return pId; } else { const res = await runSql('INSERT INTO purchases (user_id,shop_id,shop_name,subtotal,fee,total,payment_method,status) VALUES (?,?,?,?,?,?,?,?)', [userId, shopId, shopName, subtotal, fee, total, paymentMethod, 'completed']); const pId = res.lastInsertRowId; for (const i of items) { const o = JSON.parse(i.options); const oP = calculateOptionsPrice(o); await runSql('INSERT INTO purchase_items (purchase_id,item_id,name,img,base_price,options_price,total_price,qty,options) VALUES (?,?,?,?,?,?,?,?,?)', [pId, i.item_id, i.name, i.img, i.price, oP, (i.price + oP) * i.qty, i.qty, i.options]); } await runSql('UPDATE users SET total_orders = total_orders + 1, points = points + ? WHERE id = ?', [Math.floor(total * 10), userId]); await clearCart(userId); return pId; } }
export async function getPurchases(userId) { return Platform.OS === 'web' ? getDb()._data.purchases.filter(p => p.user_id === userId).reverse() : queryAll('SELECT * FROM purchases WHERE user_id = ? ORDER BY created_at DESC', [userId]); }
export async function getPurchaseItems(purchaseId) { return Platform.OS === 'web' ? getDb()._data.purchase_items.filter(p => p.purchase_id === purchaseId) : queryAll('SELECT * FROM purchase_items WHERE purchase_id = ? ORDER BY id', [purchaseId]); }
export async function getUserById(id) { return queryFirst('SELECT * FROM users WHERE id = ?', [id]); }
export async function updateUserProfile(id, updates) { if (Platform.OS === 'web') { const db = getDb(); const u = db._data.users.find(x => x.id === id); if (u) { Object.assign(u, updates); db._save(); } } else { const f = [], v = []; for (const [k, val] of Object.entries(updates)) { f.push(`${k} = ?`); v.push(val); } v.push(id); await runSql(`UPDATE users SET ${f.join(', ')} WHERE id = ?`, v); } }