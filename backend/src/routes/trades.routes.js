const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { createTradeBody, tradeIdParams, listTradesQuery } = require('../validators/trades.validators');
const {
  createTrade,
  listMyTrades,
  getTrade,
  acceptTrade,
  rejectTrade,
  confirmTrade,
} = require('../controllers/trades.controller');

const router = express.Router();

router.post('/', requireAuth, validate({ body: createTradeBody }), createTrade);
router.get('/', requireAuth, validate({ query: listTradesQuery }), listMyTrades);
router.get('/:tradeId', requireAuth, validate({ params: tradeIdParams }), getTrade);

router.post('/:tradeId/accept', requireAuth, validate({ params: tradeIdParams }), acceptTrade);
router.post('/:tradeId/reject', requireAuth, validate({ params: tradeIdParams }), rejectTrade);
router.post('/:tradeId/confirm', requireAuth, validate({ params: tradeIdParams }), confirmTrade);

module.exports = { tradesRouter: router };

