import { Router } from 'express'
import {
	createBook,
	deleteBook,
	getBookById,
	getBooks,
	updateBook,
} from '../controllers/bookController.js'
import { adminOnly, protect } from '../middleware/authMiddleware.js'

const router = Router()

router.get('/', getBooks)
router.get('/:id', getBookById)
router.post('/', protect, adminOnly, createBook)
router.put('/:id', protect, adminOnly, updateBook)
router.delete('/:id', protect, adminOnly, deleteBook)

export default router
