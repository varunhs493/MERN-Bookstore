import dotenv from 'dotenv'
import path from 'path'
import { fileURLToPath } from 'url'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import connectDB from '../config/db.js'
import Book from '../models/Book.js'
import User from '../models/User.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

dotenv.config({ path: path.resolve(__dirname, '../../../.env') })
dotenv.config()

const MONGODB_URL = process.env.MONGODB_URL || process.env.mongoDBURL

const sampleBooks = [
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    genre: 'Self-help',
    description: 'A practical guide to building good habits and breaking bad ones.',
    image: 'https://images.unsplash.com/photo-1524578271613-d550eacf6090?auto=format&fit=crop&w=900&q=80',
    price: 14.99,
    stock: 18,
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'Andy Hunt',
    genre: 'Technology',
    description: 'Modern software engineering principles from real-world practice.',
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=900&q=80',
    price: 29.99,
    stock: 9,
  },
  {
    title: 'To Kill a Mockingbird',
    author: 'Harper Lee',
    genre: 'Classic',
    description: 'A timeless story about justice, empathy, and moral courage.',
    image: 'https://images.unsplash.com/photo-1513001900722-370f803f498d?auto=format&fit=crop&w=900&q=80',
    price: 12.5,
    stock: 14,
  },
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    genre: 'Fiction',
    description: 'A philosophical journey of finding purpose and destiny.',
    image: 'https://images.unsplash.com/photo-1491841651911-c44c30c34548?auto=format&fit=crop&w=900&q=80',
    price: 10.75,
    stock: 22,
  },
]

const seed = async () => {
  if (!MONGODB_URL) {
    console.error('MongoDB URL missing. Add MONGODB_URL or mongoDBURL in .env')
    process.exit(1)
  }

  await connectDB(MONGODB_URL)
  await Book.deleteMany({})
  await User.deleteMany({})
  await Book.insertMany(sampleBooks)
  const adminPassword = await bcrypt.hash('Admin@123', 10)
  const customerPassword = await bcrypt.hash('Customer@123', 10)

  await User.insertMany([
    {
      name: 'Bookstore Admin',
      email: 'admin@bookstore.com',
      password: adminPassword,
      role: 'admin',
    },
    {
      name: 'John Customer',
      email: 'customer@bookstore.com',
      password: customerPassword,
      role: 'customer',
    },
  ])

  console.log('Sample books inserted successfully')
  console.log('Seed users created: admin@bookstore.com / customer@bookstore.com')
  await mongoose.connection.close()
}

seed().catch((error) => {
  console.error('Seeding failed:', error.message)
  mongoose.connection.close()
  process.exit(1)
})
