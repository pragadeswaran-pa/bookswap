const express = require('express');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { listMessagesQuery, messageIdParams } = require('../validators/messages.validators');
const { listMessages, markRead } = require('../controllers/messages.controller');

const router = express.Router();

router.get('/', requireAuth, validate({ query: listMessagesQuery }), listMessages);
router.post('/:messageId/read', requireAuth, validate({ params: messageIdParams }), markRead);

module.exports = { messagesRouter: router };

