import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import app from './app.js'
import connectDB from './config/db.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../../.env') })
dotenv.config()

const PORT = process.env.PORT || 3000
const MONGODB_URL = process.env.MONGODB_URL || process.env.mongoDBURL

if (!MONGODB_URL) {
  console.error('MongoDB URL missing. Add MONGODB_URL or mongoDBURL in .env')
  process.exit(1)
}

const startServer = async () => {
  await connectDB(MONGODB_URL)

  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`)
  })
}

startServer()
