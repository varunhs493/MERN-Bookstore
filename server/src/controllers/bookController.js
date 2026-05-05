import Book from '../models/Book.js'

export const getBooks = async (req, res) => {
  try {
    const { search = '', genre = '', sort = 'latest', page = 1, limit = 12 } = req.query

    const query = {}
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
      ]
    }
    if (genre) {
      query.genre = genre
    }

    let sortQuery = { createdAt: -1 }
    if (sort === 'priceAsc') {
      sortQuery = { price: 1 }
    }
    if (sort === 'priceDesc') {
      sortQuery = { price: -1 }
    }

    const safeLimit = Math.min(Number(limit) || 12, 30)
    const safePage = Math.max(Number(page) || 1, 1)
    const skip = (safePage - 1) * safeLimit

    const [books, total] = await Promise.all([
      Book.find(query).sort(sortQuery).skip(skip).limit(safeLimit),
      Book.countDocuments(query),
    ])

    return res.status(200).json({
      success: true,
      count: books.length,
      total,
      page: safePage,
      pages: Math.ceil(total / safeLimit),
      data: books,
    })
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message })
  }
}

export const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id)
    if (!book) {
      return res.status(404).json({ success: false, message: 'Book not found.' })
    }

    return res.status(200).json({ success: true, data: book })
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message })
  }
}

export const createBook = async (req, res) => {
  try {
    const { title, author, genre, description, image, price, stock } = req.body

    if (!title || !author || !genre || !price) {
      return res.status(400).json({ success: false, message: 'All fields are required.' })
    }

    const book = await Book.create({ title, author, genre, description, image, price, stock })
    return res.status(201).json({ success: true, data: book })
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message })
  }
}

export const updateBook = async (req, res) => {
  try {
    const updatedBook = await Book.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })

    if (!updatedBook) {
      return res.status(404).json({ success: false, message: 'Book not found.' })
    }

    return res.status(200).json({ success: true, data: updatedBook })
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message })
  }
}

export const deleteBook = async (req, res) => {
  try {
    const { id } = req.params
    const deletedBook = await Book.findByIdAndDelete(id)

    if (!deletedBook) {
      return res.status(404).json({ success: false, message: 'Book not found.' })
    }

    return res.status(200).json({ success: true, message: 'Book removed.' })
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message })
  }
}
