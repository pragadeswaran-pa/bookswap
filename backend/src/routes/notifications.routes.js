const express = require('express');
const { z } = require('zod');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const {
  listNotifications,
  markNotificationRead,
} = require('../controllers/notifications.controller');

const router = express.Router();

router.get(
  '/',
  requireAuth,
  validate({
    query: z.object({
      page: z.coerce.number().int().min(1).default(1).optional(),
      limit: z.coerce.number().int().min(1).max(50).default(30).optional(),
    }),
  }),
  listNotifications,
);

router.post(
  '/:notificationId/read',
  requireAuth,
  validate({ params: z.object({ notificationId: z.string().min(24) }) }),
  markNotificationRead,
);

module.exports = { notificationsRouter: router };

