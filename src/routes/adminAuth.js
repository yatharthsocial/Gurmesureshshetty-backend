import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { prisma } from '../lib/prisma.js'
import { loginLimiter } from '../middleware/rateLimiters.js'

export const adminAuthRouter = Router()

// Used when no admin matches, so bcrypt.compare still runs and takes roughly
// the same time as a real mismatch — otherwise a missing email short-circuits
// instantly while a wrong password takes a full hash comparison, letting an
// attacker tell the two apart by response time and enumerate valid emails.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('timing-attack-decoy', 10)

adminAuthRouter.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const { email, password } = req.body || {}

    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ error: 'Email and password are required' })
    }

    const admin = await prisma.admin.findUnique({
      where: { email: email.trim().toLowerCase() },
    })

    const genericError = () => res.status(401).json({ error: 'Invalid email or password' })

    const passwordMatches = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_PASSWORD_HASH)
    if (!admin || !passwordMatches) return genericError()

    const token = jwt.sign({ sub: admin.id, email: admin.email }, process.env.JWT_SECRET, {
      expiresIn: '24h',
    })

    res.json({ token })
  } catch (err) {
    next(err)
  }
})
