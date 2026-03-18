const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/ApiError');
const { Message } = require('../models/Message');
const { Trade } = require('../models/Trade');

async function ensureTradeParty(tradeId, userId) {
  const trade = await Trade.findById(tradeId).select('_id requester owner');
  if (!trade) throw new ApiError(404, 'Trade not found');
  const isParty = String(trade.requester) === String(userId) || String(trade.owner) === String(userId);
  if (!isParty) throw new ApiError(403, 'Not allowed');
  return trade;
}

const listMessages = asyncHandler(async (req, res) => {
  const { tradeId, page, limit } = req.query;
  await ensureTradeParty(tradeId, req.user._id);

  const skip = (page - 1) * limit;
  const [items, total] = await Promise.all([
    Message.find({ trade: tradeId })
      .populate('from', 'name profileImage')
      .populate('to', 'name profileImage')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Message.countDocuments({ trade: tradeId }),
  ]);

  res.json({ success: true, data: items, meta: { page, limit, total } });
});

const markRead = asyncHandler(async (req, res) => {
  const message = await Message.findById(req.params.messageId).select('_id trade to readAt');
  if (!message) throw new ApiError(404, 'Message not found');

  await ensureTradeParty(message.trade, req.user._id);
  if (String(message.to) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');

  if (!message.readAt) {
    message.readAt = new Date();
    await message.save();
  }

  res.json({ success: true, data: message });
});

module.exports = { listMessages, markRead };

