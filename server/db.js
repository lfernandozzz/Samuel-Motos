import mysql from 'mysql2/promise'

const IDLE_TIMEOUT_MS = 240_000
const CONNECTION_LOST_CODES = new Set(['PROTOCOL_CONNECTION_LOST', 'ECONNRESET', 'EPIPE'])
let pool

function normalizeBike(row) {
  if (!row) return null
  let photos = []
  try { photos = row.photos_json ? JSON.parse(row.photos_json) : [] } catch { photos = [] }
  return {
    id: row.id,
    brand: row.brand,
    model: row.model,
    category: row.category,
    year: row.year,
    cc: row.cc,
    color: row.color,
    condition: row.condition,
    price: row.price === null || row.price === undefined ? null : Number(row.price),
    status: row.status,
    description: row.description || '',
    image: photos[0] || '',
    photos,
    featured: Boolean(row.featured),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function ensurePool() {
  if (pool) return pool
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL não está disponível')
  pool = mysql.createPool({
    uri: process.env.DATABASE_URL,
    connectionLimit: 10,
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  })
  return pool
}

async function query(sql, params = []) {
  const db = ensurePool()
  try {
    return await db.query(sql, params)
  } catch (error) {
    if (typeof sql === 'string' && /^\s*(select|show)\b/i.test(sql) && CONNECTION_LOST_CODES.has(error?.code)) return db.query(sql, params)
    throw error
  }
}

export async function initDatabase() {
  await query(`CREATE TABLE IF NOT EXISTS app_users (
    open_id VARCHAR(191) PRIMARY KEY,
    name VARCHAR(160) NOT NULL DEFAULT '',
    email VARCHAR(255) NULL,
    role ENUM('admin','viewer') NOT NULL DEFAULT 'viewer',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_signed_in TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)
  await query(`CREATE TABLE IF NOT EXISTS bikes (
    id VARCHAR(120) PRIMARY KEY,
    brand VARCHAR(80) NOT NULL,
    model VARCHAR(140) NOT NULL,
    category VARCHAR(100) NOT NULL,
    year SMALLINT NULL,
    cc SMALLINT NULL,
    color VARCHAR(80) NULL,
    \`condition\` VARCHAR(40) NULL,
    price DECIMAL(12,2) NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'A confirmar',
    description TEXT NULL,
    photos_json TEXT NULL,
    featured TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_bikes_brand (brand),
    INDEX idx_bikes_category (category),
    INDEX idx_bikes_status (status)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`)
  const [rows] = await query('SELECT COUNT(*) AS total FROM bikes')
  if (Number(rows[0]?.total || 0) === 0) await seedBikes()
  await syncDefaultPhotos()
}

async function seedBikes() {
  const media = {
    biz: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-2.webp',
    r15: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-3.webp',
    sahara: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-4.webp',
    titan: '/manus-storage/public/async-images/BXGHJ5mG7hEGT7KrhxAr9H/image-5.webp',
    pop: '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-1.webp',
    cgfan: '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-2.webp',
    bros: '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-3.webp',
    fazer: '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-4.webp',
  }
  const seed = [
    ['honda-biz','Honda','Biz 125','Econômicas e urbanas',2026,125,'0 km','A confirmar',null,'', [media.biz], 1],
    ['honda-pop-110','Honda','Pop 110i','Econômicas e urbanas',2026,110,'0 km','A confirmar',null,'', [media.pop], 0],
    ['honda-cg-fan','Honda','CG 160 Fan','Street e versáteis',2026,160,'0 km','A confirmar',null,'', [media.cgfan], 1],
    ['yamaha-r15','Yamaha','R15','Esportivas',2025,155,'0 km','A confirmar',null,'', [media.r15], 1],
    ['honda-bros-160','Honda','Bros 160','Aventureiras e robustas',2025,160,'0 km','A confirmar',null,'', [media.bros], 1],
    ['honda-sahara-300','Honda','Sahara 300 Adventure','Aventureiras e robustas',2025,300,'0 km','A confirmar',null,'', [media.sahara], 1],
    ['honda-titan','Honda','Titan','Street e versáteis',2025,160,'Seminova','A confirmar',null,'', [media.titan], 0],
    ['yamaha-fazer-250','Yamaha','Fazer 250','Street e versáteis',2025,250,'Seminova','A confirmar',null,'', [media.fazer], 1],
  ]
  for (const [id, brand, model, category, year, cc, condition, status, price, description, photos, featured] of seed) {
    await query(`INSERT INTO bikes (id,brand,model,category,year,cc,\`condition\`,status,price,description,photos_json,featured)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`, [id,brand,model,category,year,cc,condition,status,price,description,JSON.stringify(photos),featured])
  }
}

async function syncDefaultPhotos() {
  const photos = {
    'honda-pop-110': '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-1.webp',
    'honda-cg-fan': '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-2.webp',
    'honda-bros-160': '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-3.webp',
    'yamaha-fazer-250': '/manus-storage/public/async-images/Lp7RQXCNeCIJbgUvfpD3Fs/image-4.webp',
  }
  for (const [id, photo] of Object.entries(photos)) await query('UPDATE bikes SET photos_json = ? WHERE id = ? AND (photos_json IS NULL OR photos_json LIKE ?)', [JSON.stringify([photo]), id, '%BXGHJ5mG7hEGT7KrhxAr9H%'])
}

export async function listBikes() {
  const [rows] = await query('SELECT * FROM bikes ORDER BY featured DESC, updated_at DESC, model ASC')
  return rows.map(normalizeBike)
}

export async function getBike(id) {
  const [rows] = await query('SELECT * FROM bikes WHERE id = ? LIMIT 1', [id])
  return normalizeBike(rows[0])
}

export async function saveBike(input, existingId = null) {
  const id = existingId || input.id
  if (!id || !input.brand || !input.model || !input.category) throw new Error('id, marca, modelo e categoria são obrigatórios')
  const photos = Array.isArray(input.photos) ? input.photos.filter(Boolean) : (input.image ? [input.image] : [])
  await query(`INSERT INTO bikes (id,brand,model,category,year,cc,color,\`condition\`,price,status,description,photos_json,featured)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)
    ON DUPLICATE KEY UPDATE brand=VALUES(brand),model=VALUES(model),category=VALUES(category),year=VALUES(year),cc=VALUES(cc),color=VALUES(color),\`condition\`=VALUES(\`condition\`),price=VALUES(price),status=VALUES(status),description=VALUES(description),photos_json=VALUES(photos_json),featured=VALUES(featured)`, [
      id, input.brand, input.model, input.category, input.year || null, input.cc || null, input.color || null, input.condition || 'A confirmar', input.price === '' || input.price === undefined ? null : input.price, input.status || 'A confirmar', input.description || '', JSON.stringify(photos), input.featured ? 1 : 0,
    ])
  return getBike(id)
}

export async function deleteBike(id) { await query('DELETE FROM bikes WHERE id = ?', [id]) }

export async function countUsers() { const [rows] = await query('SELECT COUNT(*) AS total FROM app_users'); return Number(rows[0]?.total || 0) }
export async function getUser(openId) { const [rows] = await query('SELECT open_id AS openId, name, email, role FROM app_users WHERE open_id = ? LIMIT 1', [openId]); return rows[0] || null }
export async function upsertUser({ openId, name = '', email = null, role }) {
  const existing = await getUser(openId)
  let finalRole = role
  if (!finalRole) finalRole = existing?.role || ((await countUsers()) === 0 ? 'admin' : 'viewer')
  await query(`INSERT INTO app_users (open_id,name,email,role,last_signed_in) VALUES (?,?,?,?,CURRENT_TIMESTAMP)
    ON DUPLICATE KEY UPDATE name=VALUES(name),email=VALUES(email),role=VALUES(role),last_signed_in=CURRENT_TIMESTAMP`, [openId, name || '', email || null, finalRole])
  return getUser(openId)
}
export async function summary() {
  const [rows] = await query(`SELECT COUNT(*) AS total, SUM(featured=1) AS featured, SUM(status='Disponível') AS available, SUM(status='Vendida') AS sold FROM bikes`)
  return { total: Number(rows[0]?.total || 0), featured: Number(rows[0]?.featured || 0), available: Number(rows[0]?.available || 0), sold: Number(rows[0]?.sold || 0) }
}
