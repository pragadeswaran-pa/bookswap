const path = require('path');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/ApiError');
const { Book } = require('../models/Book');
const { User } = require('../models/User');

const createBook = asyncHandler(async (req, res) => {
  const owner = await User.findById(req.user._id).select('location');
  const coords = owner?.location?.coordinates;

  const book = await Book.create({
    ...req.body,
    owner: req.user._id,
    ownerLocation: coords ? { type: 'Point', coordinates: coords } : { type: 'Point' },
  });

  res.status(201).json({ success: true, data: book });
});

const getBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.bookId).populate('owner', 'name city pincode profileImage');
  if (!book) throw new ApiError(404, 'Book not found');
  res.json({ success: true, data: book });
});

const listBooks = asyncHandler(async (req, res) => {
  const {
    q,
    title,
    author,
    genre,
    condition,
    isAvailable,
    ownerId,
    city,
    pincode,
    lat,
    lng,
    radiusKm,
    page,
    limit,
  } = req.query;

  const filter = {};
  if (condition) filter.condition = condition;
  if (typeof isAvailable === 'boolean') filter.isAvailable = isAvailable;
  if (ownerId) filter.owner = ownerId;

  if (q) filter.$text = { $search: q };
  if (title) filter.title = new RegExp(title, 'i');
  if (author) filter.author = new RegExp(author, 'i');
  if (genre) filter.genre = new RegExp(genre, 'i');

  // Location filter via ownerLocation
  const hasGeo = Number.isFinite(lat) && Number.isFinite(lng) && Number.isFinite(radiusKm);
  if (hasGeo) {
    filter.ownerLocation = {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusKm * 1000,
      },
    };
  }

  // City/pincode are stored on User; approximate by joining in-memory for now if provided.
  // For scale, denormalize city/pincode to Book as well.
  let query = Book.find(filter).populate('owner', 'name city pincode profileImage');
  if (q) query = query.sort({ score: { $meta: 'textScore' } });
  else query = query.sort({ createdAt: -1 });

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    query.skip(skip).limit(limit),
    Book.countDocuments(filter),
  ]);

  const data =
    city || pincode
      ? items.filter((b) => {
          const o = b.owner;
          if (!o) return false;
          if (city && String(o.city || '').toLowerCase() !== String(city).toLowerCase()) return false;
          if (pincode && String(o.pincode || '') !== String(pincode)) return false;
          return true;
        })
      : items;

  res.json({
    success: true,
    data,
    meta: { page, limit, total },
  });
});

const updateBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.bookId);
  if (!book) throw new ApiError(404, 'Book not found');
  if (String(book.owner) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');

  Object.assign(book, req.body);
  await book.save();

  res.json({ success: true, data: book });
});

const deleteBook = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.bookId);
  if (!book) throw new ApiError(404, 'Book not found');
  if (String(book.owner) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');

  await book.deleteOne();
  res.json({ success: true });
});

const uploadBookImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Missing file');
  const book = await Book.findById(req.params.bookId);
  if (!book) throw new ApiError(404, 'Book not found');
  if (String(book.owner) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');

  book.imageUrl = path.posix.join('/uploads', 'books', req.file.filename);
  await book.save();

  res.json({ success: true, data: book });
});

module.exports = {
  createBook,
  getBook,
  listBooks,
  updateBook,
  deleteBook,
  uploadBookImage,
};

