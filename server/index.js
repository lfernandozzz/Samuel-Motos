import path from 'node:path'
import { fileURLToPath } from 'node:url'
import express from 'express'
import * as db from './db.js'
import { authenticate, callback, logout, me, requireAdmin, startLogin } from './auth.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
app.set('trust proxy', 1)
app.use(express.json({ limit: '1mb' }))

app.get('/api/health', async (_req, res) => { try { await db.listBikes(); res.json({ ok: true, database: true }) } catch (error) { res.status(503).json({ ok: false, database: false, error: error.message }) } })
app.get('/api/auth/login', startLogin)
app.get('/api/oauth/callback', callback)
app.get('/api/auth/me', me)
app.post('/api/auth/logout', logout)
app.get('/api/bikes', async (_req, res) => { try { res.json(await db.listBikes()) } catch (error) { console.error(error); res.status(503).json({ error: 'Catálogo indisponível' }) } })
app.get('/api/bikes/:id', async (req, res) => { try { const bike = await db.getBike(req.params.id); if (!bike) return res.status(404).json({ error: 'Moto não encontrada' }); res.json(bike) } catch (error) { console.error(error); res.status(503).json({ error: 'Catálogo indisponível' }) } })
app.get('/api/admin/summary', authenticate, requireAdmin, async (_req, res) => { try { res.json(await db.summary()) } catch (error) { res.status(503).json({ error: 'Resumo indisponível' }) } })
app.post('/api/admin/bikes', authenticate, requireAdmin, async (req, res) => { try { const bike = await db.saveBike(req.body); res.status(201).json(bike) } catch (error) { res.status(400).json({ error: error.message }) } })
app.put('/api/admin/bikes/:id', authenticate, requireAdmin, async (req, res) => { try { const bike = await db.saveBike({ ...req.body, id: req.params.id }, req.params.id); res.json(bike) } catch (error) { res.status(400).json({ error: error.message }) } })
app.delete('/api/admin/bikes/:id', authenticate, requireAdmin, async (req, res) => { try { await db.deleteBike(req.params.id); res.status(204).end() } catch (error) { res.status(400).json({ error: error.message }) } })

const dist = path.resolve(__dirname, '../dist')
if (process.env.NODE_ENV === 'production') { app.use(express.static(dist)); app.get('/{*splat}', (_req, res) => res.sendFile(path.join(dist, 'index.html'))) }

const port = process.env.NODE_ENV === 'production' ? Number(process.env.PORT || 3000) : 3001
db.initDatabase().then(() => app.listen(port, '0.0.0.0', () => console.log(`[server] listening on ${port}`))).catch((error) => { console.error('[database] startup failed', error); app.listen(port, '0.0.0.0', () => console.log(`[server] listening on ${port} without database`)) })
