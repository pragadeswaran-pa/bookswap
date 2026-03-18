const { asyncHandler } = require('../utils/asyncHandler');
const { ApiError } = require('../utils/ApiError');
const { Trade } = require('../models/Trade');
const { Book } = require('../models/Book');
const { TRADE_STATUS } = require('../constants/trade');
const { Notification } = require('../models/Notification');
const { emitToUser } = require('../sockets');

function pushLog(trade, { from, to, by, note }) {
  trade.logs.push({ from, to, by, note });
}

const createTrade = asyncHandler(async (req, res) => {
    const { requestedBookId, offeredBookId, note } = req.body;

    const requestedBook = await Book.findById(requestedBookId).select('owner isAvailable');
    if (!requestedBook) throw new ApiError(404, 'Requested book not found');
    if (!requestedBook.isAvailable) throw new ApiError(400, 'Requested book is not available');
    if (String(requestedBook.owner) === String(req.user._id))
      throw new ApiError(400, 'You cannot request your own book');

    let offeredBook;
    if (offeredBookId) {
      offeredBook = await Book.findById(offeredBookId).select('owner isAvailable');
      if (!offeredBook) throw new ApiError(404, 'Offered book not found');
      if (String(offeredBook.owner) !== String(req.user._id))
        throw new ApiError(400, 'Offered book must belong to you');
      if (!offeredBook.isAvailable) throw new ApiError(400, 'Offered book is not available');
    }

    const existing = await Trade.findOne({
      requester: req.user._id,
      requestedBook: requestedBookId,
      status: { $in: [TRADE_STATUS.PENDING, TRADE_STATUS.ACCEPTED, TRADE_STATUS.CONFIRMED] },
    }).select('_id status');
    if (existing) throw new ApiError(409, `Duplicate trade request (${existing.status})`);

    const trade = await Trade.create({
      requester: req.user._id,
      owner: requestedBook.owner,
      requestedBook: requestedBookId,
      offeredBook: offeredBookId,
      status: TRADE_STATUS.PENDING,
      logs: [{ from: '—', to: TRADE_STATUS.PENDING, by: req.user._id, note }],
    });

    const notif = await Notification.create({
      user: requestedBook.owner,
      type: 'TRADE',
      title: 'New trade request',
      body: 'You received a trade request',
      meta: { tradeId: String(trade._id) },
    });
    emitToUser(requestedBook.owner, 'notification:new', notif);

    res.status(201).json({ success: true, data: trade });
  });

const listMyTrades = asyncHandler(async (req, res) => {
  const { status, page, limit } = req.query;
  const skip = (page - 1) * limit;

  const filter = {
    $or: [{ requester: req.user._id }, { owner: req.user._id }],
    ...(status ? { status } : {}),
  };

  const [items, total] = await Promise.all([
    Trade.find(filter)
      .populate('requester', 'name city pincode profileImage')
      .populate('owner', 'name city pincode profileImage')
      .populate('requestedBook')
      .populate('offeredBook')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Trade.countDocuments(filter),
  ]);

  res.json({ success: true, data: items, meta: { page, limit, total } });
});

const getTrade = asyncHandler(async (req, res) => {
  const trade = await Trade.findById(req.params.tradeId)
    .populate('requester', 'name city pincode profileImage')
    .populate('owner', 'name city pincode profileImage')
    .populate('requestedBook')
    .populate('offeredBook');
  if (!trade) throw new ApiError(404, 'Trade not found');

  const isParty =
    String(trade.requester._id || trade.requester) === String(req.user._id) ||
    String(trade.owner._id || trade.owner) === String(req.user._id);
  if (!isParty) throw new ApiError(403, 'Not allowed');

  res.json({ success: true, data: trade });
});

