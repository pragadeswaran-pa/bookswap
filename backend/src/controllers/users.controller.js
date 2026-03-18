const path = require('path');
const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/ApiError');
const { User } = require('../models/User');
const { Book } = require('../models/Book');

const getMyProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

const updateMyProfile = asyncHandler(async (req, res) => {
  const { name, city, pincode, lat, lng } = req.body;

  const user = await User.findById(req.user._id).select('-passwordHash');
  if (!user) throw new ApiError(404, 'User not found');

  if (name) user.name = name;
  if (city !== undefined) user.city = city;
  if (pincode !== undefined) user.pincode = pincode;

  let locationChanged = false;
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    user.location = { type: 'Point', coordinates: [lng, lat] };
    locationChanged = true;
  }

  await user.save();

  if (locationChanged) {
    await Book.updateMany(
      { owner: user._id },
      { $set: { ownerLocation: { type: 'Point', coordinates: [lng, lat] } } },
    );
  }

  res.json({ success: true, data: user });
});

const uploadProfileImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Missing file');
  const relative = path.posix.join('/uploads', 'profiles', req.file.filename);

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { profileImage: relative },
    { new: true },
  ).select('-passwordHash');

  res.json({ success: true, data: user });
});

const toggleFavorite = asyncHandler(async (req, res) => {
  const { bookId } = req.params;
  const book = await Book.findById(bookId).select('_id');
  if (!book) throw new ApiError(404, 'Book not found');

  const user = await User.findById(req.user._id).select('favorites');
  const exists = user.favorites.some((id) => String(id) === String(bookId));

  if (exists) {
    user.favorites = user.favorites.filter((id) => String(id) !== String(bookId));
  } else {
    user.favorites.push(bookId);
  }
  await user.save();

  res.json({ success: true, data: { favorited: !exists } });
});

const listFavorites = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'favorites',
    populate: { path: 'owner', select: 'name city pincode profileImage' },
  });
  res.json({ success: true, data: user.favorites || [] });
});

const nearbyUsers = asyncHandler(async (req, res) => {
  const { lat, lng, radiusKm, page, limit } = req.query;
  const skip = (page - 1) * limit;

  const users = await User.find({
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [lng, lat] },
        $maxDistance: radiusKm * 1000,
      },
    },
  })
    .select('name city pincode profileImage location')
    .skip(skip)
    .limit(limit);

  res.json({ success: true, data: users, meta: { page, limit } });
});

module.exports = {
  getMyProfile,
  updateMyProfile,
  uploadProfileImage,
  toggleFavorite,
  listFavorites,
  nearbyUsers,
};

