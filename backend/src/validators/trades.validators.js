const { z } = require('zod');

const createTradeBody = z.object({
  requestedBookId: z.string().min(24),
  offeredBookId: z.string().min(24).optional(),
  note: z.string().max(300).optional(),
});

const tradeIdParams = z.object({ tradeId: z.string().min(24) });

const listTradesQuery = z.object({
  status: z
    .enum(['Pending', 'Accepted', 'Confirmed', 'Completed', 'Rejected', 'Cancelled'])
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

module.exports = { createTradeBody, tradeIdParams, listTradesQuery };

