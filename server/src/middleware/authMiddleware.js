import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const getTokenFromHeader = (req) => {
  const authHeader = req.headers.authorization || ''
  if (!authHeader.startsWith('Bearer ')) {
    return null
  }
  return authHeader.split(' ')[1]
}

export const protect = async (req, res, next) => {
  try {
    const token = getTokenFromHeader(req)
    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized. Missing token.' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'bookstore-dev-secret')
    const user = await User.findById(decoded.id).select('-password')

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid token user.' })
    }

    req.user = user
    next()
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token verification failed.' })
  }
}

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access only.' })
  }

  next()
}
