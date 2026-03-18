const express = require('express');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createDiskUpload } = require('../middleware/upload');
const { updateProfileBody, nearbyQuery } = require('../validators/users.validators');
const {
  getMyProfile,
  updateMyProfile,
  uploadProfileImage,
  toggleFavorite,
  listFavorites,
  nearbyUsers,
} = require('../controllers/users.controller');

const router = express.Router();
const upload = createDiskUpload({ subdir: 'profiles' });

router.get('/me', requireAuth, getMyProfile);
router.patch('/me', requireAuth, validate({ body: updateProfileBody }), updateMyProfile);
router.post('/me/profile-image', requireAuth, upload.single('image'), uploadProfileImage);

router.get('/me/favorites', requireAuth, listFavorites);
router.post(
  '/me/favorites/:bookId',
  requireAuth,
  validate({ params: z.object({ bookId: z.string().min(24) }) }),
  toggleFavorite,
);

router.get('/nearby', requireAuth, validate({ query: nearbyQuery }), nearbyUsers);

module.exports = { usersRouter: router };

