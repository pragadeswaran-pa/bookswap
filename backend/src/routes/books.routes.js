const express = require('express');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createDiskUpload } = require('../middleware/upload');
const { createBookBody, updateBookBody, listBooksQuery } = require('../validators/books.validators');
const {
  createBook,
  getBook,
  listBooks,
  updateBook,
  deleteBook,
  uploadBookImage,
} = require('../controllers/books.controller');

const router = express.Router();
const upload = createDiskUpload({ subdir: 'books' });

router.get('/', validate({ query: listBooksQuery }), listBooks);
router.get('/:bookId', validate({ params: z.object({ bookId: z.string().min(24) }) }), getBook);

router.post('/', requireAuth, validate({ body: createBookBody }), createBook);
router.patch(
  '/:bookId',
  requireAuth,
  validate({ params: z.object({ bookId: z.string().min(24) }), body: updateBookBody }),
  updateBook,
);
router.delete(
  '/:bookId',
  requireAuth,
  validate({ params: z.object({ bookId: z.string().min(24) }) }),
  deleteBook,
);

router.post(
  '/:bookId/image',
  requireAuth,
  validate({ params: z.object({ bookId: z.string().min(24) }) }),
  upload.single('image'),
  uploadBookImage,
);

module.exports = { booksRouter: router };

