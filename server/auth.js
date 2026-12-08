import crypto from 'node:crypto'
import { SignJWT, jwtVerify } from 'jose'
import { parse, serialize } from 'cookie'
import * as db from './db.js'

const COOKIE_NAME = 'webdev_app_session'
const STATE_COOKIE = '__Host-oauth_state'
const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365

function secretKey() {
  if (!process.env.MANUS_JWT_SECRET) throw new Error('MANUS_JWT_SECRET não está disponível')
  return new TextEncoder().encode(process.env.MANUS_JWT_SECRET)
}
function origin(req) {
  const proto = String(req.headers['x-forwarded-proto'] || 'https').split(',')[0]
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost:3000').split(',')[0]
  return `${proto}://${host}`
}
function encodeState(value) { return Buffer.from(JSON.stringify(value), 'utf8').toString('base64') }
function decodeState(value) { try { return JSON.parse(Buffer.from(value, 'base64').toString('utf8')) } catch { return {} } }
function cookieOptions(maxAge) { return { httpOnly: true, secure: true, sameSite: 'none', path: '/', ...(maxAge ? { maxAge: Math.floor(maxAge / 1000) } : {}) } }

export function startLogin(req, res) {
  if (!process.env.MANUS_OAUTH_PORTAL_URL || !process.env.MANUS_PROJECT_ID) return res.status(503).json({ error: 'Login Manus não configurado no ambiente' })
  const redirectUri = `${origin(req)}/api/oauth/callback`
  const nonce = crypto.randomUUID()
  res.setHeader('Set-Cookie', serialize(STATE_COOKIE, nonce, { ...cookieOptions(10 * 60 * 1000), maxAge: 600 }))
  const state = encodeState({ redirectUri, nonce })
  const url = new URL(`${process.env.MANUS_OAUTH_PORTAL_URL}/app-auth`)
  url.searchParams.set('appId', process.env.MANUS_PROJECT_ID)
  url.searchParams.set('redirectUri', redirectUri)
  url.searchParams.set('state', state)
  url.searchParams.set('responseType', 'code')
  return res.redirect(302, url.toString())
}

async function exchangeCode(code, redirectUri) {
  const response = await fetch(`${process.env.MANUS_OAUTH_API_URL}/webdev.v1.WebDevAuthPublicService/ExchangeToken`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ clientId: process.env.MANUS_PROJECT_ID, grantType: 'authorization_code', code, redirectUri }) })
  if (!response.ok) throw new Error(`Falha no ExchangeToken: ${response.status}`)
  return response.json()
}
async function userByToken(accessToken) {
  const response = await fetch(`${process.env.MANUS_OAUTH_API_URL}/webdev.v1.WebDevAuthPublicService/GetUserInfo`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ accessToken }) })
  if (!response.ok) throw new Error(`Falha no GetUserInfo: ${response.status}`)
  return response.json()
}
async function userByJwt(jwtToken) {
  const response = await fetch(`${process.env.MANUS_OAUTH_API_URL}/webdev.v1.WebDevAuthPublicService/GetUserInfoWithJwt`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ jwtToken, projectId: process.env.MANUS_PROJECT_ID }) })
  if (!response.ok) throw new Error(`Falha no GetUserInfoWithJwt: ${response.status}`)
  return response.json()
}
async function createSession(user) {
  return new SignJWT({ openId: user.openId, appId: process.env.MANUS_PROJECT_ID, name: user.name || '' }).setProtectedHeader({ alg: 'HS256', typ: 'JWT' }).setIssuedAt().setExpirationTime('1y').sign(secretKey())
}
async function verifyToken(token) {
  if (!token) return null
  try {
    const { payload } = await jwtVerify(token, secretKey(), { algorithms: ['HS256'] })
    if (payload.appId !== process.env.MANUS_PROJECT_ID || typeof payload.openId !== 'string') return null
    return { openId: payload.openId, name: typeof payload.name === 'string' ? payload.name : '' }
  } catch { return null }
}

export async function callback(req, res) {
  const { code, state } = req.query
  if (typeof code !== 'string' || typeof state !== 'string') return res.status(400).json({ error: 'code e state são obrigatórios' })
  const stateData = decodeState(state)
  const cookies = parse(req.headers.cookie || '')
  const expected = cookies[STATE_COOKIE]
  const expectedRedirect = `${origin(req)}/api/oauth/callback`
  if (!stateData.nonce || stateData.nonce !== expected || stateData.redirectUri !== expectedRedirect) return res.status(403).json({ error: 'estado OAuth inválido' })
  res.setHeader('Set-Cookie', serialize(STATE_COOKIE, '', { ...cookieOptions(0), maxAge: 0 }))
  try {
    const token = await exchangeCode(code, stateData.redirectUri)
    const info = await userByToken(token.accessToken)
    const user = await db.upsertUser({ openId: info.openId, name: info.name, email: info.email, role: process.env.OWNER_OPEN_ID && info.openId === process.env.OWNER_OPEN_ID ? 'admin' : undefined })
    const session = await createSession(user)
    res.append('Set-Cookie', serialize(COOKIE_NAME, session, cookieOptions(ONE_YEAR_MS)))
    return res.redirect(302, '/admin/')
  } catch (error) {
    console.error('[OAuth]', error)
    return res.status(500).json({ error: 'Não foi possível concluir o login' })
  }
}

export async function authenticate(req, res, next) {
  try {
    const cookies = parse(req.headers.cookie || '')
    let token = cookies[COOKIE_NAME]
    if (!token && typeof req.headers.authorization === 'string' && req.headers.authorization.startsWith('Bearer ')) token = req.headers.authorization.slice(7)
    let identity = await verifyToken(token)
    if (!identity && token) {
      try {
        const info = await userByJwt(token)
        if (info?.openId) identity = { openId: info.openId, name: info.name || '' }
      } catch { /* token inválido ou ambiente sem OAuth */ }
    }
    if (!identity) return res.status(401).json({ error: 'Faça login para continuar' })
    req.user = await db.upsertUser({ openId: identity.openId, name: identity.name })
    return next()
  } catch (error) {
    console.error('[Auth]', error)
    return res.status(500).json({ error: 'Falha ao validar sessão' })
  }
}
export function requireAdmin(req, res, next) { if (!req.user) return res.status(401).json({ error: 'Faça login para continuar' }); if (req.user.role !== 'admin') return res.status(403).json({ error: 'Acesso restrito à administração' }); return next() }
export function me(req, res) { const cookies = parse(req.headers.cookie || ''); if (!cookies[COOKIE_NAME]) return res.status(401).json({ authenticated: false }); return authenticate(req, res, () => res.json({ authenticated: true, user: req.user })) }
export function logout(_req, res) { res.setHeader('Set-Cookie', serialize(COOKIE_NAME, '', { ...cookieOptions(0), maxAge: 0 })); return res.status(204).end() }
