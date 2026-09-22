import 'dotenv/config'
import { app } from './app.js'

// Fail fast: the server genuinely cannot function without these.
const REQUIRED_ENV_VARS = ['DATABASE_URL', 'JWT_SECRET']
const missingRequired = REQUIRED_ENV_VARS.filter((key) => !process.env[key])
if (missingRequired.length > 0) {
  console.error(
    `Missing required environment variable(s): ${missingRequired.join(', ')}. ` +
      'See backend/.env.example.',
  )
  process.exit(1)
}

// Image uploads will fail at request time without these, but the rest of
// the API still works — warn instead of blocking startup.
const CLOUDINARY_ENV_VARS = [
  'CLOUDINARY_CLOUD_NAME',
  'CLOUDINARY_API_KEY',
  'CLOUDINARY_API_SECRET',
]
const missingCloudinary = CLOUDINARY_ENV_VARS.filter((key) => !process.env[key])
if (missingCloudinary.length > 0) {
  console.warn(
    `Missing Cloudinary environment variable(s): ${missingCloudinary.join(', ')}. ` +
      'Grievance photo uploads will fail until these are set.',
  )
}

const port = process.env.PORT || 4000

app.listen(port, () => {
  console.log(`API listening on port ${port}`)
})
