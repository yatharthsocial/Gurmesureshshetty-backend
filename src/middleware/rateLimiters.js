import rateLimit from 'express-rate-limit'

// Admin login: guards against password brute-forcing. Counts only failed
// requests so a legitimate admin re-typing a slow connection doesn't get
// locked out by their own successful logins.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { error: 'Too many login attempts. Please try again later.' },
})

// Public grievance submission: throttles spam/abuse of the unauthenticated
// citizen-facing endpoint (each request can trigger a Cloudinary upload).
export const grievanceLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many submissions from this device. Please try again later.' },
})
