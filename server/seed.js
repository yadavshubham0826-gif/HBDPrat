import dotenv from 'dotenv'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import User from './models/User.js'

dotenv.config()

const email = (process.env.SEED_EMAIL || 'birthday@example.com').toLowerCase()
const password = process.env.SEED_PASSWORD || 'open-sesame'
const displayName = process.env.SEED_DISPLAY_NAME || 'Friend'

async function seed() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing. Copy .env.example to .env first.')
  }

  await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
  const hashed = await bcrypt.hash(password, 12)

  await User.findOneAndUpdate(
    { email },
    { email, password: hashed, displayName },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  )

  console.log('Guest list updated.')
  console.log(`  email: ${email}`)
  await mongoose.disconnect()
}

seed().catch(async (error) => {
  console.error(error.message)
  await mongoose.disconnect().catch(() => {})
  process.exit(1)
})
