const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/ApiError');
const { Notification } = require('../models/Notification');

const listNotifications = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Math.min(Number(req.query.limit || 30), 50);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments({ user: req.user._id }),
  ]);

  res.json({ success: true, data: items, meta: { page, limit, total } });
});

const markNotificationRead = asyncHandler(async (req, res) => {
  const n = await Notification.findById(req.params.notificationId);
  if (!n) throw new ApiError(404, 'Notification not found');
  if (String(n.user) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');
  if (!n.readAt) {
    n.readAt = new Date();
    await n.save();
  }
  res.json({ success: true, data: n });
});

module.exports = { listNotifications, markNotificationRead };

