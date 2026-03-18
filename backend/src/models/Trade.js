const mongoose = require('mongoose');
const { TRADE_STATUS } = require('../constants/trade');

const tradeLogSchema = new mongoose.Schema(
  {
    from: { type: String, required: true },
    to: { type: String, required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    at: { type: Date, default: Date.now },
    note: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false },
);

const tradeSchema = new mongoose.Schema(
  {
    requester: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    requestedBook: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
      index: true,
    },
    offeredBook: { type: mongoose.Schema.Types.ObjectId, ref: 'Book', index: true },

    status: {
      type: String,
      enum: Object.values(TRADE_STATUS),
      default: TRADE_STATUS.PENDING,
      index: true,
    },

    ownerDecisionAt: { type: Date },
    requesterDecisionAt: { type: Date },
    completedAt: { type: Date },

    logs: { type: [tradeLogSchema], default: [] },
  },
  { timestamps: true },
);

tradeSchema.index(
  { requester: 1, requestedBook: 1, status: 1 },
  { name: 'trade_requester_book_status' },
);

const Trade = mongoose.model('Trade', tradeSchema);

module.exports = { Trade };

