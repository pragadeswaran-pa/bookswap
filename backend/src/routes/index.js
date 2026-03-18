const express = require('express');

const { authRouter } = require('./auth.routes');
const { usersRouter } = require('./users.routes');
const { booksRouter } = require('./books.routes');
const { tradesRouter } = require('./trades.routes');
const { messagesRouter } = require('./messages.routes');
const { notificationsRouter } = require('./notifications.routes');

const apiRouter = express.Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/books', booksRouter);
apiRouter.use('/trades', tradesRouter);
apiRouter.use('/messages', messagesRouter);
apiRouter.use('/notifications', notificationsRouter);

module.exports = { apiRouter };

