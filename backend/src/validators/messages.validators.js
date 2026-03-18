const { z } = require('zod');

const listMessagesQuery = z.object({
  tradeId: z.string().min(24),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(30),
});

const messageIdParams = z.object({ messageId: z.string().min(24) });

module.exports = { listMessagesQuery, messageIdParams };

