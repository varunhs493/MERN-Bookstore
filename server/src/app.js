import express from 'express'
import cors from 'cors'
import bookRoutes from './routes/bookRoutes.js'
import authRoutes from './routes/authRoutes.js'

const app = express()

app.use(
  cors({
    origin: ['http://localhost:5173'],
  })
)
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'Server is healthy.' })
})

app.use('/api/auth', authRoutes)
app.use('/api/books', bookRoutes)

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' })
})

export default app
