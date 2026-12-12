import { randomBytes, randomUUID, timingSafeEqual } from 'node:crypto'
import { Buffer } from 'node:buffer'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'
import { fileURLToPath } from 'node:url'
import cookieSession from 'cookie-session'
import dotenv from 'dotenv'
import express from 'express'
import { rateLimit } from 'express-rate-limit'

dotenv.config({ path: '.env.local' })

const app = express()
const port = Number(process.env.API_PORT || 3001)
const host = process.env.API_HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1')
const serverDirectory = path.dirname(fileURLToPath(import.meta.url))
const dataDirectory = path.join(serverDirectory, 'data')
const dataFile = path.join(dataDirectory, 'business-records.json')
const publicDirectory = path.resolve(serverDirectory, '../dist')
const allowedPlaces = [
  'Wayanad', 'Munnar', 'Kakkadampoyil', 'Alappuzha (Alleppey)', 'Kochi',
  'Thekkady', 'Kumarakom', 'Varkala', 'Kovalam', 'Athirappilly', 'Bekal', 'Vagamon',
]

const configuredEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase()
const configuredPassword = process.env.ADMIN_PASSWORD
const sessionSecret = process.env.ADMIN_SESSION_SECRET || randomBytes(48).toString('hex')

if (process.env.NODE_ENV === 'production' && !process.env.ADMIN_SESSION_SECRET) {
  throw new Error('ADMIN_SESSION_SECRET must be configured in production.')
}

app.set('trust proxy', 1)
app.use(express.json({ limit: '20kb' }))
app.use(cookieSession({
  name: 'stayza_admin',
  keys: [sessionSecret],
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 8 * 60 * 60 * 1000,
}))

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
})

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(left || '')
  const rightBuffer = Buffer.from(right || '')
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer)
}

function requireAdmin(request, response, next) {
  if (!request.session?.adminEmail) {
    return response.status(401).json({ error: 'Admin login required.' })
  }
  return next()
}

async function loadRecords() {
  try {
    const contents = await readFile(dataFile, 'utf8')
    const records = JSON.parse(contents)
    return Array.isArray(records) ? records : []
  } catch (error) {
    if (error.code === 'ENOENT') return []
    throw error
  }
}

async function saveRecords(records) {
  await mkdir(dataDirectory, { recursive: true })
  const temporaryFile = `${dataFile}.tmp`
  await writeFile(temporaryFile, JSON.stringify(records, null, 2), 'utf8')
  await rename(temporaryFile, dataFile)
}

app.get('/api/admin/session', (request, response) => {
  response.json({ authenticated: Boolean(request.session?.adminEmail) })
})

app.post('/api/admin/login', loginLimiter, (request, response) => {
  if (!configuredEmail || !configuredPassword) {
    return response.status(503).json({ error: 'Admin credentials are not configured on the server.' })
  }

  const email = String(request.body?.email || '').trim().toLowerCase()
  const password = String(request.body?.password || '')
  if (!safeEqual(email, configuredEmail) || !safeEqual(password, configuredPassword)) {
    return response.status(401).json({ error: 'Email or password is incorrect.' })
  }

  request.session = { adminEmail: configuredEmail }
  return response.json({ authenticated: true })
})

app.post('/api/admin/logout', requireAdmin, (request, response) => {
  request.session = null
  response.clearCookie('stayza_admin')
  response.status(204).end()
})

app.get('/api/admin/records', requireAdmin, async (request, response, next) => {
  try {
    response.json(await loadRecords())
  } catch (error) {
    next(error)
  }
})

app.post('/api/admin/records', requireAdmin, async (request, response, next) => {
  try {
    const place = String(request.body?.place || '')
    const roomCount = Number(request.body?.roomCount)
    const price = Number(request.body?.price)
    const month = String(request.body?.month || '')

    if (!allowedPlaces.includes(place)) {
      return response.status(400).json({ error: 'Choose a valid Kerala destination.' })
    }
    if (!Number.isInteger(roomCount) || roomCount < 1 || roomCount > 10000) {
      return response.status(400).json({ error: 'Room count must be a whole number above zero.' })
    }
    if (!Number.isFinite(price) || price < 0 || price > 1000000000) {
      return response.status(400).json({ error: 'Enter a valid non-negative price.' })
    }
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) {
      return response.status(400).json({ error: 'Choose a valid month and year.' })
    }

    const records = await loadRecords()
    const record = { id: randomUUID(), place, roomCount, price, month, createdAt: new Date().toISOString() }
    records.push(record)
    await saveRecords(records)
    return response.status(201).json(record)
  } catch (error) {
    return next(error)
  }
})

app.delete('/api/admin/records/:id', requireAdmin, async (request, response, next) => {
  try {
    const records = await loadRecords()
    const remaining = records.filter((record) => record.id !== request.params.id)
    if (remaining.length === records.length) {
      return response.status(404).json({ error: 'Record not found.' })
    }
    await saveRecords(remaining)
    return response.status(204).end()
  } catch (error) {
    return next(error)
  }
})

app.use(express.static(publicDirectory))
app.use((request, response, next) => {
  if (request.method === 'GET' && request.accepts('html') && !request.path.startsWith('/api/')) {
    return response.sendFile(path.join(publicDirectory, 'index.html'), (error) => {
      if (error) next(error)
    })
  }
  return next()
})

app.use((error, request, response, next) => {
  console.error(error)
  if (response.headersSent) return next(error)
  return response.status(500).json({ error: 'The server could not complete that request.' })
})

app.listen(port, host, () => {
  console.log(`Stayza admin API listening on ${host}:${port}`)
})