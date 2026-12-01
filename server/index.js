import cors from 'cors'
import dotenv from 'dotenv'
import express from 'express'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from './models/User.js'

const mongoOptions = { serverSelectionTimeoutMS: 5000 }

dotenv.config()

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(cors({ origin: true }))
app.use(express.json())

function signToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, displayName: user.displayName },
    process.env.JWT_SECRET,
    { expiresIn: '7d' },
  )
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null

  if (!token) {
    return res.status(401).json({ message: 'Please sign in first.' })
  }

  try {
    req.guest = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    return res.status(401).json({ message: 'Your session has expired. Sign in again.' })
  }
}

function requireDatabase(_req, res, next) {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'The guest list is unavailable. Try again in a moment.' })
  }

  next()
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
  })
})

app.post('/api/login', requireDatabase, async (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase()
  const password = String(req.body?.password || '')

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' })
  }

  try {
    const user = await User.findOne({
      email: { $regex: new RegExp(`^${email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
    })

    if (!user) {
      return res.status(401).json({ message: 'That email is not on the guest list.' })
    }

    const matches = await bcrypt.compare(password, user.password)
    if (!matches) {
      return res.status(401).json({ message: 'That secret word does not match.' })
    }

    res.json({
      token: signToken(user),
      email: user.email,
      displayName: user.displayName || user.email,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ message: 'Could not reach the guest list. Try again in a moment.' })
  }
})

app.get('/api/me', requireAuth, requireDatabase, async (req, res) => {
  try {
    const user = await User.findById(req.guest.id).lean()
    if (!user) {
      return res.status(401).json({ message: 'Please sign in first.' })
    }

    res.json({
      email: user.email,
      displayName: user.displayName || user.email,
    })
  } catch (error) {
    console.error('Could not verify guest session:', error.message)
    res.status(503).json({ message: 'The guest list is unavailable. Try again in a moment.' })
  }
})

async function connectDatabase() {
  const uri = process.env.MONGODB_URI
  if (!uri) {
    throw new Error('MONGODB_URI must be set in .env')
  }

  await mongoose.connect(uri, mongoOptions)
  console.log('Connected to MongoDB')
}

async function ensureGuest() {
  const email = (process.env.SEED_EMAIL || 'birthday@example.com').toLowerCase()
  const password = process.env.SEED_PASSWORD || 'open-sesame'
  const displayName = process.env.SEED_DISPLAY_NAME || 'Friend'
  const existing = await User.findOne({ email })
  if (existing) return

  await User.create({
    email,
    password: await bcrypt.hash(password, 12),
    displayName,
  })
  console.log(`Created guest login for ${email}`)
}

async function start() {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET must be set in .env')
  }

  await connectDatabase()
  await ensureGuest()

  app.listen(port, () => {
    console.log(`Birthday API listening on http://localhost:${port}`)
  })
}

start().catch((error) => {
  console.error(error)
  process.exit(1)
})