const acceptTrade = asyncHandler(async (req, res) => {
    const trade = await Trade.findById(req.params.tradeId);
    if (!trade) throw new ApiError(404, 'Trade not found');
    if (String(trade.owner) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');
    if (trade.status !== TRADE_STATUS.PENDING)
      throw new ApiError(400, `Trade cannot be accepted from status: ${trade.status}`);

    trade.status = TRADE_STATUS.ACCEPTED;
    trade.ownerDecisionAt = new Date();
    pushLog(trade, { from: TRADE_STATUS.PENDING, to: TRADE_STATUS.ACCEPTED, by: req.user._id });
    await trade.save();

    const notif = await Notification.create({
      user: trade.requester,
      type: 'TRADE',
      title: 'Trade accepted',
      body: 'Your trade request was accepted. Please confirm to complete.',
      meta: { tradeId: String(trade._id) },
    });
    emitToUser(trade.requester, 'notification:new', notif);

    res.json({ success: true, data: trade });
  });

const rejectTrade = asyncHandler(async (req, res) => {
    const trade = await Trade.findById(req.params.tradeId);
    if (!trade) throw new ApiError(404, 'Trade not found');
    if (String(trade.owner) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');
    if (trade.status !== TRADE_STATUS.PENDING)
      throw new ApiError(400, `Trade cannot be rejected from status: ${trade.status}`);

    trade.status = TRADE_STATUS.REJECTED;
    trade.ownerDecisionAt = new Date();
    pushLog(trade, { from: TRADE_STATUS.PENDING, to: TRADE_STATUS.REJECTED, by: req.user._id });
    await trade.save();

    const notif = await Notification.create({
      user: trade.requester,
      type: 'TRADE',
      title: 'Trade rejected',
      body: 'Your trade request was rejected.',
      meta: { tradeId: String(trade._id) },
    });
    emitToUser(trade.requester, 'notification:new', notif);

    res.json({ success: true, data: trade });
  });

const confirmTrade = asyncHandler(async (req, res) => {
  const trade = await Trade.findById(req.params.tradeId);
  if (!trade) throw new ApiError(404, 'Trade not found');
  if (String(trade.requester) !== String(req.user._id)) throw new ApiError(403, 'Not allowed');
  if (trade.status !== TRADE_STATUS.ACCEPTED)
    throw new ApiError(400, `Trade cannot be confirmed from status: ${trade.status}`);

  const requestedBook = await Book.findById(trade.requestedBook).select('isAvailable');
  if (!requestedBook?.isAvailable) throw new ApiError(400, 'Requested book is no longer available');

  if (trade.offeredBook) {
    const offeredBook = await Book.findById(trade.offeredBook).select('isAvailable');
    if (!offeredBook?.isAvailable) throw new ApiError(400, 'Offered book is no longer available');
  }

  trade.status = TRADE_STATUS.CONFIRMED;
  trade.requesterDecisionAt = new Date();
  pushLog(trade, {
    from: TRADE_STATUS.ACCEPTED,
    to: TRADE_STATUS.CONFIRMED,
    by: req.user._id,
  });

  trade.status = TRADE_STATUS.COMPLETED;
  trade.completedAt = new Date();
  pushLog(trade, {
    from: TRADE_STATUS.CONFIRMED,
    to: TRADE_STATUS.COMPLETED,
    by: req.user._id,
  });
  await trade.save();

  await Book.updateOne({ _id: trade.requestedBook }, { $set: { isAvailable: false } });
  if (trade.offeredBook) {
    await Book.updateOne({ _id: trade.offeredBook }, { $set: { isAvailable: false } });
  }

  const notif = await Notification.create({
    user: trade.owner,
    type: 'TRADE',
    title: 'Trade completed',
    body: 'Trade has been confirmed and marked completed.',
    meta: { tradeId: String(trade._id) },
  });
  emitToUser(trade.owner, 'notification:new', notif);

  res.json({ success: true, data: trade });
  });

module.exports = { createTrade, listMyTrades, getTrade, acceptTrade, rejectTrade, confirmTrade };

